import type { CampusLocation } from "../data/catalog";
import { getTerreoAccess, terreoPlaces, terreoWalkways, type TerreoPoint } from "../data/terreo-map.ts";
import { decodePlusCode } from "./plus-code.ts";

export type { TerreoPoint } from "../data/terreo-map.ts";
export type TerreoRoute = {
  points: TerreoPoint[];
  waypoints: CampusLocation[];
  steps: string[];
};

export const CURRENT_LOCATION_ID = "current-location";

type GraphNode = TerreoPoint & { id: string };
type GraphEdge = { from: string; to: string };
type Link = { to: string; weight: number };

const nodeById = new Map<string, GraphNode>();
const graphEdges: GraphEdge[] = [];
const corridorSegments: { from: GraphNode; to: GraphNode }[] = [];
for (const { nodes, corridor } of terreoWalkways) {
  let previous: GraphNode | undefined;
  for (const [id, x, y] of nodes) {
    const node = { id, x, y };
    nodeById.set(id, node);
    if (previous) {
      graphEdges.push({ from: previous.id, to: id });
      if (corridor) corridorSegments.push({ from: previous, to: node });
    }
    previous = node;
  }
}
const landmarksByNode: Record<string, string> = {
  patio: "estatua-pensador",
  "leste-431": "central-atendimento",
  "leste-545": "matriculas",
  cafe: "cafe-cb",
  "sul-809": "ginasio-quadra",
};
const referencePoints = [
  ["689QFPX7+4X", "entrada-rua"],
  ["689QFPW7+VV", "estatua-pensador"],
  ["689QFPW7+WV", "apoio"],
  ["689QFPW7+RP", "central-atendimento"],
  ["689QFPW7+VJ", "matriculas"],
  ["689QFPW7+WP", "cafe-cb"],
  ["689QFPW7+R8", "sala-cix"],
].map(([code, id]) => ({ ...decodePlusCode(code), ...terreoPlaces[id].point }));

const referenceLatitude = referencePoints.reduce((sum, point) => sum + point.latitude, 0) / referencePoints.length;
const referenceLongitude = referencePoints.reduce((sum, point) => sum + point.longitude, 0) / referencePoints.length;
const longitudeScale = Math.cos((referenceLatitude * Math.PI) / 180) * 111_320;

function distance(a: TerreoPoint, b: TerreoPoint) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function closestPointOnSegment(point: TerreoPoint, start: TerreoPoint, end: TerreoPoint): TerreoPoint {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0
    ? 0
    : Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
  return { x: start.x + t * dx, y: start.y + t * dy };
}

export function projectGpsToTerreoSvg(latitude: number, longitude: number): TerreoPoint | null {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    return null;
  }

  const gps = {
    x: (longitude - referenceLongitude) * longitudeScale,
    y: (latitude - referenceLatitude) * 111_320,
  };
  let totalWeight = 0;
  let x = 0;
  let y = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;
  let exactReference: typeof referencePoints[number] | undefined;

  for (const reference of referencePoints) {
    const refX = (reference.longitude - referenceLongitude) * longitudeScale;
    const refY = (reference.latitude - referenceLatitude) * 111_320;
    const meters = Math.hypot(gps.x - refX, gps.y - refY);
    nearestDistance = Math.min(nearestDistance, meters);
    if (meters < 0.5) {
      exactReference = reference;
      break;
    }
    const weight = 1 / (meters * meters);
    totalWeight += weight;
    x += reference.x * weight;
    y += reference.y * weight;
  }

  if (nearestDistance > 65) return null;
  const projected = exactReference
    ? { x: exactReference.x, y: exactReference.y }
    : { x: x / totalWeight, y: y / totalWeight };

  let nearestCorridor: TerreoPoint | undefined;
  let corridorDistance = Number.POSITIVE_INFINITY;
  for (const segment of corridorSegments) {
    const candidate = closestPointOnSegment(projected, segment.from, segment.to);
    const candidateDistance = distance(projected, candidate);
    if (candidateDistance < corridorDistance) {
      corridorDistance = candidateDistance;
      nearestCorridor = candidate;
    }
  }
  return nearestCorridor && corridorDistance <= 85 ? nearestCorridor : null;
}

