import { campusConnections, campusNodes, type CampusConnection, type CampusNode } from "@/data/campus-navigation";

export type RouteResult = { nodes: CampusNode[]; connections: CampusConnection[]; meters: number } | null;

/** Dijkstra over the campus graph; stairs are filtered for accessible routes. */
export function findCampusRoute(from: string, to: string, accessible = false): RouteResult {
  const distances = new Map<string, number>([[from, 0]]);
  const previous = new Map<string, { node: string; connection: CampusConnection }>();
  const pending = new Set(campusNodes.map(({ id }) => id));

  while (pending.size) {
    let current: string | undefined;
    for (const id of pending) if (current === undefined || (distances.get(id) ?? Infinity) < (distances.get(current) ?? Infinity)) current = id;
    if (current === undefined || !Number.isFinite(distances.get(current))) break;
    if (current === to) break;
    pending.delete(current);

    for (const connection of campusConnections) {
      if (accessible && !connection.accessible) continue;
      const neighbor = connection.from === current ? connection.to : connection.to === current ? connection.from : undefined;
      if (!neighbor || !pending.has(neighbor)) continue;
      const distance = (distances.get(current) ?? Infinity) + connection.meters;
      if (distance < (distances.get(neighbor) ?? Infinity)) {
        distances.set(neighbor, distance);
        previous.set(neighbor, { node: current, connection });
      }
    }
  }

  if (!Number.isFinite(distances.get(to))) return null;
  const ids = [to];
  const connections: CampusConnection[] = [];
  while (ids[0] !== from) {
    const step = previous.get(ids[0]);
    if (!step) return null;
    ids.unshift(step.node);
    connections.unshift(step.connection);
  }
  const byId = new Map(campusNodes.map((node) => [node.id, node]));
  return { nodes: ids.map((id) => byId.get(id)!).filter(Boolean), connections, meters: distances.get(to)! };
}
