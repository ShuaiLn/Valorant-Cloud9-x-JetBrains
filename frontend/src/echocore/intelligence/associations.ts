import { Capacity, cost, pack, unpack } from "../findings/capacity";
import { digest, unionRounds, type Input } from "../findings/merge";
import { wireBytes } from "../services/envelope";
import {
  baseline,
  proposal,
  horizons,
  outcome,
  percentage,
  type Method,
} from "./followup";

export type AssociationQuery = {
  method: Method;
  window: (typeof horizons)[number];
  team: string;
  sid?: string;
  mapId?: string;
  player?: string;
  side?: string;
  ability?: string;
  phase?: "Pre-plant" | "Post-plant" | "Unknown";
};
function population(rows: Input[], q: AssociationQuery) {
  if (
    ![baseline, proposal].includes(q.method) ||
    !horizons.includes(q.window) ||
    !q.team ||
    (q.ability && /^(unknown|unverified)$/i.test(q.ability))
  )
    throw Error("invalid");
  const selected = unionRounds(
    rows.filter(
      (r) =>
        r.team === q.team &&
        (!q.sid || r.sid === q.sid) &&
        (!q.mapId || r.mapId === q.mapId) &&
        (!q.side || r.side === q.side),
    ),
  );
  selected.sort(
    (a, b) =>
      a.sid.localeCompare(b.sid) ||
      a.mapId.localeCompare(b.mapId) ||
      a.round - b.round,
  );
  return selected;
}
function handles(selected: Input[], q: AssociationQuery) {
  return selected.flatMap((r) => {
    const marks = new Map(r.contribution?.marks?.map((m) => [m.index, m]));
    const scope = { sid: r.sid, mapId: r.mapId, round: r.round, team: r.team };
    return r.casts
      .filter(
        (c) =>
          (!q.player || q.player === c.player) &&
          (!q.ability || q.ability === c.ability) &&
          (!q.phase || q.phase === c.phase),
      )
      .sort((a, b) => a.index - b.index)
      .map((c) => {
        if (!c.proof) throw Error("evidence");
        const anchor = marks.get(c.index),
          o = outcome(c.proof, q.window, q.method);
        const links = o.links.map((index) => {
          const e = marks.get(index);
          if (
            !e?.eventId ||
            !e.tick ||
            !e.actor ||
            !e.target ||
            !c.proof?.[0] ||
            BigInt(e.tick) - BigInt(c.proof[0]) !==
              BigInt(c.proof[3].find((k) => k[0] === index)![1])
          )
            throw Error("evidence");
          return { ...scope, ...e, killer: e.actor, victim: e.target };
        });
        if (
          o.result !== null &&
          (!anchor?.eventId ||
            anchor.actor !== c.player ||
            anchor.tick !== c.proof[0])
        )
          throw Error("evidence");
        return {
          ...scope,
          ...anchor,
          index: c.index,
          actor: c.player,
          ability: c.ability,
          phase: c.phase,
          segment: c.segment,
          tick: c.proof[0],
          coverageEnd: c.proof[1],
          closure: o.closure,
          reason: o.reason,
          exclusions: o.result === null ? [o.reason] : [],
          id: JSON.stringify([
            r.sid,
            r.mapId,
            r.round,
            r.team,
            anchor?.eventId ?? c.index,
          ]),
          classification: o.result === null ? "U" : o.result ? "S" : "F",
          links,
        };
      });
  });
}
type Handle = ReturnType<typeof handles>[number];
type Entry = { snapshot: string; parts: Uint8Array[] };
const size = (e?: Entry) => (e ? cost(e.snapshot, e.parts) : 0);
// One authorized commit and a bounded, unpublished prefix. The prefix survives
// cancellation only inside this Worker. Lost Workers rebuild from authorized rounds.
export function associations(meter: Capacity) {
  let current: Entry | undefined,
    staging: Entry | undefined,
    generation = 0;
  function discard() {
    staging = undefined;
    meter.set("utility/pending", 0);
  }
  function clear() {
    generation++;
    discard();
    current = undefined;
    meter.set("utility", 0);
  }
  async function read(
    rows: Input[],
    key: string,
    final: boolean,
    q: AssociationQuery,
    offset: number,
    revision: string | undefined,
    ensure: () => void,
    envelope: (x: unknown) => unknown,
  ) {
    const owner = ++generation;
    function check() {
      if (owner !== generation) throw Error("cancelled");
      ensure();
    }
    try {
      check();
      if (!Number.isSafeInteger(offset) || offset < 0) throw Error("invalid");
      const scope = await digest(key);
      check();
      const selected = population(rows, q);
      const mask = await digest(
        selected.map((r) => [
          r.sid,
          r.mapId,
          r.team,
          r.side,
          r.round,
          r.patch,
          r.casts,
          r.contribution?.marks,
        ]),
      );
      check();
      const snapshot = await digest([
        "utility-links-v1",
        "ns",
        scope,
        final,
        q,
        mask,
      ]);
      check();
      if (offset && revision !== snapshot) throw Error("cancelled");
      if (current?.snapshot !== snapshot) {
        const casts = handles(selected, q);
        const successes = casts.filter((c) => c.classification === "S").length;
        const unknown = casts.filter((c) => c.classification === "U").length;
        const eligible = casts.length - unknown;
        const head = {
          scope,
          snapshot,
          method: q.method,
          window: q.window,
          successes,
          eligible,
          unknown,
          rate: percentage(successes, eligible),
          final,
        };
        if (staging?.snapshot !== snapshot) {
          discard();
          staging = { snapshot, parts: [] };
        }
        const entry = staging;
        let group: Handle[] = [],
          count = 0,
          page = 0,
          used = 0;
        const roots = new Set<string>();
        async function flush() {
          if (entry.parts.length === page) {
            const part = await pack({ head, items: group }, meter);
            check();
            const bytes = size(entry) + part.length;
            if (bytes > 512 * 1024) throw Error("storage");
            meter.set("utility/pending", bytes);
            entry.parts.push(part);
          }
          group = [];
          count = 0;
          used = 0;
          page++;
        }
        for (const c of casts) {
          const events = 1 + c.links.length,
            bytes = wireBytes(c) + 1;
          if (events > 100 || bytes > 500000) throw Error("storage");
          if (count + events > 100 || used + bytes > 500000) await flush();
          check();
          group.push(c);
          count += events;
          used += bytes;
          if (c.classification === "S" && c.links.length) roots.add(c.id);
        }
        if (group.length || !page) await flush();
        check();
        if (roots.size !== successes || entry.parts.length !== page)
          throw Error("evidence");
        meter.set("utility", size(entry), "utility/pending");
        current = entry;
        staging = undefined;
      }
      const part = current.parts[offset],
        n = current.parts.length;
      if (!part) throw Error("invalid");
      const { head, items } = await unpack<{
        items: Handle[];
        head: {
          scope: string;
          snapshot: string;
          method: Method;
          window: AssociationQuery["window"];
          successes: number;
          eligible: number;
          unknown: number;
          rate: string;
          final: boolean;
        };
      }>(part, meter);
      if (head.snapshot !== snapshot) throw Error("evidence");
      check();
      const result = {
        ...head,
        offset,
        next: offset + 1 < n ? offset + 1 : null,
        items,
        detailComplete: final,
      };
      const sizeBytes = wireBytes(envelope(result));
      meter.temporary(sizeBytes);
      meter.temporary(-sizeBytes);
      if (sizeBytes > 524288) throw Error("storage");
      return result;
    } catch (e) {
      if (owner === generation) {
        if (e instanceof Error && e.message === "expired") clear();
        else if (!(e instanceof Error && e.message === "cancelled")) discard();
      }
      throw e;
    }
  }
  return { read, clear };
}
export type AssociationPage = Awaited<
  ReturnType<ReturnType<typeof associations>["read"]>
>;