function buildGraph(avoidStairs = false) {
  const nodes = new Map(nodeById);
  const adjacency = new Map<string, Link[]>([...nodes.keys()].map((id) => [id, []]));

  for (const edge of graphEdges) {
    if (avoidStairs && (edge.from.startsWith("escada-") || edge.to.startsWith("escada-"))) continue;
    const from = nodes.get(edge.from);
    const to = nodes.get(edge.to);
    if (!from || !to) continue;
    const weight = distance(from, to);
    adjacency.get(edge.from)?.push({ to: edge.to, weight });
    adjacency.get(edge.to)?.push({ to: edge.from, weight });
  }

  return { nodes, adjacency };
}

const libraryTransition = "Chegue à escada ao lado do Café CB. Desça do Térreo ao Subsolo para acessar a Biblioteca. O trajeto no Subsolo não está desenhado nesta planta.";

export function calculateTerreoRoute(
  originId: string,
  destinationId: string,
  locations: CampusLocation[],
  currentPosition?: TerreoPoint | null,
  avoidStairs = false,
): TerreoRoute | null {
  if (!originId || !destinationId || originId === destinationId) return null;
  if (avoidStairs && (destinationId === "biblioteca" || originId === "biblioteca")) return null;
  const { nodes, adjacency } = buildGraph(avoidStairs);
  const endId = getTerreoAccess(destinationId);
  if (!endId || !nodes.has(endId)) return null;
  const startId = originId === CURRENT_LOCATION_ID ? CURRENT_LOCATION_ID : getTerreoAccess(originId);
  if (!startId) return null;
  if (startId === endId) {
    return destinationId === "biblioteca" ? { points: [], waypoints: [], steps: [libraryTransition] } : null;
  }
  if (originId === CURRENT_LOCATION_ID) {
    if (!currentPosition) return null;
    const originNode: GraphNode = { id: CURRENT_LOCATION_ID, ...currentPosition };
    nodes.set(CURRENT_LOCATION_ID, originNode);
    adjacency.set(CURRENT_LOCATION_ID, []);

    let closestSegment: typeof corridorSegments[number] | undefined;
    let snappedPoint: TerreoPoint | undefined;
    let closestDistance = Number.POSITIVE_INFINITY;
    for (const segment of corridorSegments) {
      if (avoidStairs && (segment.from.id.startsWith("escada-") || segment.to.id.startsWith("escada-"))) continue;
      const point = closestPointOnSegment(currentPosition, segment.from, segment.to);
      const candidateDistance = distance(currentPosition, point);
      if (candidateDistance < closestDistance) {
        closestDistance = candidateDistance;
        closestSegment = segment;
        snappedPoint = point;
      }
    }
    if (!closestSegment || !snappedPoint) return null;

    const snapId = "current-location-snap";
    nodes.set(snapId, { id: snapId, ...snappedPoint });
    adjacency.set(snapId, []);
    const connect = (from: string, to: string, weight: number) => {
      adjacency.get(from)?.push({ to, weight });
      adjacency.get(to)?.push({ to: from, weight });
    };
    connect(CURRENT_LOCATION_ID, snapId, distance(currentPosition, snappedPoint));
    connect(snapId, closestSegment.from.id, distance(snappedPoint, closestSegment.from));
    connect(snapId, closestSegment.to.id, distance(snappedPoint, closestSegment.to));
  }

  if (!nodes.has(startId)) return null;
  const distances = new Map<string, number>([[startId, 0]]);
  const previous = new Map<string, string>();
  const unvisited = new Set(nodes.keys());

  while (unvisited.size) {
    let current: string | undefined;
    let currentDistance = Number.POSITIVE_INFINITY;
    for (const candidate of unvisited) {
      const candidateDistance = distances.get(candidate) ?? Number.POSITIVE_INFINITY;
      if (candidateDistance < currentDistance) {
        current = candidate;
        currentDistance = candidateDistance;
      }
    }
    if (!current || !Number.isFinite(currentDistance)) break;
    if (current === endId) break;
    unvisited.delete(current);

    for (const link of adjacency.get(current) ?? []) {
      if (!unvisited.has(link.to)) continue;
      const nextDistance = currentDistance + link.weight;
      if (nextDistance < (distances.get(link.to) ?? Number.POSITIVE_INFINITY)) {
        distances.set(link.to, nextDistance);
        previous.set(link.to, current);
      }
    }
  }

  if (!distances.has(endId)) return null;
  const path = [endId];
  while (path[0] !== startId) {
    const predecessor = previous.get(path[0]);
    if (!predecessor) return null;
    path.unshift(predecessor);
  }

  const routePoints = simplifyPolyline(path
    .map((id) => nodes.get(id))
    .filter((node): node is GraphNode => Boolean(node))
    .map(({ x: pointX, y: pointY }) => ({ x: pointX, y: pointY }))
    .filter((point, index, points) => index === 0 || distance(point, points[index - 1]) > 0.1));
  if (avoidStairs && path.includes("rampa-corredor")) {
    // Prefer the mapped main ramp when it lies on an otherwise valid route.
    const rampIndex = routePoints.findIndex(({ x, y }) => Math.hypot(x - 175, y - 589) < 1);
    if (rampIndex >= 0) routePoints.splice(rampIndex, 0, { x: 190, y: 610 });
  }
  const locationById = new Map(locations.map((location) => [location.id, location]));
  const landmarkIds = new Set(path.flatMap((id) => landmarksByNode[id] ?? []));
  const waypoints = [...landmarkIds]
    .map((id) => locationById.get(id))
    .filter((location): location is CampusLocation =>
      location !== undefined && location.id !== originId && location.id !== destinationId)
    .slice(0, 3);
  const originName = originId === CURRENT_LOCATION_ID ? "sua localização atual" : locationById.get(originId)?.name ?? "o ponto de origem";
  const destinationName = locationById.get(destinationId)?.name ?? terreoPlaces[destinationId]?.label ?? "o destino";
  const steps = [`Parta de ${originName} pelo percurso indicado no térreo.`];
  for (let index = 1; index < routePoints.length - 1; index++) {
    const [a, b, c] = routePoints.slice(index - 1, index + 2);
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    const dot = (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y);
    if (Math.abs(Math.atan2(cross, dot)) >= Math.PI / 3) {
      steps.push(`Na próxima curva do percurso marcado, vire à ${cross > 0 ? "direita" : "esquerda"}.`);
    }
  }
  if (waypoints.length) steps.push(`Referências no caminho: ${waypoints.map(({ name }) => name).join(", ")}.`);
  steps.push(destinationId === "biblioteca"
    ? libraryTransition
    : `Siga até o acesso de ${destinationName}.`);

  return { points: routePoints, waypoints, steps };
}

function simplifyPolyline(points: TerreoPoint[]): TerreoPoint[] {
  const simplified: TerreoPoint[] = [];
  for (const point of points) {
    while (simplified.length >= 2) {
      const a = simplified[simplified.length - 2];
      const b = simplified[simplified.length - 1];
      const ab = { x: b.x - a.x, y: b.y - a.y };
      const bc = { x: point.x - b.x, y: point.y - b.y };
      const cross = ab.x * bc.y - ab.y * bc.x;
      const continuesForward = ab.x * bc.x + ab.y * bc.y >= 0;
      if (Math.abs(cross) > 0.1 || !continuesForward) break;
      simplified.pop();
    }
    simplified.push(point);
  }
  return simplified;
}
