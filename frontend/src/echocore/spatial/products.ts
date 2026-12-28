import { summarize, type Track, type HeatFilter } from "../../device-tactics";
import { density, type Mask, type Sample } from "./containment";
import { cameraPlane, type Surface } from "./plane";
import { home } from "./projection";

export type Anchor = Sample & {
  pid: string;
  team: string;
  round: number;
  index: number;
  eventId?: string;
  state: number;
  time: number;
};
export function product(
  rows: Track[],
  q: HeatFilter,
  plane: Surface,
  mask?: Mask,
) {
  const camera = cameraPlane(plane, home, false, 320);
  const mode = q.metric === "deaths" ? "Death" : "Standard";
  const floor = plane.metadata.floor;
  const approved = density(mode, [], camera, floor, mask).field;
  const anchors: Anchor[] = [];
  const cells = new Map<string, { value: number; count: number }>();
  let total = 0;
  const exposure = q.metric === "exposure";
  const summary = summarize(
    rows,
    { ...q, detail: false },
    q.step,
    undefined,
    (r, p, seconds, cell) => {
      const weight = exposure ? seconds : 1;
      if (approved && !approved.clear(p.xy!, p.xy!)) return;
      const bin = cells.get(cell) ?? { value: 0, count: 0 };
      bin.value += weight;
      bin.count++;
      cells.set(cell, bin);
      total += weight;
      anchors.push({
        id: JSON.stringify([
          r.sid,
          r.mapId,
          r.round,
          r.pid,
          p.eventId,
          p.index,
        ]),
        pid: r.pid,
        team: r.team,
        round: r.round,
        index: p.index,
        eventId: p.eventId,
        xy: p.xy!,
        state: p.state,
        weight,
        cell,
        floor,
        time: p.t - (r.buy ?? 0),
      });
    },
  )(0);
  anchors.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const p of anchors) p.weight /= total;
  return {
    anchors,
    cells,
    total,
    summary,
    mode,
    camera,
    floor,
    approved,
    withheld: summary.count - anchors.length,
  } as const;
}
export function panels(
  products: ReturnType<typeof product>[],
  width: number,
  radius: number,
  scale: string,
) {
  const plans = products.map(({ mode, anchors, camera, floor, approved }) => {
    const prepared = density(
      mode,
      anchors,
      camera,
      floor,
      approved,
      approved ? (radius * width) / approved.step : radius,
      width,
    );
    return { mode, samples: anchors, prepared, scale };
  });
  const peak = Math.max(...plans.map((p) => p.prepared.peak));
  return plans.map((p) => ({ ...p, peak }));
}
