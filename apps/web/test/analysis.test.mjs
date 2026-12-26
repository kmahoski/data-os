import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import Engine from "../lib/engine.mjs";
import Net from "../lib/network.mjs";
import { related, endpoints, summaryBy } from "../lib/analysis.mjs";
import { samples } from "../lib/samples.mjs";
const csv = readFileSync(
  new URL("../../../fixtures/routes.csv", import.meta.url),
  "utf8",
);
const { headers, rows } = Engine.parse(csv);

test("Portable dataset statistics", () => {
  const f = Engine.profile(headers, rows)[3];
  assert.deepEqual(
    [f.count, f.missing, f.mean, f.median, f.q1, f.q3],
    [5, 1, 3, 3, 2, 4],
  );
  assert.ok(Math.abs(f.sd - Math.sqrt(2.5)) < 1e-10);
  assert.deepEqual(
    summaryBy(rows, 3, 2).map((f) => [f.name, f.valid, f.missing]),
    [
      ["East", 3, 0],
      ["West", 2, 1],
    ],
  );
});
test("Undirected graph with reverse and repeated rows", () => {
  const g = Net.build(rows, ...endpoints(headers));
  assert.deepEqual(
    [g.nodes.length, g.edges.length, g.components, g.density],
    [6, 4, 2, 4 / 15],
  );
  assert.equal(g.edges[0].count, 3);
  assert.equal(g.nodes.find((n) => n.id === "A").degree, 2);
});
test("Only rows forming real links contribute to a node selection", () => {
  assert.equal(
    [...rows, ["A", ""], ["A", "A"]].filter((r) => related(r, [0, 1], "A"))
      .length,
    4,
  );
  const flights = samples[0];
  assert.equal(
    flights.rows.filter((r) => related(r, flights.pair, "JFK")).length,
    916,
  );
});
test("Blank values and date parsing are explicit", () => {
  assert.equal(Engine.timestamp("2025-02-29"), null);
  assert.equal(Engine.timestamp("2024-01-01T00:00"), Date.UTC(2024, 0, 1));
  assert.equal(Engine.num(" "), null);
  assert.equal(
    Engine.correlation(
      [
        [1, 1],
        [2, 2],
        [3, ""],
      ],
      0,
      1,
    ),
    1,
  );
});
