// Statistical summaries of recorded game events, scoped to one player and map.
type Row = Record<string, any>;
type Anchor = { round: number; index: number };
type Cell = Anchor & { x: number; y: number; seconds: number };
type Mark = Anchor & { label: string; xy: string; time: string };
const second = 1_000_000_000n;
const abs = (x: bigint) => (x < 0n ? -x : x);
const exact = (lane: Row | undefined, field: string) =>
  lane?.[field]?.[2] === "Exact" ? lane[field][0] : null;

export class Profile {
  private grid = new Map<string, Cell>();
  private marks: Mark[] = [];
  private excluded = 0;
  private requested = 0;
  private observed = 0;
  private casts = 0;
  private held = 0;
  private uses = 0;

  add(rows: Row[], round: number, pid: string) {
    const freeze = rows.filter((e) => e.type === "round-ended-freezetime");
    const won = rows.filter((e) => e.type === "team-won-round");
    const start = BigInt(freeze[0]?.tickNs ?? 0);
    const end = BigInt(won[0]?.tickNs ?? 0);
    const valid =
      freeze.length === 1 &&
      won.length === 1 &&
      end > start &&
      end - start <= 3600n * second &&
      !rows.some(
        (e) =>
          e.paused ||
          e.order === "Conflicting" ||
          e.break === "Sequence gap" ||
          e.session !== rows[0].session,
      );
    const points = new Map<bigint, { index: number; xy: number[] } | null>();
    const stops: bigint[] = [];
    rows.forEach((e, index) => {
      const lane = e.lanes[pid];
      const xy: number[] | null = exact(lane, "position");
      const tick = BigInt(e.tickNs);
      const mark = (label: string) =>
        this.marks.push({
          round,
          index,
          time: e.time,
          label,
          xy: xy?.join(", ") ?? "Unknown",
        });
      if (exact(lane, "possession")) {
        mark("Operator held");
        this.held++;
      }
      if (e.action.actor === pid) {
        if (e.role === "Cast") {
          this.casts++;
          mark("Cast · " + (e.action.ability || "Unknown ability"));
        }
        if (
          (e.role === "Damage" &&
            e.action.source?.toLowerCase() === "operator") ||
          (e.role === "Elimination" &&
            e.action.item?.toLowerCase() === "operator")
        ) {
          this.uses++;
          mark("Operator · " + e.role);
        }
      }
      if (!valid || tick < start || tick >= end) return;
      if (exact(lane, "alive") === false) stops.push(tick);
      if (!xy || lane?.alive?.[0] !== true) return;
      const previous = points.get(tick);
      if (previous === undefined) points.set(tick, { index, xy });
      else if (
        previous &&
        (previous.xy[0] !== xy[0] || previous.xy[1] !== xy[1])
      )
        points.set(tick, null);
    });
    if (!valid) {
      this.excluded++;
      return;
    }
    this.requested += Number(end - start) / 1e9;
    const bins = new Map<
      bigint,
      {
        index: number;
        tick: bigint;
        xy: number[];
        distance: bigint;
        length: bigint;
      }
    >();
    for (const [tick, p] of points) {
      if (!p) continue;
      const origin = start + ((tick - start) / second) * second;
      const length = end - origin < second ? end - origin : second;
      const distance = abs(tick - (origin + length / 2n));
      const previous = bins.get(origin);
      if (
        !previous ||
        distance < previous.distance ||
        (distance === previous.distance && tick < previous.tick)
      )
        bins.set(origin, { ...p, tick, distance, length });
    }
    for (const [origin, b] of bins) {
      const [x, y] = b.xy.map((v) => Math.floor(v / 500) * 500);
      const key = x + "," + y;
      const cell = this.grid.get(key) ?? {
        x,
        y,
        seconds: 0,
        round,
        index: b.index,
      };
      const stop = stops.find((t) => t > b.tick);
      const seconds =
        Number(stop && stop - origin < b.length ? stop - origin : b.length) /
        1e9;
      this.observed += seconds;
      cell.seconds += seconds;
      this.grid.set(key, cell);
    }
  }
  page(offset: number) {
    const cells = [...this.grid.values()].sort(
      (a, b) => b.seconds - a.seconds || a.x - b.x || a.y - b.y,
    );
    return {
      excluded: this.excluded,
      requested: this.requested,
      observed: this.observed,
      casts: this.casts,
      held: this.held,
      uses: this.uses,
      cellCount: cells.length,
      markCount: this.marks.length,
      cells: cells.slice(offset, offset + 20),
      marks: this.marks.slice(offset, offset + 20),
    };
  }
}
export type TacticalPage = ReturnType<Profile["page"]>;
