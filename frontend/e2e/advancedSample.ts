// Controlled, post-classification fixtures. Real ingestion is exercised separately.
import { input, make } from "./operatorSample";
import { weaponRecord } from "../src/echocore/intelligence/weapons";
import type { Input } from "../src/echocore/findings/merge";
export const eight = [3, 4, 6, 7, 8, 9, 11, 12];
export function series(sid = "A", day = 5, holds = eight, count = 24) {
  const date = "2026-01-0" + day;
  return Array.from({ length: count }, (_, j) => {
    const n = j + 1;
    const r = make(input(1, n), weaponRecord);
    r.sid = sid;
    r.date = date;
    r.mapId = sid === "A" ? "M" : "N";
    r.contribution = {
      start: String(BigInt(Date.parse(date) + n * 60000) * 1000000n),
      seriesEnd: Date.parse(date) + 43200000,
      facts: [],
      eligible: [],
      tested: [],
    };
    r.weapon!.observationEnd = 60;
    const v = r.weapon!.records[0];
    const h = holds.includes(n);
    Object.assign(v, {
      held: h,
      op: h ? 1 : 0,
      first: h,
      damage: h ? 150 : 0,
      opening: undefined,
      value: h ? 5000 : 800,
    });
    const stamp = {
      eventId: "held" + n,
      tick: String(BigInt(r.contribution.start) + 1000000000n),
      index: 1,
      seconds: 1,
      player: "p0",
      weapon: "Operator",
    };
    r.weapon!.events = h
      ? [
          { ...stamp, kind: "Held" },
          { ...stamp, index: 2, eventId: "kill" + n, kind: "Kill" },
          {
            ...stamp,
            index: 3,
            eventId: "damage" + n,
            kind: "Damage",
            amount: 150,
          },
          { ...stamp, index: 4, eventId: "purchase" + n, kind: "Purchase" },
        ]
      : [];
    return r as Input;
  });
}
export const target = { sid: "A", mapId: "M", team: "T", player: "p0" };
