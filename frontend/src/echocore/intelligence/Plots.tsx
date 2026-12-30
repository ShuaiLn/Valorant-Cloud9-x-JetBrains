import { lazy, Suspense, useState } from "react";
import type { Analysis } from "./model";
import { Radar } from "./Radar";
const Chart = lazy(() => import("../design-system/Chart"));
export const percent = (x: { w: number; n: number }) =>
  x.n
    ? ((100 * x.w) / x.n).toFixed(1) + "% · " + x.w + "/" + x.n
    : "Unavailable";
export { segments } from "./Radar";
export function Performance({
  a,
  compact = false,
  open,
}: {
  a: Analysis;
  compact?: boolean;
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
        "Survival",
        "Rounds with an assist",
        "Rounds with a recorded cast",
        "Clutches won",
      ]
    : [
        "Rounds won",
        "Opening kills secured",
        "Recorded advantage",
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
      <Radar
        key={point ?? "current"}
        axes={sample}
        prior={prior}
        choose={set}
        historical={!!historical}
        series={sample.map((_, i) =>
          historical
            ? 0
            : new Set(
                a.trend
                  .filter((t) => !t.isCurrent && t.axes[i]?.n)
                  .map((t) => t.sid),
              ).size,
        )}
      />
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
