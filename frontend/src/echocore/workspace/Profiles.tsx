import { Picker } from "../design-system/Picker";
import { useState, useEffect } from "react";
import { Lifecycle } from "../workspace/Lifecycle";
import { get } from "../../api";
import { Feedback } from "../design-system/Data";
import { Table } from "../design-system/Data";
import { SourceGrid } from "../spatial/Atlas";
import type { SpatialMap } from "../../heat-plane";
import { resolutions } from "../../device-tactics";

type Group = {
  player: string;
  ability: string;
  agent: string;
  rounds: number[];
  casts: number;
  kitRounds: number;
  castsPerKitRound: number | null;
  medianMs: number | null;
  q1Ms: number | null;
  q3Ms: number | null;
  roundShare: number | null;
  observedWins: number;
  knownResults: number;
  useEvents: number;
  phases: Record<string, number>;
  usageOutcomes: {
    known: number;
    wins: number;
    damage: number | null;
    eliminations: number;
  };
  firstAcquisition: string | null;
  actions: Record<string, number>;
  wins: number;
  sides: Record<string, number>;
};
type Event = {
  instanceId?: string;
  time: string;
  tickNs: string;
  actor: string;
  agent: string;
  player: string;
  team: string;
  side: string;
  phase: string;
  kind: string;
  roundId: number;
  eventId: string;
  item: string;
  ability: string;
  link: string;
  prior: number[] | null;
  priorOffsetMs: number | null;
  position: number[] | null;
  credits: number | null;
  elapsedMs: number | null;
  chargeObservation: number | null;
  active: boolean | null;
  coincident: string[];
  use?: string;
  damage?: number;
  instance?: string;
  won: boolean | null;
};
type Grid = {
  label: string;
  unit: number;
  sample: number;
  missing: number;
  cells: {
    x: number;
    y: number;
    n: number;
    share: number;
    rounds: number[];
    example: string;
  }[];
};
function Heatmap({ grid, spatial }: { grid: Grid; spatial?: SpatialMap }) {
  const [cell, select] = useState(0);
  const [open, show] = useState(false);
  const current = grid.cells[cell] ?? grid.cells[0];
  return (
    <details onToggle={(e) => show(e.currentTarget.open)}>
      <summary>
        {grid.label} · {grid.sample} observations · {grid.missing} unknown
      </summary>
      {current ? (
        <>
          {open && (
            <SourceGrid
              map={spatial}
              size={grid.unit}
              cells={grid.cells.map((c) => ({
                x: c.x,
                y: c.y,
                fraction: c.share,
              }))}
            />
          )}
          <p>
            Source coordinate cells · {grid.unit} units. Color shows share of
            observations, from under 1% to at least 25%. Select a cell to see
            its rounds.
          </p>
          <div className="profile-grid">
            {grid.cells.map((r, i) => (
              <button
                key={r.x + "-" + r.y}
                aria-pressed={r === current}
                onClick={() => select(i)}
                aria-label={
                  grid.label +
                  " at " +
                  r.x +
                  ", " +
                  r.y +
                  " · " +
                  r.n +
                  " samples"
                }
              >
                <span
                  className="density-chip"
                  style={{
                    opacity: [0.16, 0.32, 0.5, 0.72, 0.95][
                      [0.01, 0.05, 0.1, 0.25].filter((b) => r.share >= b).length
                    ],
                  }}
                />
                {r.x}, {r.y} · {r.n}
              </button>
            ))}
          </div>
          <p aria-live="polite">
            {grid.label} · X {current.x} Y {current.y} · {current.n}/
            {grid.sample} · {number(current.share * 100)}% · Rounds{" "}
            {current.rounds.join(", ")} · Source event {current.example}
          </p>
        </>
      ) : (
        <p>No supported coordinates at this stage.</p>
      )}
    </details>
  );
}
type Result = {
  scopeId: string;
  matchId: string;
  mapId: string;
  reason: string;
  count: number | null;
  records: Event[];
  nextCursor: string | null;
  summary: null | {
    groups: Group[];
    grids: Grid[];
    participants: Group[];
    matched: number;
    casts: number;
    priorFrames: number;
    placements: number;
    actions: Record<string, number>;
    teams: {
      team: string;
      eligible: number;
      covered: number;
      uncovered: number;
    }[];
    unclassifiedMapActions: number;
  };
};
function number(v: number | null) {
  return v == null
    ? "Unknown"
    : v.toLocaleString("en-US", { maximumFractionDigits: 3 });
}
function position(x: number[] | null) {
  return x ? x.join(", ") + " · one sample" : "Unknown";
}
export function Profiles({
  spatial,
  kind,
  scope,
  match,
  map,
  filters,
}: {
  spatial?: SpatialMap;
  kind: string;
  scope: string;
  match: string;
  map: string;
  filters: Record<string, string>;
}) {
  const [result, set] = useState<Result>(),
    [cursor, seek] = useState(""),
    [error, fail] = useState(false),
    [focus, choose] = useState("");
  const casts = kind === "utility";
  const [unit, resize] = useState("200");
  const q = new URLSearchParams({
    ...filters,
    scopeId: scope,
    matchId: match,
    mapId: map,
    limit: "30",
  });
  if (cursor) q.set("cursor", cursor);
  const path =
    "/analysis/" +
    scope +
    "/" +
    kind +
    "?" +
    q.toString().replaceAll("+", "%20") +
    "&cell=" +
    unit;
  useEffect(() => {
    const ac = new AbortController();
    fail(false);
    set(undefined);
    choose("");
    get<Result>(path, ac.signal)
      .then((r) => {
        if (
          !ac.signal.aborted &&
          r.scopeId === scope &&
          r.matchId === match &&
          r.mapId === map
        )
          set(r);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [path]);
  const summary = result?.summary;
  return (
    <section
      className="profile-results"
      aria-label={casts ? "Cast history" : "Equipment history"}
    >
      <h3>{casts ? "Ability usage and placement" : "Operator history"}</h3>
      {error ? (
        <Feedback error>
          Evidence unavailable. Refresh the selected coverage.
        </Feedback>
      ) : !result ? (
        <p role="status">Checking eligible records…</p>
      ) : (
        <>
          <p role="status">{result.reason}</p>
          {casts && !summary && <Lifecycle id="coverage" query={q} />}
          {summary && (
            <>
              {casts ? (
                <>
                  <div className="profile-stats">
                    {[
                      ["Casts", summary.casts],
                      ["Supplement links", summary.matched],
                      ["Prior frames", summary.priorFrames],
                      ["Verified landings", summary.placements],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <small>{k}</small>
                        <strong>{v}</strong>
                      </div>
                    ))}
                  </div>
                  <p>
                    Kit rounds require a full ability observation. Cast
                    frequency uses only those rounds. A matching point from a
                    prior frame does not establish a final placement.
                  </p>
                  <Table
                    label="Ability comparison"
                    columns={[
                      "Player / agent",
                      "Ability",
                      "Casts",
                      "Observed rounds",
                      "Kit rounds",
                      "Casts per kit round",
                      "Median ms",
                      "Q1 / Q3 ms",
                      "Casts in wins / known",
                    ]}
                  >
                    {summary.groups.map((r, i) => (
                      <tr key={i}>
                        <th>
                          {r.player} · {r.agent}
                        </th>
                        <td>{r.ability}</td>
                        <td>{r.casts}</td>
                        <td>{r.rounds.join(", ")}</td>
                        <td>{r.kitRounds}</td>
                        <td>{number(r.castsPerKitRound)}</td>
                        <td>{number(r.medianMs)}</td>
                        <td>
                          {number(r.q1Ms)} / {number(r.q3Ms)}
                        </td>
                        <td>
                          {r.observedWins} / {r.knownResults}
                        </td>
                      </tr>
                    ))}
                  </Table>
                </>
              ) : (
                <>
                  <div className="profile-stats">
                    {["Possession", "Selection", "Use", "Transfer"].map((k) => (
                      <div key={k}>
                        <small>{k} records</small>
                        <strong>{summary.actions[k] ?? 0}</strong>
                      </div>
                    ))}
                  </div>
                  <p>
                    Team totals count each inventory-covered round once.
                    Unclassified map actions · {summary.unclassifiedMapActions}.
                    Unverified switch semantics, duration, acquisition and
                    retention stay unknown.
                  </p>
                  {summary.teams.map((t) => (
                    <p key={t.team}>
                      Team {t.team} · {t.eligible}/{t.covered} rounds with
                      possession · {t.uncovered} outside full coverage
                    </p>
                  ))}
                  <Table
                    label="Historical carrier comparison"
                    columns={[
                      "Player / agent",
                      "Possession rounds",
                      "Observed actions",
                      "Recorded use",
                      "Possession wins / known",
                    ]}
                  >
                    {summary.participants.map((r, i) => (
                      <tr key={i}>
                        <th>
                          {r.player} · {r.agent}
                        </th>
                        <td>{r.rounds.join(", ") || "Unknown"}</td>
                        <td>
                          {Object.entries(r.actions)
                            .map(([k, n]) => k + " " + n)
                            .join(" · ")}
                        </td>
                        <td>{r.useEvents}</td>
                        <td>
                          {r.wins} / {r.knownResults}
                        </td>
                      </tr>
                    ))}
                  </Table>
                </>
              )}
              <h4>
                {casts ? "Cast evidence" : "Possession timeline"} ·{" "}
                {result.count} records
              </h4>
              <p>
                Each point is a separate event. All timestamps retain the feed
                precision.
              </p>
              <div className="record">
                <button onClick={() => seek("")} disabled={!cursor}>
                  First records
                </button>
                <button
                  disabled={!result.nextCursor}
                  onClick={() => seek(result.nextCursor!)}
                >
                  Next records
                </button>
              </div>
              <h4>
                Observation density ·{" "}
                {casts ? "selected abilities" : "equipment states"}
              </h4>
              <label>
                Grid resolution
                <Picker
                  value={unit}
                  choose={(picked, position) => {
                    seek("");
                    resize(picked);
                  }}
                >
                  {resolutions.map((n) => (
                    <option value={n} key={n}>
                      {n} units
                    </option>
                  ))}
                </Picker>
              </label>
              {summary.grids.map((grid) => (
                <Heatmap key={grid.label} grid={grid} spatial={spatial} />
              ))}
              {!casts && (
                <details>
                  <summary>Usage and economic context</summary>
                  {summary.participants.map((r, i) => (
                    <p key={i}>
                      {r.player} · {r.agent} · Observed side counts{" "}
                      {Object.entries(r.sides)
                        .map(([k, v]) => k + " " + v)
                        .join(", ")}{" "}
                      · Phase counts{" "}
                      {Object.entries(r.phases)
                        .map(([k, v]) => k + " " + v)
                        .join(", ")}{" "}
                      · Observed use wins {r.usageOutcomes.wins}/
                      {r.usageOutcomes.known} · Attributed damage{" "}
                      {number(r.usageOutcomes.damage)} · Eliminations{" "}
                      {r.usageOutcomes.eliminations} · First observed
                      acquisition {r.firstAcquisition ?? "Unknown"}
                    </p>
                  ))}
                </details>
              )}
              <ol className="profile-timeline">
                {result.records.map((r, i) => {
                  const key = r.eventId + "-" + i;
                  return (
                    <li key={key}>
                      <button
                        aria-expanded={focus === key}
                        onClick={() => choose(focus === key ? "" : key)}
                      >
                        <span>
                          R{r.roundId} · {r.player ?? "Unknown"} ·{" "}
                          {r.agent ?? "Unknown"}
                        </span>
                        <strong>{casts ? r.ability : r.kind}</strong>
                        <time>{r.time}</time>
                      </button>
                      {focus === key && (
                        <section aria-label="Selected evidence">
                          {casts && r.instanceId && (
                            <Lifecycle id={r.instanceId} query={q} />
                          )}
                          <p>
                            {r.phase} · {r.side || "Unknown side"} ·{" "}
                            {number(r.elapsedMs)} ms from active start ·{" "}
                            {r.won == null
                              ? "Unknown result"
                              : r.won
                                ? "Won"
                                : "Lost"}
                          </p>
                          <p>Event state XY · {position(r.position)}</p>
                          {casts ? (
                            <>
                              <p>
                                Supplement · {r.link} · prior frame XY{" "}
                                {position(r.prior)} · offset{" "}
                                {number(r.priorOffsetMs)} ms
                              </p>
                              <p>
                                Cast origin unknown · Landing unknown · Charge
                                reading {number(r.chargeObservation)}
                              </p>
                              <p>
                                Other teammate casts within two seconds ·{" "}
                                {r.coincident.length}. Intent unknown.
                              </p>
                            </>
                          ) : (
                            <>
                              <p>
                                Historical inventory key ·{" "}
                                {r.instance ?? "Unknown"} · Credits{" "}
                                {number(r.credits)} · Selection{" "}
                                {r.active ? "Observed" : "Unknown"}
                              </p>
                              <p>
                                Use event · {r.use ?? "Unknown"} · Damage{" "}
                                {number(r.damage ?? null)}
                              </p>
                            </>
                          )}
                          <small>Source event · {r.eventId}</small>
                        </section>
                      )}
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </>
      )}
    </section>
  );
}
