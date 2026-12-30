import type { TeamRound } from "../../observed";
import type { Opportunity } from "../../deaths";
import type { Track } from "../../device-tactics";
import type { Focus } from "./reference";

type Frame = Record<string, any>;
const sourceTick = /^-?\d+$/;
export type Fact = {
  family: string;
  subject: string;
  predicate: string;
  phrase: string;
  phase: string;
  direct: Focus[];
  contextual: Focus[];
  pool?: string;
  index: number;
  eventId: string;
  tick: string;
  ordinal: number;
  related: string[];
};
export type Mark = {
  tick?: string;
  ordinal?: number;
  sequence?: number;
  session?: number;
  precisionNs?: number;
  index: number;
  eventId: string;
  time?: string;
  actor?: string;
  target?: string;
  actorName?: string;
  targetName?: string;
  item?: string;
  xy?: number[];
  offset?: number;
  gap?: boolean;
};
import { snapshot } from "../simulation/history";
export type Contribution = {
  history?: ReturnType<typeof snapshot>;
  seriesEnd?: number;
  marks?: Mark[];
  balances?: [number | null, number | null][];
  start: string;
  facts: Fact[];
  eligible: string[];
  tested: string[];
};
const known = (s: string) => !!s && !/^(unknown|unverified)$/i.test(s);
const field = (e: Frame, p: string, k: string) =>
  e.lanes?.[p]?.[k]?.[2] === "Exact" ? e.lanes[p][k][0] : null;

