import { test, expect } from "vitest";
import { normalize, sequences, type Candidate } from "./sequences";
import { chain, projected, interaction } from "../../../e2e/utilityGraph";
import { located, distribution, cellCenter } from "./CastDensity";
import { analyze, pages, unpack, utilityLinks } from "./model";
import { castBand } from "../spatial/containment";

function invariant(atoms: Candidate[]) {
  const result = normalize(atoms);
  for (const order of [
    [...atoms].reverse(),
    [...atoms.slice(2), ...atoms.slice(0, 2)],
    [...atoms].sort((a, b) => a.handle.localeCompare(b.handle)),
  ]) {
    expect(normalize(order)).toEqual(result);
  }
  expect(normalize(result.graphs).graphs).toEqual(result.graphs);
  return result;
}
test("six memberships, containment, exact duplicate and typed branch union", () => {
  const list = chain(),
    [ab, bc, , abc, bcd] = list;
  const { graphs } = invariant(list);
  expect(graphs).toHaveLength(1);
  expect(graphs[0].sources).toHaveLength(6);
  expect(graphs[0].intervals).toEqual(["0.45s", "0.37s", "1.39s"]);
  expect(graphs[0].edges).toHaveLength(3);
  expect(
    invariant([ab, { ...ab, handle: "copy" }, abc]).graphs[0].sources,
  ).toHaveLength(3);
  expect(invariant([abc, bcd]).graphs[0].nodes).toHaveLength(4);
  const ac = { ...ab, handle: "AC", nodes: [ab.nodes[0], bc.nodes[1]] };
  const fork = invariant([ab, ac]).graphs[0];
  expect(fork.edges.map((e) => [e.from, e.to])).toEqual([
    [0, 1],
    [0, 2],
  ]);
  expect(invariant([ab, { ...ac, anchor: "independent" }]).graphs).toHaveLength(
    2,
  );
  expect(invariant([ab, { ...bc, anchor: undefined }]).graphs).toHaveLength(2);
  expect(invariant([ab, { ...ac, scope: "other" }]).graphs).toHaveLength(2);
  expect(
    invariant([
      ab,
      {
        ...ac,
        handle: "cross",
        nodes: ac.nodes.map((e) => ({
          ...e,
          round: 2,
          mapId: "other",
          sid: "B",
        })),
      },
    ]).graphs,
  ).toHaveLength(2);
});
test("aliases require immutable locator and conflicts quarantine all reports", () => {
  const a = chain()[0];
  const anonymous = {
    ...a,
    nodes: a.nodes.map((e) => ({
      ...e,
      eventId: "",
      partition: "p",
      sequence: 0,
    })),
  };
  const b = { ...anonymous, handle: "alias" };
  expect(invariant([anonymous, b]).graphs[0].nodes).toHaveLength(2);
  expect(
    invariant([
      anonymous,
      { ...b, nodes: b.nodes.map((e) => ({ ...e, ordinal: e.ordinal! + 2 })) },
    ]).graphs,
  ).toHaveLength(2);
  expect(
    invariant([
      { ...b, nodes: b.nodes.map((e) => ({ ...e, partition: undefined })) },
    ]).rejected,
  ).toHaveLength(1);
  for (const value of [{ actor: "other" }, { tick: "99" }]) {
    const result = invariant([
      a,
      {
        ...a,
        handle: "conflict",
        nodes: [{ ...a.nodes[0], ...value }, a.nodes[1]],
      },
    ]);
    expect(result.graphs).toHaveLength(0);
    expect(result.rejected).toHaveLength(2);
  }
});
test("equal tick, three independent smokes and fixed motif horizon", () => {
  const a = chain()[0];
  const nodes = Array.from({ length: 8 }, (_, i) => ({
    ...a.nodes[i % 2],
    index: i,
    ordinal: i,
    eventId: "s" + i,
    item: "Sky Smoke",
    tick: String(i * 2e9),
  }));
  const runs = nodes.slice(1).map((n, i) => ({
    ...a,
    rule: "motif" as const,
    nodes: [nodes[i], n],
    handle: "run" + i,
  }));
  const groups = invariant(runs).graphs;
  expect(groups.length).toBeGreaterThan(1);
  expect(groups.every((g) => g.nodes.length <= 5)).toBe(true);
  const simultaneous = nodes.slice(0, 5).map((e) => ({ ...e, tick: "1" }));
  const loose = { ...a, nodes: simultaneous, edges: [] };
  const g = invariant([loose]).graphs[0];
  expect(g.nodes).toHaveLength(5);
  expect(g.edges).toHaveLength(0);
  expect(g.intervals).toEqual([null, null, null, null]);
  expect(
    invariant([{ ...a, nodes: simultaneous.slice(0, 2) }]).graphs[0].edges[0]
      .delay,
  ).toBe("0.00s");
  expect(
    invariant([{ ...a, nodes: simultaneous.slice(0, 2), rule: "follow" }])
      .graphs,
  ).toHaveLength(0);
});
test("actual projection, all horizons, 86 sequences, complete branches and unchanged measurements", () => {
  const a = projected(86),
    before = JSON.stringify(a);
  expect(sequences(a, null).graphs).toHaveLength(86);
  for (const i of [0, 1, 2]) {
    const result = sequences(a, i);
    expect(result.missing).toBe(0);
    expect(result.graphs).toHaveLength(172);
    expect(result.graphs[0].edges.map((e) => e.delay)).toEqual([
      "0.82s",
      "2.21s",
    ]);
    expect(result.graphs[1].edges.map((e) => e.delay)).toEqual([
      "0.37s",
      "1.76s",
    ]);
    expect(a.windows[i]).toMatchObject({ w: 172, n: 172 });
  }
  expect(JSON.stringify(a)).toBe(before);
  const single = projected(1, { player: "p0", ability: "Flashpoint" });
  expect(single.windows[0]).toMatchObject({ w: 1, n: 1 });
  expect(sequences(single, null).graphs[0].nodes).toHaveLength(2);
  expect(sequences(single, 0).graphs[0].nodes).toHaveLength(3);
  const many = projected(1, {}, 156);
  expect(sequences(many, 2).graphs[0].edges).toHaveLength(156);
  expect(unpack(pages(many))).toEqual(many);
});
test("native negative boundaries, intensity, unattributed and tied distributions", () => {
  expect([-501, -500, -1, 0, 499, 500].map(cellCenter)).toEqual([
    -750, -250, -250, 250, 250, 750,
  ]);
  expect([0, 0.25, 0.5, 0.75, 1].map((v) => castBand(v)[3])).toEqual([
    0, 0.22, 0.38, 0.54, 0.7,
  ]);
  const a = projected(1);
  expect(located(a).samples).toHaveLength(2);
  expect(distribution(a.rounds[0].casts, "ability").leader).toContain("(tie)");
  a.rounds[0].casts[0].event!.xy = undefined;
  expect(located(a).samples).toHaveLength(1);
  expect(a.followup.total).toBe(2);
});
test("ranked support beyond 582, duplicate pattern, incompatible and partial scopes", () => {
  const r = interaction();
  const example = {
    sid: r.sid,
    mapId: r.mapId,
    round: r.round,
    eventId: "0",
    related: [],
  };
  const items = Array.from({ length: 582 }, (_, i) => ({
    id: String(i),
    team: r.team,
    subject: "p0",
    predicate: String(i),
    family: "utility",
    relation: { direct: ["utility"] },
    result: { display: 90 },
    examples: [{ ...example, round: i >= 575 ? 1 : 99 }],
  })) as any;
  items[580].predicate = "579";
  items[575].team = "U";
  const selected = utilityLinks(items, [r], () => true, true);
  expect(selected.map((x) => x.id)).toEqual([
    "576",
    "577",
    "578",
    "579",
    "581",
  ]);
  expect(utilityLinks(items, [r], (c) => c.player === "p1", true)).toEqual([]);
  expect(utilityLinks(items, [r], () => true, false)).toEqual([]);
  expect(analyze([r], [], { utility: true }, true).total).toBe(0);
});
