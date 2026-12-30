import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { RadialExpansion } from "../spatial/Radial";
import "../spatial/scene.css";
import "./intelligence.css";
import type { Factor } from "./model";

const names = ["Current Match", "Overall"];
const percentage = (v: Factor) => ((100 * v.w) / v.n).toFixed(1) + "%";
type Vertex = {
  index: number;
  slot: number;
  x: number;
  y: number;
  factor: Factor;
  series: number;
  id: string;
};
const describe = (p: Vertex) =>
  names[p.series] +
  " · " +
  p.factor.label +
  " · " +
  percentage(p.factor) +
  " (" +
  p.factor.w +
  "/" +
  p.factor.n +
  ")";
const position = (x: number, y: number): CSSProperties => ({
  left: x * 100 + "%",
  top: y * 100 + "%",
});

export function segments(values: (number | null)[]) {
  return values.flatMap((v, i) =>
    v == null || values[(i + 1) % values.length] == null
      ? []
      : [[i, (i + 1) % values.length]],
  );
}
export function geometry(axes: Factor[], prior: Factor[]) {
  const directions = axes.flatMap((a, i) => (a.n || prior[i]?.n ? [i] : []));
  const count = directions.length;
  function at(slot: number, r: number) {
    const theta = (2 * Math.PI * slot) / count;
    return {
      x: 0.5 + (Math.sin(theta) * r) / 2,
      y: 0.5 - (Math.cos(theta) * r) / 2,
    };
  }
  const contours = [axes, prior].map((sample, series) => {
    const vertices = directions.flatMap((index, slot) => {
      const factor = sample[index];
      if (!factor?.n) return [];
      const coords =
        count >= 3
          ? at(slot, factor.w / factor.n)
          : {
              x: series ? 0.8 : 0.2,
              y: count === 1 ? 0.48 : 0.32 + slot * 0.26,
            };
      return [
        { index, slot, ...coords, factor, series, id: series + "-" + index },
      ];
    });
    const adjacent = segments(
      directions.map((i) => (sample[i]?.n ? sample[i].w : null)),
    );
    const edges =
      vertices.length < 3
        ? []
        : vertices.map((a, i) => {
            const b = vertices[(i + 1) % vertices.length];
            return {
              a,
              b,
              bridge: !adjacent.some(([start]) => start === a.slot),
            };
          });
    const area = edges.reduce(
      (total, { a, b }) => total + a.x * b.y - a.y * b.x,
      0,
    );
    return {
      vertices,
      edges,
      fill: vertices.length === count && Math.abs(area) > Number.EPSILON,
    };
  });
  return { directions, at, contours };
}

function evidence(p: Vertex, player: boolean) {
  const { label, w, n, events, firstKills, firstDeaths } = p.factor;
  if (player) {
    switch (label) {
      case "Kill":
        return [w + " kill rounds", events + " kills"];
      case "Opening":
        return [
          w + " entries",
          firstKills + " first kills · " + firstDeaths + " first deaths",
        ];
      case "Survival":
        return [w + " survived", n + " known endings"];
      case "Assist":
        return [w + " assist rounds", events + " assists"];
      case "Cast":
        return [w + " casting rounds", events + " casts"];
      case "Clutch":
        return [w + " conversions", n + " attempts"];
    }
  }
  return [
    w +
      " " +
      ["wins", "openers won", "leads", "conversions", "casting rounds", "wins"][
        p.index
      ],
    n +
      " " +
      [
        "known outcomes",
        "openers",
        "known rounds",
        "attempts",
        "clean rounds",
        "holder rounds",
      ][p.index],
  ];
}

