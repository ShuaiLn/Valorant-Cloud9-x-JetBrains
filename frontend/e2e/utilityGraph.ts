import { event, observed } from "./utilitySample";
import {
  analyze,
  pages,
  unpack,
  type Query,
} from "../src/echocore/intelligence/model";
import type {
  Candidate,
  EventNode,
} from "../src/echocore/intelligence/sequences";

export function interaction(round = 1, fanout = 2) {
  const frames = [
    event("round-ended-freezetime", 0),
    ...["Flashpoint", "Sky Smoke"].map((ability, i) =>
      event("cast", i ? 24650000000 : 24200000000, String(i), {
        elapsedMs: i ? 24650 : 24200,
        action: { ability, actor: "p" + i },
      }),
    ),
    ...Array.from({ length: fanout }, (_, j) =>
      event("kill", j ? 26410000000 + j - 1 : 25020000000, "k" + j, {
        action: { actor: "p1", target: "v", item: "Vandal" },
      }),
    ),
    event("team-won-round", 30000000000),
  ];
  const r = observed(frames, round);
  for (const m of r.contribution!.marks!) {
    if (m.index === 1 || m.index === 2) m.xy = [100 + round, 100];
    if (m.actor)
      m.actorName =
        m.index === 1 ? "mizzy" : m.index === 2 ? "conir" : "bstrdd";
    if (m.target) m.targetName = m.index === 3 ? "daiki" : "isaa";
  }
  return r;
}
export function chain(): Candidate[] {
  const nodes = ["A", "B", "C", "D"].map(
    (eventId, index) =>
      ({
        sid: "A",
        mapId: "M",
        round: 1,
        index,
        eventId,
        role: index < 2 ? "Cast" : "Kill",
        session: 1,
        actor: ["mizzy", "conir", "bstrdd", "bstrdd"][index],
        target: [, , "daiki", "isaa"][index],
        item: ["Flashpoint", "Sky Smoke", "Vandal", "Vandal"][index],
        player: "p" + index,
        tick: String(
          [24200000000, 24650000000, 25020000000, 26410000000][index],
        ),
        seconds: [24.2, 24.65, 25.02, 26.41][index],
        ordinal: index,
      }) as EventNode,
  );
  return ["AB", "BC", "CD", "ABC", "BCD", "ABCD"].map((handle) => ({
    scope: "revision/series/game/round/team/phase/segment",
    rule: "ordered",
    anchor: "interaction",
    handle,
    nodes: nodes.filter((e) => handle.includes(e.eventId!)),
    edges: Array.from({ length: handle.length - 1 }, (_, i) => [
      i,
      i + 1,
      "elapsed",
    ]),
  }));
}
export function projected(n: number, q: Query = {}, fanout = 2) {
  const rows = Array.from({ length: Math.max(n, 1) }, (_, i) =>
    interaction(i + 1, fanout),
  );
  return unpack(pages(analyze(rows, [], { utility: true, ...q }, true)));
}
