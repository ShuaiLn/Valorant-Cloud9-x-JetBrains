import { Picker } from "../design-system/Picker";
import { useEffect, useState } from "react";
import { get } from "../../api";
import { Feedback } from "../design-system/Data";
type Point = [number, number];
type Shape = {
  eventId: string;
  shape: string;
  anchor: Point;
  vertices?: Point[];
  radius?: number;
  sweep?: number;
  direction?: Point;
  endPoint?: Point;
  evidence: string;
  tickNs: string;
  endNs: string;
  basis: string;
  floor: string;
};
type State = { stage: string; eventId: string; time: string };
type Effect = {
  stages: State[];
  missingStages: string[];
  delayMs: number | null;
  durationMs: number | null;
  shapes: Shape[];
  links: {
    class: string;
    kind: string;
    target: string;
    eventId: string;
    status?: unknown;
    distance?: unknown;
    tickNs: string;
    sourceId?: string;
    validation?: string;
    uncertainty?: string;
  }[];
  readings: {
    eventId: string;
    time: string;
    values: Record<string, unknown>;
  }[];
  participants: { player: string; statusCount: number | null }[];
  actual: number;
  unlinked: number;
};
type Result = {
  data: Effect | null;
  reason: string;
  instanceId?: string;
  scopeId: string;
  matchId: string;
};
function Geometry({ slices }: { slices: Shape[] }) {
  const [visible, toggle] = useState(true),
    [index, seek] = useState(0);
  const item = slices[index];
  if (!item)
    return (
      <p>Spatial footprint unavailable. Direction and extent remain unknown.</p>
    );
  const [x, y] = item.anchor;
  const r = item.radius ?? 0;
  const theta = Math.atan2(item.direction?.[1] ?? 0, item.direction?.[0] ?? 0);
  const half = ((item.sweep ?? 0) * Math.PI) / 360;
  const arc = (angle: number) =>
    [x + r * Math.cos(angle), y + r * Math.sin(angle)].join(" ");
  return (
    <section aria-label="Effect slice">
      <button aria-pressed={visible} onClick={() => toggle(!visible)}>
        Effect boundary
      </button>
      <label>
        Effect time
        <Picker
          value={index}
          choose={(picked, position) => seek(Number(picked))}
        >
          {slices.map((s, i) => (
            <option key={s.eventId} value={i}>
              {s.tickNs}–{s.endNs} ns
            </option>
          ))}
        </Picker>
      </label>
      <p>
        {item.evidence} · {item.shape} · {item.basis} · {item.floor} · anchor{" "}
        {item.anchor.join(", ")} · {item.eventId}
      </p>
      <details>
        <summary>Boundary coordinates and assumptions</summary>
        <p>
          {Object.entries(item)
            .map(([field, value]) => field + " " + JSON.stringify(value))
            .join(" · ")}
        </p>
      </details>
      {visible && item.basis === "normalized-atlas" && (
        <svg
          viewBox="0 0 1 1"
          role="img"
          aria-label={item.evidence + " " + item.shape}
          style={{ maxWidth: 450, width: "100%" }}
        >
          <g
            stroke="var(--series-one)"
            strokeWidth=".006"
            strokeDasharray={
              item.evidence === "Observed boundary"
                ? "none"
                : item.evidence === "Verified mechanics"
                  ? ".025 .015"
                  : ".006 .018"
            }
            fill="none"
          >
            {item.shape === "Point" && <circle cx={x} cy={y} r=".012" />}
            {(item.shape === "Circle" || item.sweep === 360) && (
              <circle cx={x} cy={y} r={r} />
            )}
            {item.shape === "Sector" && item.sweep !== 360 && (
              <path
                d={
                  "M " +
                  x +
                  " " +
                  y +
                  " L " +
                  arc(theta - half) +
                  " A " +
                  r +
                  " " +
                  r +
                  " 0 " +
                  (half > Math.PI / 2 ? 1 : 0) +
                  " 1 " +
                  arc(theta + half) +
                  " Z"
                }
              />
            )}
            {item.shape === "Segment" && item.endPoint && (
              <line x1={x} y1={y} x2={item.endPoint[0]} y2={item.endPoint[1]} />
            )}
            {item.vertices && (
              <polygon
                points={item.vertices.map((p) => p.join(",")).join(" ")}
              />
            )}
          </g>
        </svg>
      )}
    </section>
  );
}
export function Lifecycle({
  id,
  query,
}: {
  id: string;
  query: URLSearchParams;
}) {
  const [layer, pick] = useState(""),
    [result, save] = useState<Result>(),
    [error, fail] = useState(false);
  const params = new URLSearchParams(query);
  params.delete("cursor");
  const path = layer
    ? "/abilities/" +
      id +
      "/" +
      layer +
      "?" +
      params.toString().replaceAll("+", "%20")
    : "";
  useEffect(() => {
    save(undefined);
    fail(false);
    if (!path) return;
    const ac = new AbortController();
    get<Result>(path, ac.signal)
      .then((r) => {
        if (ac.signal.aborted) return;
        if (
          r.scopeId !== params.get("scopeId") ||
          r.matchId !== params.get("matchId") ||
          (r.instanceId && r.instanceId !== id)
        )
          throw Error("Changed evidence");
        save(r);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [path]);
  const data = result?.data;
  return (
    <section aria-label="Utility stages">
      <div className="record">
        {["lifecycle", "interactions"].map((k) => (
          <button
            key={k}
            aria-pressed={layer === k}
            onClick={() => {
              save(undefined);
              pick(layer === k ? "" : k);
            }}
          >
            {k === "lifecycle" ? "Ability lifecycle" : "Interaction evidence"}
          </button>
        ))}
      </div>
      {layer &&
        (error ? (
          <Feedback error>Unable to verify the selected ability.</Feedback>
        ) : !result ? (
          <p role="status">Reading linked evidence…</p>
        ) : (
          <>
            <p role="status">{result.reason}</p>
            {data && (
              <>
                {layer === "lifecycle" && (
                  <>
                    <ol>
                      {data.stages.map((s) => (
                        <li key={s.eventId}>
                          {s.stage} · {s.time} · {s.eventId}
                        </li>
                      ))}
                    </ol>
                    <p>Unknown stages · {data.missingStages.join(", ")}</p>
                    <p>
                      Delay {data.delayMs ?? "unknown"} ms · Active duration{" "}
                      {data.durationMs ?? "unknown"} ms
                    </p>
                    <Geometry slices={data.shapes} />
                    <details>
                      <summary>Readiness and charge observations</summary>
                      {data.readings.map((s) => (
                        <p key={s.eventId}>
                          {s.time} ·{" "}
                          {Object.entries(s.values)
                            .map(([k, v]) => k + " " + String(v ?? "unknown"))
                            .join(" · ")}
                        </p>
                      ))}
                    </details>
                  </>
                )}
                <p>
                  Directly linked interactions · {data.actual}. Unlinked status
                  entries at this event · {data.unlinked}.
                </p>
                {data.links.map((edge) => (
                  <p key={[edge.eventId, edge.kind, edge.target].join(":")}>
                    {" "}
                    {edge.tickNs} ns · {edge.sourceId ?? "Unlinked"} ·
                    {edge.class} · {edge.kind} · {edge.target} · {edge.eventId}{" "}
                    {edge.status ? JSON.stringify(edge.status) : ""}{" "}
                    {edge.validation} {edge.uncertainty}{" "}
                    {edge.distance
                      ? JSON.stringify(edge.distance)
                      : "Distance unknown"}
                  </p>
                ))}
                <details>
                  <summary>Participant status evidence</summary>
                  {data.participants.map((p, i) => (
                    <p key={i}>
                      {p.player} · {p.statusCount ?? "Unknown"} recorded
                      statuses
                    </p>
                  ))}
                </details>
              </>
            )}
          </>
        ))}
    </section>
  );
}
