import { lazy, Suspense, useState } from "react";
import type { Analysis } from "./model";
const Chart = lazy(() => import("../design-system/Chart"));
type Axis = Analysis["axes"][number];
export const percent = (x: { w: number; n: number }) =>
  x.n
    ? ((100 * x.w) / x.n).toFixed(1) + "% · " + x.w + "/" + x.n
    : "Unavailable";
export function segments(values: (number | null)[]) {
  return values.flatMap((v, i) =>
    v == null || values[(i + 1) % values.length] == null
      ? []
      : [[i, (i + 1) % values.length]],
  );
}
function Radar({
  axes,
  prior,
  choose,
}: {
  axes: Axis[];
  prior: Axis[];
  choose: (i: number) => void;
}) {
  const point = (i: number, v: number) => {
    const t = (2 * Math.PI * i) / axes.length;
    return [180 + Math.sin(t) * v, 146 - Math.cos(t) * v];
  };
  const polygon = (v: number) =>
    axes.map((_, i) => point(i, v).join(",")).join(" ");
  return (
    <svg
      className="ec-radar"
      viewBox="0 0 360 292"
      aria-label="Observed percentages, zero at center and 100 at edge"
      role="img"
    >
      {[25, 50, 75, 100].map((v) => (
        <polygon
          key={v}
          points={polygon(v)}
          stroke="var(--ec-rule)"
          fill="none"
        />
      ))}
      {axes.map((a, i) => (
        <g key={i} onClick={() => choose(i)}>
          <line
            x1="180"
            y1="146"
            x2={point(i, 100)[0]}
            y2={point(i, 100)[1]}
            stroke="var(--ec-rule)"
          />
          <text
            fill="currentColor"
            textAnchor="middle"
            x={point(i, 133)[0]}
            y={point(i, 130)[1] + 4}
          >
            {a.label}
            {!a.n ? " —" : ""}
          </text>
        </g>
      ))}
      {[prior, axes].map((series, j) => {
        const coords = series.map((a, i) => point(i, (a.value ?? 0) * 100));
        return (
          <g
            key={j}
            stroke={j ? "var(--ec-selected)" : "var(--ec-secondary)"}
            strokeWidth="2.5"
            strokeDasharray={j ? undefined : "4 4"}
          >
            {segments(series.map((a) => a.value)).map(([i, k]) => (
              <line
                key={i}
                x1={coords[i][0]}
                y1={coords[i][1]}
                x2={coords[k][0]}
                y2={coords[k][1]}
              />
            ))}
            {series.map((a, i) =>
              a.n ? (
                <circle
                  key={i}
                  cx={coords[i][0]}
                  cy={coords[i][1]}
                  r={j ? 4 : 6}
                  fill={j ? "var(--ec-selected)" : "var(--ec-raised)"}
                  onClick={() => choose(i)}
                >
                  <title>
                    {a.label} · {percent(a)}
                  </title>
                </circle>
              ) : null,
            )}
          </g>
        );
      })}
    </svg>
  );
}
export function Performance({
  a,
  compact = false,
  inspect,
  open,
}: {
  a: Analysis;
  compact?: boolean;
  inspect?: (m: NonNullable<Analysis["rounds"][number]["anchor"]>) => void;
  open: (i: number) => void;
}) {
  const [axis, set] = useState(0),
    [point, pick] = useState<number>();
  const chosen = a.trend[point ?? -1];
  const sample = chosen?.axes ?? a.axes;
  const historical = chosen && !chosen.isCurrent;
  const prior = historical ? [] : a.prior;
  const factor = sample[axis];
  const player = a.axes[0]?.label === "Kill";
  const descriptions = player
    ? [
        "Rounds with an elimination",
        "Opening involvement",
        "Rounds survived",
        "Rounds with an assist",
        "Rounds with a recorded cast",
        "Clutches won",
      ]
    : [
        "Rounds won",
        "Opening kills secured",
        "Rounds won after a numerical advantage",
        "Clutches won",
        "Rounds with a recorded cast",
        "Rounds won with observed Operator possession",
      ];
  if (!factor) return null;
  return (
    <div>
      {!compact && (
        <details open>
          <summary>Performance trend · {descriptions[axis]}</summary>
          <Suspense>
            <Chart
              line
              radar={false}
              labels={a.trend.map((t) => t.date)}
              series={[
                {
                  name: factor.label,
                  values: a.trend.map((t) =>
                    t.axes[axis]?.value == null
                      ? null
                      : t.axes[axis].value! * 100,
                  ),
                },
              ]}
              select={pick}
            />
          </Suspense>
          <div className="ec-scroll">
            {a.trend.map((t, i) => (
              <button
                key={i}
                aria-pressed={point === i}
                onClick={() => pick(point === i ? undefined : i)}
              >
                {t.date} ·{" "}
                {t.axes[axis] ? percent(t.axes[axis]) : "Unavailable"}
              </button>
            ))}
          </div>
          {chosen && (
            <button onClick={() => open(point!)}>Inspect this map</button>
          )}
        </details>
      )}
      <div className="ec-pair">
        <Radar axes={sample} prior={prior} choose={set} />
        <div>
          <p>
            {chosen?.date ?? a.context.date} · {descriptions[axis]}
          </p>
          <table>
            <thead>
              <tr>
                <th>Factor</th>
                <th>Observed</th>
                <th>Earlier</th>
              </tr>
            </thead>
            <tbody>
              {sample.map((v, i) => (
                <tr key={i}>
                  <th>
                    <button aria-pressed={axis === i} onClick={() => set(i)}>
                      {v.label}
                    </button>
                  </th>
                  <td>{percent(v)}</td>
                  <td>{prior[i] ? percent(prior[i]) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!historical && (
            <details>
              <summary>Contributing rounds</summary>
              <div className="ec-scroll">
                {a.rounds
                  .filter((r) => r.signals[axis] != null)
                  .map((r) => {
                    const hit = r.signals[axis];
                    const m =
                      (axis === 4
                        ? r.casts[0]?.event
                        : axis === 1
                          ? r.facts.find((f) => f.family === "opening")?.event
                          : undefined) ?? r.anchor;
                    return (
                      <button
                        key={r.round}
                        disabled={!m}
                        onClick={() => m && inspect?.(m)}
                      >
                        R{r.round} · {hit ? "Yes" : "No"}
                      </button>
                    );
                  })}
              </div>
              {!factor.n && <p>No eligible rounds for this factor.</p>}
            </details>
          )}
          {historical ? (
            <p>Inspect this map for its own earlier benchmark.</p>
          ) : (
            <p>
              Earlier series · {a.priorSeries} on this map, patch and lineup
              {player ? ", same agent" : ""}. Dashed line shows the earlier
              sample. Missing axes stay open.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
export function Plot({
  labels,
  values,
  max = 100,
  line = false,
  choose,
}: {
  labels: string[];
  values: (number | null)[];
  max?: number;
  line?: boolean;
  choose: (i: number) => void;
}) {
  return (
    <Suspense>
      <Chart
        radar={false}
        line={line}
        max={max}
        labels={labels}
        series={[{ name: "Observed", values }]}
        select={choose}
      />
    </Suspense>
  );
}
