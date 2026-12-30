import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { type SpatialMap } from "../../heat-plane";
import { pair, type Point } from "../../spatial";
import { usePlane } from "../spatial/Atlas";
import { cameraPlane, surface } from "../spatial/plane";
import { home } from "../spatial/projection";
import { Scene } from "../spatial/Scene";
import {
  density,
  castPalette,
  type Mask,
  type Sample,
} from "../spatial/containment";
import { spatialState, type State } from "../spatial/analysis";
import type { Analysis } from "./model";

export function Tip({
  anchor,
  children,
}: {
  anchor?: Point;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!,
      parent = el.parentElement!;
    function place() {
      const box = parent.getBoundingClientRect();
      el.style.visibility =
        box.bottom < 0 || box.top > innerHeight ? "hidden" : "visible";
      const l = (anchor ? Math.max(0, box.left) : 0) + 4,
        t = (anchor ? Math.max(0, box.top) : 0) + 4;
      const r = (anchor ? Math.min(innerWidth, box.right) : innerWidth) - 4,
        b = (anchor ? Math.min(innerHeight, box.bottom) : innerHeight) - 4;
      el.style.maxWidth = Math.max(1, Math.min(270, r - l)) + "px";
      el.style.maxHeight = Math.max(1, b - t) + "px";
      const w = el.offsetWidth,
        h = el.offsetHeight;
      const x = box.left + box.width * (anchor?.[0] ?? 0.5),
        y = box.top + box.height * (anchor?.[1] ?? 0);
      const left = anchor ? (x + w + 12 <= r ? x + 12 : x - w - 12) : x - w / 2;
      const top = anchor
        ? y + h + 12 <= b
          ? y + 12
          : y - h - 12
        : box.top - h - 6 >= t
          ? box.top - h - 6
          : box.bottom + 6;
      el.style.left = Math.max(l, Math.min(r - w, left)) - box.left + "px";
      el.style.top = Math.max(t, Math.min(b - h, top)) - box.top + "px";
    }
    place();
    const ro = new ResizeObserver(place);
    ro.observe(parent);
    ro.observe(el);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  });
  return (
    <aside ref={ref} role="tooltip" aria-live="polite" className="uc-tip">
      {children}
    </aside>
  );
}
type Cast = Analysis["rounds"][number]["casts"][number];
export const cellCenter = (x: number) => Math.floor(x / 500) * 500 + 250;
export function located(a: Analysis) {
  const observations = new Map<string, Cast>(),
    samples: Sample[] = [];
  for (const r of a.rounds)
    for (const c of r.casts) {
      const e = c.event;
      if (!e?.eventId || !pair(e.xy)) continue;
      const id = JSON.stringify([a.sid, a.mapId, r.round, e.eventId]);
      if (observations.has(id)) continue;
      observations.set(id, c);
      samples.push({
        id,
        xy: e.xy,
        weight: 1,
        cell: e.xy.map(cellCenter).join(","),
      });
    }
  return { observations, samples };
}
export function distribution(rows: Cast[], field: "ability" | "name") {
  const counts = new Map<string, { label: string; n: number }>();
  for (const c of rows) {
    const label = c[field]?.trim();
    const known = label && !/^(unknown|unverified)( player)?$/i.test(label);
    const id = known ? (field === "name" ? c.event?.player : label) : undefined;
    const k = id || "";
    const entry = counts.get(k) ?? { label: k ? label! : "Unattributed", n: 0 };
    entry.n++;
    counts.set(k, entry);
  }
  const all = [...counts.values()].sort(
    (a, b) => b.n - a.n || a.label.localeCompare(b.label),
  );
  const leaders = all
    .filter((x) => x.n === all[0].n && x.label !== "Unattributed")
    .map((x) => x.label);
  return {
    leader: leaders.length
      ? leaders.join(", ") + (leaders.length > 1 ? " (tie)" : "")
      : "—",
    counts: all.map((v) => v.label + " ×" + v.n).join(" · "),
  };
}
function Breakdown({ rows, split }: { rows: Cast[]; split: boolean }) {
  const pre = rows.filter((c) => c.phase === "Pre-plant").length,
    post = rows.filter((c) => c.phase === "Post-plant").length;
  const ability = distribution(rows, "ability"),
    player = distribution(rows, "name");
  return (
    <>
      <strong>Total Casts · {rows.length}</strong> ·{" "}
      {split ? "Connected region in cell" : "Cell"}
      <div>
        Pre-Plant {pre} · Post-Plant {post} · Unknown {rows.length - pre - post}
      </div>
      <div>Most Used Ability · {ability.leader}</div>
      {ability.counts}
      <div>Most Active Player · {player.leader}</div>
      {player.counts}
    </>
  );
}
type DensityProps = {
  reference?: ReturnType<typeof usePlane>;
  a: Analysis;
  map?: SpatialMap;
  mask?: Mask;
  saved?: State["cameras"];
  remember?: (v: State["cameras"]) => void;
};
export function CastDensity(props: DensityProps) {
  const fallback = usePlane(props.reference ? undefined : props.map);
  const reference = props.reference ?? fallback;
  return <DensityLayer {...props} reference={reference} />;
}
export function DensityLayer({
  a,
  map,
  mask,
  saved,
  remember,
  reference,
}: DensityProps & { reference: ReturnType<typeof usePlane> }) {
  const { info, layer } = reference;
  const [cameras, save] = useState(saved ?? {});
  const panel = JSON.stringify(["Utility", a.sid, a.mapId]);
  const { observations, samples } = useMemo(() => located(a), [a]);
  const plane = useMemo(
    () =>
      surface(
        map?.name ?? a.context.map,
        info,
        layer.aligned,
        samples.map((s) => s.xy),
        null,
        layer.error,
      ),
    [info, layer.aligned, layer.error, samples, map?.name],
  );
  const [epoch, refresh] = useState(0);
  const input = useMemo(() => {
    const floor = plane.metadata.floor;
    const positions = floor ? samples.map((s) => ({ ...s, floor })) : samples;
    const prepared = density(
      "Utility",
      positions,
      cameraPlane(plane, home, false, 320),
      floor,
      mask,
    );
    return { mode: "Utility" as const, samples: positions, prepared };
  }, [samples, plane, mask, epoch]);
  const { prepared } = input;
  useLayoutEffect(() => {
    if (!prepared.field) return;
    const delay = Math.max(0, prepared.field.pin.until - Date.now());
    const id = setTimeout(
      () => refresh((n) => n + 1),
      Math.min(2147483647, delay),
    );
    return () => clearTimeout(id);
  }, [prepared]);
  return (
    <section className="uc-density" aria-label="Cast Density">
      <h3>Cast Density</h3>
      <p>
        Shows where players cast their abilities, not where the abilities
        landed.
      </p>
      <Scene
        state={{ ...spatialState, cameras, opacity: 100 }}
        set={(v) => {
          if (v.cameras) {
            save(v.cameras);
            remember?.(v.cameras);
          }
        }}
        panel={panel}
        reference={reference}
        input={input}
        plane={plane}
        title={prepared.label}
        hotspot={(id, anchor) => {
          const sample = prepared.eligible.find((s) => s.id === id);
          const group = sample && prepared.support(sample);
          return group?.length ? (
            <Tip anchor={anchor}>
              <Breakdown
                split={!!prepared.field}
                rows={group.map((s) => observations.get(s.id)!)}
              />
            </Tip>
          ) : null;
        }}
      >
        <div className="uc-legend">Ability Cast Locations</div>
        {prepared.maximum > 0 ? (
          <div className="uc-legend">
            Low{" "}
            {castPalette.map(([r, g, b, opacity]) => (
              <span
                key={opacity}
                style={{
                  background: "rgba(" + [r, g, b, opacity].join(",") + ")",
                }}
              />
            ))}{" "}
            Peak · {prepared.maximum}
          </div>
        ) : (
          <p role="status">
            {!a.followup.total
              ? "No casts in this selection."
              : !samples.length
                ? "No located casts in this selection."
                : "No casts on the supported surface."}
          </p>
        )}
      </Scene>
    </section>
  );
}
