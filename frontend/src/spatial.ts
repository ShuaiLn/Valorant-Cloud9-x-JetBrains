export type Point = [number, number];
export type Bounds = [Point, Point];
export function pair(p: unknown): p is Point {
  return Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
}
export function exactXY(value: unknown) {
  if (Array.isArray(value) && value[2] === "Exact" && pair(value[0]))
    return value[0];
}

export function inside(p: Point, [[x, y], [r, t]]: Bounds) {
  return p[0] >= x && p[0] <= r && p[1] >= y && p[1] <= t;
}

// Camera only. A long stationary sample should not pull the entire round
// into a single pixel. Give each distinct XY one vote and use a broad outer
// fence on both axes. Retain the original extrema for inspection.
export function framing(input: Point[], minimumSpan = 1) {
  const unique = new Map<string, Point>();
  for (const p of input) if (pair(p)) unique.set(p.join(","), p);
  const points = [...unique.values()];
  if (!points.length) return;
  const axes = [0, 1].map((i) => points.map((p) => p[i]).sort((a, b) => a - b));
  const n = points.length,
    k = n < 10 ? 0 : Math.floor(n / 10);
  const span = Math.max(minimumSpan, ...axes.map((a) => a[n - 1 - k] - a[k]));
  const core = points.filter((p) =>
    axes.every(
      (a, i) => p[i] >= a[k] - 2 * span && p[i] <= a[n - 1 - k] + 2 * span,
    ),
  );
  function extent(list: Point[]): Bounds {
    const lo: Point = [...list[0]],
      hi: Point = [...lo];
    for (const p of list)
      for (let i = 0; i < 2; i++) {
        lo[i] = Math.min(lo[i], p[i]);
        hi[i] = Math.max(hi[i], p[i]);
      }
    return [lo, hi];
  }
  // Nested marginal extrema bound isolated image omissions without sending
  // a round's XY history to the renderer. Neither camera extent is changed.
  const insets = Array.from({ length: Math.min(8, k) }, (_, i): Bounds => [
    [axes[0][i + 1], axes[1][i + 1]],
    [axes[0][n - 2 - i], axes[1][n - 2 - i]],
  ]);
  return {
    full: extent(points),
    fit: extent(core),
    outside: n - core.length,
    insets,
  };
}
export function frameCamera([[x, y], [r, t]]: Bounds, padding = 0) {
  // Half-ranges avoid overflow even when finite coordinates have opposite signs.
  const half = Math.max(
    (padding || 1) / 2,
    r / 2 - x / 2 + padding / 2,
    t / 2 - y / 2 + padding / 2,
  );
  const center: Point = [
    x / 2 + r / 2 + padding / 2,
    y / 2 + t / 2 + padding / 2,
  ];
  const at = ([u, v]: Point, focus = center): Point => [
    (u / 2 - focus[0] / 2) / half,
    (focus[1] / 2 - v / 2) / half,
  ];
  return { at, half };
}
type PositionFrame = { lanes?: Record<string, { position?: unknown }> };
export function roundFrame(rows: PositionFrame[]) {
  const points: Point[] = [];
  for (const e of rows)
    for (const lane of Object.values(e.lanes ?? {})) {
      const xy = exactXY(lane.position);
      if (xy) points.push(xy);
    }
  return framing(points);
}

export type SequenceFrame = {
  tickNs: string;
  session: number | string;
  sequence: number;
  ordinal: number;
  paused: boolean;
  order: string;
  break?: string;
  full?: boolean;
  lifeBreaks?: string[];
  lifeSupport?: Record<string, [number, number | null]>;
  role?: string;
  action: Record<string, unknown>;
  type: string;
} & PositionFrame;
export function change(a?: SequenceFrame, b?: SequenceFrame) {
  if (!a || !b) return null;
  const ms = Number(BigInt(b.tickNs) - BigInt(a.tickNs)) / 1e6;
  return {
    ms,
    stop:
      ms > 3000 ||
      ms < 0 ||
      a.session !== b.session ||
      b.sequence < a.sequence ||
      b.sequence > a.sequence + 1 ||
      (b.sequence === a.sequence && b.ordinal <= a.ordinal) ||
      !!b.break ||
      a.paused ||
      b.paused ||
      a.order === "Conflicting" ||
      b.order === "Conflicting",
  };
}

