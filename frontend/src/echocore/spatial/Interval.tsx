import { useLayoutEffect, useState } from "react";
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
  const lo = values[0],
    hi = values.at(-1)!;
  const pos = (v: number) => (hi === lo ? 50 : (100 * (v - lo)) / (hi - lo));
  const rail = (
    <section className="sp-interval" aria-label="Round interval">
      <div className="ec-line">
        {range && (
          <>
            <strong>
              {label(range[0])} – {label(range[1])}
            </strong>
            {mode === "Formation" && (
              <output>Formation · {label(range[2])}</output>
            )}
          </>
        )}
      </div>
      <div className="sp-track">
        {range && (
          <>
            <span
              style={{
                left: pos(range[0]) + "%",
                width: pos(range[1]) - pos(range[0]) + "%",
              }}
            />
            <svg
              viewBox="0 0 100 1"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d={values.map((v) => "M" + pos(v) + " 0v1").join("")}
                stroke="currentColor"
                strokeWidth=".32"
              />
            </svg>
          </>
        )}
        {[
          "Start",
          "End",
          ...(mode === "Formation" ? ["Formation time"] : []),
        ].map((name, i) => {
          const [a, b, c] = range ?? [0, 0, 0],
            v = range?.[i] ?? 0;
          const legal = values.filter(
            (t) => (i === 0 || t >= a) && (i === 1 || t <= b),
          );
          function move(t: number) {
            if (!range) return;
            const n = snap(legal, t);
            announce("");
            commit(
              i === 0
                ? [n, b, Math.max(n, c)]
                : i === 1
                  ? [a, n, Math.min(n, c)]
                  : [a, b, n],
            );
          }
          return (
            <button
              type="button"
              key={i}
              disabled={!range}
              role="slider"
              aria-label={name}
              aria-valuemin={(legal[0] ?? 0) / 1e9}
              aria-valuemax={(legal.at(-1) ?? 0) / 1e9}
              aria-valuenow={v / 1e9}
              aria-valuetext={range ? label(v) : reason}
              style={{
                left: (range ? pos(v) : i === 0 ? 0 : i === 1 ? 100 : 50) + "%",
              }}
              onPointerDown={(e) => {
                const b =
                  e.currentTarget.parentElement!.getBoundingClientRect();
                e.currentTarget.dataset.offset = String(
                  e.clientX - b.left - (pos(v) * b.width) / 100,
                );
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                const box =
                  e.currentTarget.parentElement!.getBoundingClientRect();
                move(
                  lo +
                    ((hi - lo) *
                      (e.clientX -
                        box.left -
                        Number(e.currentTarget.dataset.offset))) /
                      box.width,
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
                move(legal[Math.max(0, Math.min(k, legal.length - 1))]);
              }}
            >
              {["[", "]", "◆"][i]}
            </button>
          );
        })}
      </div>
      <small role="status">
        {range
          ? message || "Shaded gaps have no selectable observation."
          : reason}
      </small>
    </section>
  );
  return { range, rail };
}
