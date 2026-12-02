import assert from "node:assert/strict";
import { test } from "node:test";
import { getLocations } from "../src/data/catalog.ts";
import { decodePlusCode } from "../src/lib/plus-code.ts";
import {
  calculateTerreoRoute,
  CURRENT_LOCATION_ID,
  projectGpsToTerreoSvg,
} from "../src/lib/terreo-routing.ts";

const locations = getLocations().filter((location) => location.svgCoords && location.floor === "Térreo");

test("modo mobilidade não oferece acesso à biblioteca pela escada", () => {
  assert.ok(calculateTerreoRoute("entrada-rua", "biblioteca", locations));
  assert.equal(calculateTerreoRoute("entrada-rua", "biblioteca", locations, null, true), null);
  assert.ok(calculateTerreoRoute("entrada-rua", "ginasio-quadra", locations, null, true));
});

test("calcula rota pelo corredor e inclui referências na ordem percorrida", () => {
  const route = calculateTerreoRoute("entrada-rua", "sala-cix", locations);

  assert.ok(route);
  assert.deepEqual(route.points[0], { x: 131, y: 181 });
  assert.deepEqual(route.points.at(-1), { x: 232, y: 1030 });
  assert.deepEqual(
    route.waypoints.map(({ id }) => id),
    ["estatua-pensador", "ginasio-quadra"],
  );
  assert.match(route.steps[0], /^Parta de Entrada Principal/);
  assert.ok(route.steps.some((step) => /Estátua do Pensador, Ginásio/.test(step)));
  assert.match(route.steps.at(-1), /^Siga até o acesso de Sala CIX\./);
  assert.ok(route.points.some(({ x, y }) => x === 224 && y === 574));
  assert.ok(!route.points.some(({ x, y }) => x === 224 && [352, 431, 509].includes(y)));
});

test("usa a posição projetada como origem de uma rota", () => {
  const route = calculateTerreoRoute(
    CURRENT_LOCATION_ID,
    "cafe-cb",
    locations,
    { x: 131, y: 181 },
  );

  assert.ok(route);
  assert.deepEqual(route.points[0], { x: 131, y: 181 });
  assert.deepEqual(route.points.at(-1), { x: 300, y: 652 });
  assert.match(route.steps[0], /localização atual/);
});

test("projeta referências medidas e rejeita posições fora do campus", () => {
  const entrance = decodePlusCode("689QFPX7+4X");
  const entrancePosition = projectGpsToTerreoSvg(entrance.latitude, entrance.longitude);
  assert.deepEqual(entrancePosition, { x: 131, y: 181 });
  const studentSupport = decodePlusCode("689QFPW7+RP");
  const snapped = projectGpsToTerreoSvg(studentSupport.latitude, studentSupport.longitude);
  assert.ok(snapped && snapped.x > 262 && snapped.x < 280 && snapped.y > 420 && snapped.y < 440);
  assert.equal(projectGpsToTerreoSvg(0, 0), null);
});