// Attach only source observations, never display interpolation or inferred intent.
export function collect(
  r: TeamRound,
  events: Frame[],
  deaths: Opportunity[],
  tracks: Track[],
  participants: { id: string; name: string }[] = r.people,
  ledger?: import("../../economy").Ledger,
): Contribution {
  const facts: Fact[] = [],
    eligible: string[] = [],
    tested: string[] = [];
  const start = events.findIndex((e) => e.type === "round-ended-freezetime");
  const active = tracks.filter((t) => t.team === r.team);
  const complete =
    r.clean &&
    active.length === 5 &&
    active.every((t) => t.valid) &&
    !events.some(
      (e) =>
        e.break === "Observation gap" ||
        e.objectiveConflict ||
        e.order === "Conflicting",
    );
  const attack = /^attack(er)?$/i.test(r.side),
    defense = /^defen(se|der)$/i.test(r.side);
  const side: Focus[] = attack ? ["attack"] : defense ? ["defense"] : [];
  const recorded = (pool: string, ok: boolean) => {
    tested.push(pool);
    if (ok) eligible.push(pool);
    return ok ? pool : undefined;
  };
  const people = new Map(r.people.map((p) => [p.id, p]));
  const plants = events.flatMap((e, i) =>
    e.action.objective === "Planted" && !e.objectiveConflict ? [i] : [],
  );
  const plant = plants.length === 1 ? plants[0] : -1;
  const phase = (i: number) =>
    plant >= 0 && i > plant
      ? "after the plant"
      : i >= start && start >= 0
        ? "during live play"
        : "";
  const add = (
    index: number,
    family: string,
    subject: string,
    predicate: string,
    phrase: string,
    direct: Focus[] = [],
    contextual: Focus[] = [],
    pool?: string,
    when = "",
    related: number[] = [],
  ) => {
    const e = events[index];
    if (
      !e?.eventId ||
      e.order === "Conflicting" ||
      e.paused ||
      !known(subject) ||
      !sourceTick.test(e.tickNs)
    )
      return;
    facts.push({
      family,
      subject,
      predicate,
      phrase,
      direct,
      contextual,
      pool,
      phase: when,
      index,
      eventId: e.eventId,
      tick: e.tickNs,
      ordinal: e.ordinal,
      related: related.map((j) => events[j].eventId),
    });
  };
  const lineup = r.people.map((p) => p.agent).sort();
  const full =
    r.people.length === 5 &&
    people.size === 5 &&
    lineup.every(known) &&
    new Set(lineup).size === 5;
  if (start >= 0) {
    const lineupPool = recorded("lineup", full);
    if (full)
      add(
        start,
        "lineup",
        r.team,
        JSON.stringify(lineup),
        r.name + " fielded " + lineup.join(", "),
        ["composition"],
        attack ? side : [],
        lineupPool,
      );
    const values = r.people.map((p) =>
      field(events[start], p.id, "loadoutValue"),
    );
    if (
      recorded(
        "loadout",
        values.length === 5 &&
          values.every((v) => Number.isSafeInteger(v) && v >= 0),
      )
    ) {
      const amount = values.reduce((a, b) => a + b, 0);
      add(
        start,
        "loadout",
        r.team,
        String(amount),
        r.name +
          " started with a combined loadout worth " +
          amount +
          " credits",
        ["economy"],
        [
          ...side,
          ...(r.people.some((p) => field(events[start], p.id, "possession"))
            ? ["operator" as const]
            : []),
        ],
        "loadout",
      );
    }
  }
  const opening = recorded(
    "opening",
    r.clean && r.people.every((p) => p.opening != null),
  );
  const first = events.findIndex((e) => e.type === "player-killed-player");
  for (const p of r.people) {
    if (!known(p.name)) continue;
    if (p.opening && p.openingWon !== null && first >= 0)
      add(
        first,
        "opening",
        p.id,
        String(p.openingWon),
        p.name +
          (p.openingWon
            ? " secured the opening kill"
            : " was the first player eliminated"),
        side,
        events[first].action.item?.toLowerCase() === "operator"
          ? ["operator"]
          : [],
        opening,
      );
    const death = deaths.find(
      (d) => d.player === p.id && d.round === r.round && d.mapId === r.mapId,
    );

    if (
      death?.index != null &&
      death.eventId === events[death.index]?.eventId &&
      death.trade !== "Not opposing"
    ) {
      const traded = death.trade === "Actual trade";
      const status = traded
        ? " and a teammate traded the kill"
        : death.trade === "No observed trade"
          ? " without a recorded trade in the follow-up window"
          : "";
      const pool = recorded(
        "response/" + p.id,
        !!death.observed && !!death.trade && death.trade !== "Unknown",
      );
      add(
        death.index,
        traded ? "trade" : "death",
        p.id,
        death.trade === "Unsuccessful attempt"
          ? "attempt"
          : status || "first death",
        p.name +
          " died" +
          (death.trade === "Unsuccessful attempt"
            ? " and a teammate attempted a trade"
            : status),
        [],
        attack || traded ? side : [],
        status || death.trade === "Unsuccessful attempt" ? pool : undefined,
        phase(death.index),
        death.responder == null ? [] : [death.responder],
      );
    }
    if (p.opIndex != null) {
      const possession = events.findIndex((e) => field(e, p.id, "possession"));
      if (possession >= 0)
        add(
          possession,
          "operator",
          p.id,
          "held",
          p.name + " held an Operator",
          ["operator"],
          ["economy", ...side],
          undefined,
          phase(possession),
        );
    }
  }
  for (const [i, e] of events.entries()) {
    const p = people.get(e.action.actor);
    if (!p || !known(p.name)) continue;
    const kill = e.type === "player-killed-player";
    if (
      (e.role === "Damage" && e.action.source?.toLowerCase() === "operator") ||
      (kill && e.action.item?.toLowerCase() === "operator")
    )
      add(
        i,
        "operator",
        p.id,
        kill ? "kill" : "damage",
        p.name +
          (kill
            ? " recorded an Operator kill"
            : " dealt damage with an Operator"),
        ["operator"],
        attack ? side : [],
        undefined,
        phase(i),
      );
    if (kill && plant >= 0 && i > plant && !e.objectiveConflict)
      add(
        i,
        "postplant",
        p.id,
        "kill",
        p.name + " secured a kill",
        attack ? side : [],
        [],
        undefined,
        "after the plant",
        [plant],
      );
  }
  const plantPool = recorded("plant", complete && attack);
  const defusePool = recorded("defuse", complete && defense && plant >= 0);
  for (const a of r.actions) {
    const p = people.get(events[a.index].action.actor);
    if (
      !p ||
      events[a.index].objectiveConflict ||
      !["Planted", "Defused"].includes(a.label)
    )
      continue;
    const defused = a.label === "Defused",
      retake = defused && defense && plant >= 0 && plant < a.index;
    add(
      a.index,
      retake ? "retake" : "spike",
      p.id,
      a.label,
      p.name + (defused ? " defused the Spike" : " planted the Spike"),
      retake || (!defused && attack) ? side : [],
      [],
      defused ? defusePool : plantPool,
      "",
      retake ? [plant] : [],
    );
  }
  const casts = recorded(
    "casts",
    complete && r.casts.every((c) => known(c.ability)),
  );
  for (const c of r.casts) {
    const p = people.get(c.player);
    if (!p || !known(c.ability)) continue;
    const when =
      c.phase === "Post-plant"
        ? "after the plant"
        : c.phase === "Pre-plant"
          ? "before the plant"
          : "";
    add(
      c.index,
      "utility",
      p.id,
      c.ability,
      p.name + " used " + c.ability,
      ["utility"],
      attack ? side : [],
      casts,
      when,
    );
  }
  // Earliest ending, non-overlapping instances of the same ordered motif.
  const accepted = new Map<string, number>();
  for (const [j, end] of r.casts.entries()) {
    if (end.phase === "Unknown" || end.ms == null || !known(end.ability))
      continue;
    const endTick = BigInt(events[end.index].tickNs);
    for (let i = j - 1; i >= Math.max(0, j - 4); i--) {
      const start = r.casts[i],
        tick = BigInt(events[start.index].tickNs);
      const gap = BigInt(events[r.casts[i + 1].index].tickNs) - tick;
      if (
        start.segment !== end.segment ||
        start.phase !== end.phase ||
        start.ms == null ||
        !known(start.ability) ||
        gap <= 0n ||
        gap > 3000000000n ||
        endTick - tick > 10000000000n
      )
        break;
      const run = r.casts.slice(i, j + 1);
      if (
        new Set(run.map((c) => c.player)).size < 2 ||
        run.some(
          (c) =>
            !known(people.get(c.player)?.name ?? "") ||
            events[c.index].order === "Conflicting",
        )
      )
        continue;
      const predicate = JSON.stringify(run.map((c) => [c.player, c.ability]));
      if ((accepted.get(predicate) ?? -1) >= i) continue;
      accepted.set(predicate, j);
      const phrase = run
        .map((c) => people.get(c.player)!.name + " used " + c.ability)
        .join(", then ");
      add(
        start.index,
        "sequence",
        r.team,
        predicate,
        phrase,
        ["utility"],
        [...(full ? ["composition" as const] : []), ...(attack ? side : [])],
        casts,
        end.phase === "Post-plant" ? "after the plant" : "before the plant",
        run.slice(1).map((c) => c.index),
      );
    }
  }
  const linked = new Set<number>();
  for (const response of r.responses) {
    const { index, next, trigger, outcome, label } = response;
    if (
      !outcome ||
      next === undefined ||
      linked.has(next) ||
      !label ||
      response.phase === "Unknown"
    )
      continue;
    linked.add(next);
    const actor = people.get(events[next].action.actor);
    if (!actor || !known(actor.name)) continue;
    const action =
      label === "Cast"
        ? "used an ability"
        : label === "Elimination"
          ? "recorded a kill"
          : "made a Spike play";
    const after =
      trigger === "Opposing cast"
        ? "an opposing cast"
        : trigger === "Teammate eliminated"
          ? "a teammate died"
          : "an opponent died";
    const utility = label === "Cast" || trigger === "Opposing cast";
    add(
      index,
      "response",
      actor.id,
      JSON.stringify([trigger, label]),
      actor.name +
        " " +
        action +
        " within ten seconds " +
        (trigger === "Opposing cast" ? "of " : "after ") +
        after,
      [],
      utility ? ["utility"] : [],
      undefined,
      phase(index),
      [next],
    );
  }
  // Raw 500-unit cells. Cut at loss of life support, session, phase or clock continuity.
  const entries = new Map<string, { id: string; i: number; t: number }[]>();
  for (const t of active) {
    const p = people.get(t.pid);
    if (!p || !t.valid) continue;
    let path: { cell: string; i: number; t: number }[] = [],
      held = false,
      last = -1,
      position = false;
    for (const point of t.events) {
      const { index: i, xy, t: time } = point,
        e = events[i];
      if (
        !xy ||
        point.state <= 0 ||
        time < 0 ||
        time >= t.duration ||
        e.break ||
        e.full ||
        time - last > 3e9 ||
        i === plant ||
        e.lifeBreaks?.includes(t.pid)
      ) {
        path = [];
        held = false;
      }
      if (!xy || point.state <= 0 || time < 0 || time >= t.duration) continue;
      last = time;
      const cell = xy.map((x) => Math.floor(x / 500)).join(", ");
      if (!position) {
        add(
          i,
          "position",
          p.id,
          cell,
          p.name + " was observed in raw map cell (" + cell + ")",
          [],
          defense ? side : [],
          undefined,
          phase(i),
        );
        position = true;
      }
      if (path.at(-1)?.cell !== cell) {
        if (path.length && point.entryCellSize === 500) {
          const key = JSON.stringify([cell, phase(i), e.session]);
          const prior = entries.get(key) ?? [];
          const other = prior.find(
            (a) => a.id !== t.pid && Math.abs(time - a.t) <= 2e9,
          );
          if (other)
            add(
              i,
              "convergence",
              r.team,
              cell,
              r.name +
                " had two players enter raw map cell (" +
                cell +
                ") within two seconds",
              [],
              side,
              undefined,
              phase(i),
              [other.i],
            );
          prior.push({ id: t.pid, i, t: time });
          entries.set(key, prior);
        }
        path.push({ cell, i, t: time });
        held = false;
        if (path.length > 3) path.shift();
        if (new Set(path.map((v) => v.cell)).size === 3)
          add(
            path[0].i,
            "rotation",
            p.id,
            JSON.stringify(path.map((v) => v.cell)),
            p.name +
              " was recorded in successive raw cells (" +
              path.map((v) => v.cell).join("), (") +
              ")",
            attack ? side : [],
            defense ? side : [],
            undefined,
            phase(i),
            [path[1].i, i],
          );
      } else if (!held && time - path.at(-1)!.t >= 2e9) {
        const a = path.at(-1)!;
        add(
          a.i,
          "hold",
          p.id,
          cell,
          p.name +
            " remained in raw map cell (" +
            cell +
            ") for at least two seconds",
          defense ? side : [],
          [],
          undefined,
          phase(i),
          [i],
        );
        held = true;
      }
    }
  }
  // Context is supported only by a specific link inside this opportunity.
  const linkedIds = new Set(
    facts
      .filter(
        (f) => f.family === "response" && f.contextual.includes("utility"),
      )
      .flatMap((f) => [f.eventId, ...f.related]),
  );
  for (const f of facts) {
    if (
      linkedIds.has(f.eventId) &&
      ["death", "trade", "spike", "opening"].includes(f.family)
    )
      f.contextual.push("utility");
  }
  const anchors = new Set(facts.flatMap((f) => [f.eventId, ...f.related]));
  for (const c of [...r.casts, ...r.actions])
    anchors.add(events[c.index]?.eventId);
  for (const cast of r.casts)
    for (const [index] of cast.proof?.[3] ?? [])
      anchors.add(events[index].eventId);
  const marks: Mark[] = [];
  for (const [index, e] of events.entries()) {
    if (
      !anchors.has(e.eventId) &&
      index !== Math.max(0, start) &&
      !r.actions.some((a) => a.index === index)
    )
      continue;
    if (!e.eventId || e.order === "Conflicting" || e.paused) continue;
    const { actor, target, item } = e.action ?? {};
    const point = field(e, actor, "position");
    marks.push({
      index,
      eventId: e.eventId,
      time: e.time,
      tick: sourceTick.test(e.tickNs) ? e.tickNs : undefined,
      ordinal: e.ordinal,
      sequence: e.sequence,
      session: e.session,
      precisionNs: e.precisionNs,
      actor,
      target,
      actorName: participants.find((p) => p.id === actor)?.name,
      targetName: participants.find((p) => p.id === target)?.name,
      item: typeof item === "string" ? item : e.action?.ability,
      xy:
        Array.isArray(point) &&
        point.length >= 2 &&
        point.slice(0, 2).every(Number.isFinite)
          ? point.slice(0, 2)
          : undefined,
      gap: e.break || undefined,
      offset:
        start >= 0 &&
        sourceTick.test(events[start].tickNs) &&
        sourceTick.test(e.tickNs)
          ? Number(BigInt(e.tickNs) - BigInt(events[start].tickNs)) / 1e9
          : undefined,
    });
  }
  const amount = (id: string, k: string) => {
    const v = field(events[start], id, k);
    return Number.isSafeInteger(v) && v >= 0 ? v : null;
  };
  const balances: Contribution["balances"] =
    start < 0
      ? undefined
      : r.people.map((p) => [
          amount(p.id, "money"),
          amount(p.id, "loadoutValue"),
        ]);
  return {
    history: snapshot(r, events, start, ledger),
    facts,
    eligible,
    tested,
    start: events[0].tickNs,
    marks,
    balances,
  };
}

// Only derive optional tactical annotations here. Source verification, replay
// parsing, storage and grant checks remain outside this failure boundary.
export function annotate(...input: Parameters<typeof collect>) {
  try {
    return collect(...input);
  } catch {
    return undefined;
  }
}