// Keep only trail inputs when a window rolls over. Drop prior detail,
// inventories, clocks unrelated to ordering and other participant fields.
export function trailTail(frames: SequenceFrame[]): SequenceFrame[] {
  return frames
    .slice(-40)
    .map(
      ({
        tickNs,
        session,
        sequence,
        ordinal,
        paused,
        order,
        break: cut,
        full,
        lifeBreaks,
        lifeSupport,
        role,
        action,
        type,
        lanes,
      }) => ({
        tickNs,
        session,
        sequence,
        ordinal,
        paused,
        order,
        break: cut,
        full,
        lifeBreaks,
        lifeSupport,
        role,
        type,
        action: { actor: action.actor, target: action.target },
        lanes: Object.fromEntries(
          Object.entries(lanes ?? {}).map(([id, v]) => [
            id,
            { position: v.position },
          ]),
        ),
      }),
    );
}

// Prefix only. Breadcrumbs show earlier, directly reported XY in the same
// supported life. Never join them into a route or infer a missing endpoint.
export function trail(
  rows: SequenceFrame[],
  id: string,
  seconds: number,
  explicit: boolean,
) {
  const samples: { xy: Point; age: number; state: number }[] = [];
  let later = rows.at(-1);
  if (!later || !seconds) return samples;
  const stamp = BigInt(later.tickNs);
  const byTime = new Map<string, Point>();
  for (let i = rows.length - 1; i >= 0 && samples.length < 40; i--) {
    const frame = rows[i],
      state = frame.lifeSupport?.[id]?.[0] ?? 0;
    const xy = exactXY(frame.lanes?.[id]?.position);
    const age = Number(stamp - BigInt(frame.tickNs)) / 1e9;
    if (
      !xy ||
      state <= 0 ||
      (explicit && state !== 2) ||
      age < 0 ||
      age > seconds ||
      frame.paused ||
      frame.order === "Conflicting" ||
      frame.lifeBreaks?.includes(id) ||
      (frame.role === "Elimination" && frame.action.target === id) ||
      (later !== frame && (change(frame, later)?.stop || later.full)) ||
      (/teleport|respawn|revive|resurrect|used-ability/i.test(frame.type) &&
        (!frame.action.actor ||
          frame.action.actor === id ||
          frame.action.target === id))
    )
      break;
    const same = byTime.get(frame.tickNs);
    if (same && (same[0] !== xy[0] || same[1] !== xy[1])) {
      if (age > 0) samples.pop();
      break;
    }
    if (!same && age > 0) samples.push({ xy, age, state });
    byTime.set(frame.tickNs, xy);
    later = frame;
  }
  return samples;
}

// Keep every true anchor fixed. Reserve space for each displaced label and
// avoid covering other anchors. Evaluate the nearest candidates first.
export function placeLabels(points: Point[], width: number, height: number) {
  const placed: Point[] = [];
  const slots: Point[] = [];
  for (let x = width / 2 + 4; x <= 600 - width / 2; x += width + 4)
    for (let y = height / 2 + 4; y <= 600 - height / 2; y += height + 4)
      slots.push([x, y]);
  for (const [cx, cy] of points) {
    const preferred: Point[] = [];
    for (const dy of [-1, 1, -2, 2])
      for (const dx of [0, 1, -1]) {
        preferred.push([
          Math.max(
            width / 2 + 3,
            Math.min(597 - width / 2, cx + dx * width * 0.65),
          ),
          cy + dy * (height / 2 + 11),
        ]);
      }
    let best: Point | undefined,
      score = Infinity;
    for (const candidate of [...preferred, ...slots]) {
      const [x, y] = candidate;
      if (
        y < height / 2 + 2 ||
        y > 598 - height / 2 ||
        placed.some(
          ([u, v]) =>
            Math.abs(u - x) < width + 3 && Math.abs(v - y) < height + 3,
        )
      )
        continue;
      const cost =
        (x - cx) ** 2 +
        (y - cy) ** 2 +
        (points.some(
          ([u, v]) =>
            Math.abs(u - x) < width / 2 + 5 && Math.abs(v - y) < height / 2 + 5,
        )
          ? 1e6
          : 0);
      if (cost < score) {
        score = cost;
        best = candidate;
      }
    }
    placed.push(best ?? [cx, cy]);
  }
  return placed;
}
