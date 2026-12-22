export type Trial = {
  method: "uniform" | "paired";
  earliest: number;
  latest: number;
  deadline: number;
  delay: number;
  remaining: number;
  charges: number;
  reserved: number;
  original: number | null;
  draws: number;
  seed: number;
  connections: number[][];
  synchrony: boolean;
};
export function wilson(k: number, n: number) {
  if (!Number.isInteger(n) || n < 1 || !Number.isInteger(k) || k < 0 || k > n)
    throw Error("Invalid count");
  const z = 1.95996398454,
    p = k / n,
    h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)),
    mid = p + (z * z) / (2 * n);
  return [-1, 1].map((s) =>
    Math.min(100, Math.max(0, (100 * (mid + s * h)) / (1 + (z * z) / n))),
  );
}
export const uniform = (a: number, b: number, d: number) =>
  a === b
    ? Number(d >= a) * 100
    : 100 * Math.min(1, Math.max(0, (d - a) / (b - a)));
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
export function invalid(t: Trial) {
  if (
    ![t.deadline, t.delay, t.remaining, t.earliest, t.latest].every(natural) ||
    t.earliest > t.latest ||
    t.deadline > t.remaining ||
    !natural(t.latest + t.delay)
  )
    return "Check the timing window, deadline and remaining time.";
  if (
    !natural(t.charges) ||
    !natural(t.reserved) ||
    t.charges > 100 ||
    t.charges <= t.reserved ||
    (t.original != null && (!natural(t.original) || t.original > 100))
  )
    return "One unreserved charge is required.";
  if (t.method === "uniform") return;
  if (
    t.method !== "paired" ||
    !natural(t.draws) ||
    !t.draws ||
    t.draws > 256 ||
    !natural(t.seed) ||
    !t.seed ||
    t.seed > 0xffffffff
  )
    return "Choose 1 to 256 draws.";
  if (
    !t.connections.length ||
    t.connections.length > 5 ||
    (t.synchrony && t.connections.length < 2) ||
    t.connections.some(
      (c) =>
        c.length < 2 ||
        c.length > 256 ||
        c.some((v) => !natural(v) || v < t.earliest || v > t.latest),
    )
  )
    return "Supply 2–256 intervals per connection within the window. Synchrony needs two or more connections.";
}
export function runWhatIf(t: Trial) {
  const problem = invalid(t);
  if (problem) throw Error(problem);
  let word = t.seed;
  const pick = (c: number[]) => {
    do {
      word ^= word << 13;
      word ^= word >>> 17;
      word ^= word << 5;
      word >>>= 0;
    } while (word > Math.floor(0xffffffff / c.length) * c.length);
    return c[(word - 1) % c.length];
  };
  const paired = t.method === "paired";
  const samples = paired
    ? Array.from({ length: t.draws }, () => t.connections.map(pick))
    : [];
  const draws = samples.length || null;
  function count(deadline: number, delay: number) {
    return samples.filter((xs) => {
      const times = xs.map((x, i) => (i === 0 ? x + delay : x)),
        last = Math.max(...times);
      return (
        last <= deadline && (!t.synchrony || last - Math.min(...times) <= 1000)
      );
    }).length;
  }
  const rate = (d: number, l: number) =>
    draws ? (100 * count(d, l)) / draws : uniform(t.earliest, t.latest, d - l);
  const editedPct = rate(t.deadline, t.delay),
    baselinePct =
      t.original != null && t.original > t.reserved
        ? rate(t.deadline, 0)
        : null;
  const grid = [
    ...new Set([
      Math.max(0, t.deadline - 500),
      t.deadline,
      Math.min(t.remaining, t.deadline + 500),
    ]),
  ].flatMap((deadline) =>
    [...new Set([0, t.delay, t.delay + 500])]
      .filter((delay) => natural(t.latest + delay))
      .map((delay) => ({ deadline, delay, pct: rate(deadline, delay) })),
  );
  return {
    method: t.method,
    draws,
    editedPct,
    baselinePct,
    changePp: baselinePct == null ? null : editedPct - baselinePct,
    grid,
    intervalPct: draws ? wilson(count(t.deadline, t.delay), draws) : null,
    baselineIntervalPct:
      draws && baselinePct != null ? wilson(count(t.deadline, 0), draws) : null,
  };
}
export function compareEconomy(
  balance: number,
  cap: number,
  items: {
    price: number | null;
    quantity: number;
    slot: string;
    recipient: string;
  }[],
  retained: string[],
) {
  const slots = new Set(retained);
  if (!natural(balance) || !natural(cap)) return null;
  let cost = 0;
  for (const item of items) {
    const key = JSON.stringify([item.recipient, item.slot]);
    if (
      !item.recipient ||
      !item.slot ||
      slots.has(key) ||
      item.price == null ||
      !natural(item.price) ||
      !natural(item.quantity) ||
      !item.quantity
    )
      return null;
    slots.add(key);
    cost += item.quantity * item.price;
  }
  if (!natural(cost) || cost > balance || cost > cap) return null;
  return { cost, remaining: balance - cost };
}
