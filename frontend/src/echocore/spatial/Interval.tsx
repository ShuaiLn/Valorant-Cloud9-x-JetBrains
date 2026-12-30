import { useLayoutEffect, useRef, useState } from "react";
import type { Tick } from "../replay";
import type { State } from "./analysis";

type Range = [number, number, number];
export function relative(ticks: Tick[]) {
  const starts = ticks.filter((t) => t.type === "round-started-freezetime");
  if (!starts.length)
    starts.push(...ticks.filter((t) => t.type === "round-ended-freezetime"));
  if (
    starts.length !== 1 ||
    starts[0].order === "Conflicting" ||
    starts[0].paused
  )
    return [];
  return ticks.map((t) => Number(BigInt(t.tickNs) - BigInt(starts[0].tickNs)));
}
export function label(ns: number) {
  if (!Number.isFinite(ns) || ns < 0) return "Time unavailable";
  const s = Math.floor(ns / 1e9);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
const clocks = new WeakMap<Tick[], number[]>();
export function atTime(ticks: Tick[] | undefined, index: number) {
  if (!ticks) return "Time unavailable";
  let clock = clocks.get(ticks);
  if (!clock) {
    clock = relative(ticks);
    clocks.set(ticks, clock);
  }
  return label(clock[index]);
}
export function snap(values: number[], target: number) {
  return values.reduce((a, b) =>
    Math.abs(b - target) < Math.abs(a - target) ? b : a,
  );
}
export function reconcile(values: number[], saved?: Range) {
  if (!values.length) return;
  const valid = saved
    ? values.filter((v) => v >= saved[0] && v <= saved[1])
    : values;
  const span = valid.length ? valid : values;
  return [
    span[0],
    span.at(-1)!,
    saved ? snap(span, saved[2]) : span[0],
  ] as Range;
}
export function useInterval(
  mode: string,
  support: number[],
  state: State,
  set: (v: Partial<State>) => void,
  reason: string,
) {
  const values = [
    ...new Set(support.filter((n) => Number.isSafeInteger(n) && n >= 0)),
  ].sort((a, b) => a - b);
  const saved = state.ranges[mode],
    range = reconcile(values, saved);
  const [message, announce] = useState("");
  function commit(v: Range) {
    set({ ranges: { ...state.ranges, [mode]: v } });
  }
  useLayoutEffect(() => {
    if (!range || range.join() === saved?.join()) return;
    announce(
      saved && (range[0] > saved[1] || range[1] < saved[0])
        ? "Range reset to available times."
        : "",
    );
    commit(range);
  }, [mode, range?.join(), saved?.join()]);
  const rail = (
    <RangeSlider
      key={mode}
      {...{ values, range, mode, reason, message }}
      commit={(v) => {
        announce("");
        commit(v);
      }}
    />
  );
  return { range, rail };
}

function precise(ns: number) {
  const ms = Math.floor((ns % 1e9) / 1e6);
  return (
    label(ns) + (ms ? "." + String(ms).padStart(3, "0").replace(/0+$/, "") : "")
  );
}
function RangeSlider({
  values,
  range,
  mode,
  reason,
  message,
  commit,
}: {
  values: number[];
  range?: Range;
  mode: string;
  reason: string;
  message: string;
  commit: (r: Range) => void;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [width, measure] = useState(0);
  const drag = useRef<{
    id: number;
    start: number;
    offset: number;
    thumb?: number;
    latest?: Range;
  }>(undefined);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      measure(entry.contentRect.width),
    );
    observer.observe(rail.current!);
    return () => observer.disconnect();
  }, []);
  const lo = values[0],
    hi = values.at(-1)!;
  const [a, b, c] = range ?? [0, 0, 0];
  const pos = (v: number) => (hi === lo ? 50 : (100 * (v - lo)) / (hi - lo));
  const steps =
    hi === lo
      ? 0
      : Math.max(
          1,
          Math.min(8, Math.floor(width / 92), Math.floor((hi - lo) / 1e9) || 1),
        );
  const times = range
    ? Array.from({ length: steps + 1 }, (_, i) =>
        steps ? Math.round(lo + ((hi - lo) * i) / steps) : lo,
      )
    : [];
  const formation = mode === "Formation";
  function move(i: number, t: number) {
    if (!range) return;
    const v = snap(values, t);
    const n =
      i === 0
        ? Math.min(b, v)
        : i === 1
          ? Math.max(a, v)
          : Math.min(b, Math.max(a, v));
    const pending = drag.current;
    if (n === (pending?.latest ?? range)[i]) return;
    const next: Range =
      i === 0
        ? [n, b, Math.max(n, c)]
        : i === 1
          ? [a, n, Math.min(n, c)]
          : [a, b, n];
    if (pending) pending.latest = next;
    commit(next);
  }
  return (
    <section className="sp-interval" aria-label="Round interval">
      <div className="ec-line">
        {range && (
          <>
            <strong>
              {precise(a)} – {precise(b)}
            </strong>
            {formation && <output>Formation · {precise(c)}</output>}
          </>
        )}
      </div>
      <div className="sp-track" ref={rail} data-formation={formation}>
        {range && (
          <>
            <span
              className="sp-fill"
              style={{ left: pos(a) + "%", width: pos(b) - pos(a) + "%" }}
            />
            {values.slice(1).map((v, i) => {
              const left = pos(values[i]),
                gap = pos(v) - left;
              return (
                gap * width >= 600 && (
                  <span
                    key={v}
                    className="sp-gap"
                    style={{ left: left + "%", width: gap + "%" }}
                  />
                )
              );
            })}
            {times.map((v, i) => (
              <span className="sp-tick" key={i} style={{ left: pos(v) + "%" }}>
                {i === 0 || i === steps || hi - lo < steps * 1e9
                  ? precise(v)
                  : label(v)}
              </span>
            ))}
          </>
        )}
        {["Start", "End", ...(formation ? ["Formation time"] : [])].map(
          (name, i) => {
            const v = range?.[i] ?? 0;
            const legal = values.filter(
              (t) => (i === 0 || t >= a) && (i === 1 || t <= b),
            );
            return (
              <button
                type="button"
                key={name}
                disabled={!range}
                role="slider"
                aria-label={name}
                aria-valuemin={(legal[0] ?? 0) / 1e9}
                aria-valuemax={(legal.at(-1) ?? 0) / 1e9}
                aria-valuenow={v / 1e9}
                aria-valuetext={range ? precise(v) : reason}
                style={{ left: (range ? pos(v) : [0, 100, 50][i]) + "%" }}
                onPointerDown={(e) => {
                  if (drag.current || e.button !== 0) return;
                  const box = rail.current!.getBoundingClientRect();
                  const x = e.clientX - box.left;
                  // When hit areas overlap, use the nearer center, then drag direction at equality.
                  const centers = [a, b, c].map(
                    (time) => (pos(time) * box.width) / 100,
                  );
                  const thumb =
                    i === 2
                      ? 2
                      : a === b
                        ? undefined
                        : x < (centers[0] + centers[1]) / 2
                          ? 0
                          : 1;
                  drag.current = {
                    id: e.pointerId,
                    start: e.clientX,
                    offset: x - centers[thumb ?? i],
                    thumb,
                  };
                  e.currentTarget.setPointerCapture(e.pointerId);
                  rail
                    .current!.querySelectorAll("button")
                    [thumb ?? i].focus({ preventScroll: true });
                }}
                onPointerUp={(e) => {
                  const d = drag.current;
                  if (!d || d.id !== e.pointerId) return;
                  // Flush the last snapped value in this discrete event even if the
                  // browser delivered all preceding moves in a single frame.
                  if (d.latest && d.latest.join() !== range?.join())
                    commit(d.latest);
                  drag.current = undefined;
                }}
                onLostPointerCapture={() => {
                  drag.current = undefined;
                }}
                onPointerMove={(e) => {
                  const d = drag.current;
                  if (
                    !d ||
                    d.id !== e.pointerId ||
                    !e.currentTarget.hasPointerCapture(d.id)
                  )
                    return;
                  if (d.thumb === undefined) {
                    if (Math.abs(e.clientX - d.start) < 1) return;
                    d.thumb = e.clientX < d.start ? 0 : 1;
                    rail
                      .current!.querySelectorAll("button")
                      [d.thumb].focus({ preventScroll: true });
                  }
                  const box = rail.current!.getBoundingClientRect();
                  const x = e.clientX - box.left - d.offset;
                  // A fractional CSS pixel of endpoint rounding must not skip the final tick.
                  move(
                    d.thumb,
                    x <= 1
                      ? lo
                      : x >= box.width - 1
                        ? hi
                        : lo + ((hi - lo) * x) / box.width,
                  );
                }}
                onKeyDown={(e) => {
                  const j = legal.indexOf(v);
                  const k = (
                    {
                      Home: 0,
                      End: legal.length - 1,
                      ArrowLeft: j - 1,
                      ArrowDown: j - 1,
                      ArrowRight: j + 1,
                      ArrowUp: j + 1,
                    } as Record<string, number>
                  )[e.key];
                  if (k == null) return;
                  e.preventDefault();
                  e.stopPropagation();
                  move(i, legal[Math.max(0, Math.min(k, legal.length - 1))]);
                }}
              />
            );
          },
        )}
      </div>
      <small role="status">
        {range
          ? message || "Striped gaps have no selectable observation."
          : reason}
      </small>
    </section>
  );
}
