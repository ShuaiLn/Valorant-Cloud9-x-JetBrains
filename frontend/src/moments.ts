import type { Round } from "./device-index";

export function ordered(r: Round) {
  return [...r.frames]
    .sort(
      ({ event: a }, { event: b }) =>
        a.session - b.session ||
        Number(BigInt(a.tickNs) - BigInt(b.tickNs)) ||
        a.sequence - b.sequence ||
        a.ordinal - b.ordinal ||
        a.eventId.localeCompare(b.eventId),
    )
    .map((f) => f.event);
}
export function eliminations(rows: Record<string, any>[]) {
  return rows.flatMap((e, index) =>
    e.role === "Elimination"
      ? [
          {
            index,
            eventId: e.eventId,
            time: e.time,
            actor: e.action.actor,
            target: e.action.target,
          },
        ]
      : [],
  );
}
export function snapshot(
  rows: Record<string, any>[],
  eventId: string,
  seconds: number,
) {
  const index = rows.findIndex(
    (e) => e.eventId === eventId && e.role === "Elimination",
  );
  if (index < 0 || seconds < 5 || seconds % 5) throw Error("invalid");
  const anchor = rows[index];
  const diff = (e: Record<string, any>) =>
    Number(BigInt(e.tickNs) - BigInt(anchor.tickNs)) / 1e6;
  const ok = (j: number) => {
    const a = rows[j - 1],
      b = rows[j];
    return (
      !!a &&
      !!b &&
      !a.paused &&
      !b.paused &&
      a.session === b.session &&
      !b.break &&
      a.order !== "Conflicting" &&
      b.order !== "Conflicting" &&
      BigInt(b.tickNs) >= BigInt(a.tickNs) &&
      BigInt(b.tickNs) - BigInt(a.tickNs) <= 3000000000n &&
      Math.abs(diff(a)) <= seconds * 1000 &&
      Math.abs(diff(b)) <= seconds * 1000
    );
  };
  let low = index,
    high = index;
  while (ok(low)) low--;
  while (ok(high + 1)) high++;
  const sample = (j: number) =>
    j < low || j > high
      ? null
      : { index: j, event: rows[j], offsetMs: diff(rows[j]) };
  return {
    eventId,
    index,
    low,
    high,
    before: sample(index - 1),
    at: sample(index),
    after: sample(index + 1),
    lowerMs: diff(rows[low]),
    upperMs: diff(rows[high]),
  };
}