export function Radar({
  axes,
  prior,
  series,
  choose,
  historical = false,
}: {
  axes: Factor[];
  prior: Factor[];
  series: number[];
  choose: (i: number) => void;
  historical?: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string>();
  const [picker, pick] = useState<string[]>([]);
  const [hint, identify] = useState<string>();
  const origin = useRef<HTMLButtonElement | null>(null);
  const { directions, at, contours } = geometry(axes, prior);
  const points = contours.flatMap((c) => c.vertices);
  const current = points.find((p) => p.id === open);
  const sparse = directions.length < 3;
  const overall = contours[1].vertices.length > 0;
  const expanded = !!current || picker.length > 0;
  const player = axes[0]?.label === "Kill";
  const tip = points.find((p) => p.id === hint);
  function dismiss(restore = false) {
    setOpen(undefined);
    pick([]);
    if (restore) origin.current?.focus({ preventScroll: true });
  }
  useLayoutEffect(() => {
    if (!expanded) return;
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) dismiss();
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        dismiss(true);
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [expanded]);
  useLayoutEffect(() => {
    if (picker.length)
      root.current
        ?.querySelector<HTMLButtonElement>(".radar-picker button")
        ?.focus({ preventScroll: true });
  }, [picker]);
  function select(p: Vertex) {
    setOpen(p.id);
    pick([]);
    choose(p.index);
    const button = root.current!.querySelector<HTMLButtonElement>(
      '[data-marker="' + p.id + '"]',
    )!;
    origin.current = button;
    button.focus({ preventScroll: true });
  }
  function activate(p: Vertex, button: HTMLButtonElement) {
    const width = button.parentElement!.getBoundingClientRect().width;
    const group = points.filter(
      (v) => Math.hypot(v.x - p.x, v.y - p.y) * width < 23,
    );
    if (group.length > 1) {
      origin.current = button;
      setOpen(undefined);
      pick(group.map((v) => v.id));
    } else select(p);
  }
  function detail(p: Vertex) {
    const [title, extra] = evidence(p, player),
      i = p.index,
      n = series[i];
    const delta =
      axes[i]?.n && prior[i]?.n
        ? 100 * (axes[i].w / axes[i].n - prior[i].w / prior[i].n)
        : null;
    const change =
      delta === null
        ? "No comparison"
        : (delta > 0 ? "+" : "") + delta.toFixed(1) + " pp";
    return (
      <RadialExpansion
        key={p.id}
        anchor={[p.x, p.y]}
        label={describe(p)}
        branches={[
          <>
            <strong>{p.factor.label}</strong>
            {names[p.series]}
          </>,
          <>
            <strong>{percentage(p.factor)}</strong>
            {p.factor.w}/{p.factor.n} eligible
            <button
              type="button"
              aria-label="Close factor"
              onClick={() => dismiss(true)}
            >
              Close
            </button>
          </>,
          <>
            <strong>{title}</strong>
            {extra}
          </>,
          <>
            <strong>{change}</strong>
            {n > 0 && (
              <>
                Overall n={n} series
                {n === 1 && <span>Small sample</span>}
              </>
            )}
          </>,
        ]}
      />
    );
  }
  const grid = (r: number) =>
    directions
      .map((_, slot) => {
        const { x, y } = at(slot, r);
        return x * 1000 + "," + y * 1000;
      })
      .join(" ");
  return (
    <section
      className="ec-radar"
      aria-label="Performance radar"
      ref={root}
      onClick={(e) => {
        if (!(e.target as Element).closest("button,.sp-branch,.radar-picker"))
          dismiss();
      }}
      onKeyDown={(e) => {
        if (
          !["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)
        )
          return;
        const buttons = Array.from(
          root.current!.querySelectorAll<HTMLButtonElement>(
            picker.length ? ".radar-picker button" : "button[data-marker]",
          ),
        );
        const i = buttons.indexOf(e.target as HTMLButtonElement);
        if (i < 0) return;
        e.preventDefault();
        buttons[
          (i +
            (["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1) +
            buttons.length) %
            buttons.length
        ].focus();
      }}
    >
      <div className="radar-legend">
        {names.map((name, j) => (
          <span
            key={name}
            data-series={j}
            aria-disabled={!contours[j].vertices.length}
          >
            <i />
            {name}
          </span>
        ))}
      </div>
      <div className="radar-hint">
        {tip
          ? describe(tip)
          : !points.length
            ? "No eligible rounds"
            : !overall
              ? historical
                ? "Inspect this map for its earlier comparison."
                : "Overall unavailable · No comparable rounds"
              : "Select a point to inspect a factor"}
      </div>
      {!!points.length && (
        <div className={"radar-frame" + (sparse ? " is-sparse" : "")}>
          <div className="radar-plane">
            {!sparse && (
              <svg viewBox="0 0 1000 1000" aria-hidden="true">
                {[0.25, 0.5, 0.75, 1].map((r) => (
                  <polygon key={r} points={grid(r)} />
                ))}
                {directions.map((index, slot) => (
                  <line
                    key={index}
                    x1={500}
                    y1={500}
                    x2={at(slot, 1).x * 1000}
                    y2={at(slot, 1).y * 1000}
                  />
                ))}
                {[1, 0].map((j) => {
                  const { edges, fill, vertices } = contours[j];
                  return (
                    <g key={j} data-series={j}>
                      {fill && (
                        <polygon
                          points={vertices
                            .map((v) => v.x * 1000 + "," + v.y * 1000)
                            .join(" ")}
                        />
                      )}
                      {edges.map(({ a, b, bridge }) => (
                        <line
                          key={a.id}
                          x1={a.x * 1000}
                          y1={a.y * 1000}
                          x2={b.x * 1000}
                          y2={b.y * 1000}
                          strokeDasharray={bridge ? "5 5" : undefined}
                        />
                      ))}
                    </g>
                  );
                })}
              </svg>
            )}
            {directions.map((i, slot) => {
              const { x, y } = at(slot, 1);
              const top = Math.abs(x - 0.5) < 0.01;
              const style = sparse
                ? position(
                    0.5,
                    directions.length === 1 ? 0.48 : 0.32 + slot * 0.26,
                  )
                : top
                  ? position(0.5, y < 0.5 ? 0 : 1)
                  : position(x < 0.5 ? 0 : 1, Math.min(0.8, y));
              const side = sparse
                ? ""
                : top
                  ? y < 0.5
                    ? "north"
                    : "south"
                  : x < 0.5
                    ? "west"
                    : "east";
              return (
                <span
                  key={i}
                  style={style}
                  className={
                    "radar-axis " + side + (!top && y > 0.8 ? " diagonal" : "")
                  }
                >
                  {axes[i].label}
                </span>
              );
            })}
            {points.map((p) => (
              <button
                type="button"
                data-marker={p.id}
                data-series={p.series}
                key={p.id}
                style={position(p.x, p.y)}
                aria-label={describe(p)}
                aria-pressed={current === p}
                aria-expanded={current === p || picker.includes(p.id)}
                onMouseEnter={() => identify(p.id)}
                onMouseLeave={(e) =>
                  identify(
                    e.currentTarget === document.activeElement
                      ? p.id
                      : undefined,
                  )
                }
                onFocus={() => identify(p.id)}
                onBlur={() => identify(undefined)}
                onClick={(e) => activate(p, e.currentTarget)}
              >
                <i />
                {sparse && percentage(p.factor)}
              </button>
            ))}
            {!!picker.length && (
              <div
                className="radar-picker"
                role="group"
                aria-label="Choose series and factor"
              >
                {points
                  .filter((p) => picker.includes(p.id))
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      data-series={p.series}
                      onClick={() => select(p)}
                    >
                      <i />
                      {describe(p)}
                    </button>
                  ))}
              </div>
            )}
            {current && detail(current)}
          </div>
        </div>
      )}
      {!sparse &&
        contours.map(({ vertices }, j) =>
          vertices.length > 0 && vertices.length < 3 ? (
            <small key={j}>
              {names[j]} ·{" "}
              {vertices
                .map((p) => p.factor.label + " " + percentage(p.factor))
                .join(" · ")}
            </small>
          ) : null,
        )}
      <details>
        <summary>Limitations</summary>
        <p>
          Overall pools eligible earlier series for the same team, map, exact
          patch, lineup and side filter{player ? ", player and Agent" : ""}. One
          series is descriptive only. Differences are Current Match minus
          Overall in percentage points.
        </p>
        <p>
          The center is zero. Guides mark 25%, 50%, 75% and 100%. A dashed edge
          bridges missing factors without estimating them. Fewer than three
          values form no contour.
        </p>
      </details>
    </section>
  );
}
