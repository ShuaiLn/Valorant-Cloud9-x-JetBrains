import { EvidenceLink } from "./EvidenceLink";
import { Picker } from "../design-system/Picker";
import { useEffect, useState } from "react";
import { Replay } from "../replay/Round";
import type { Workspace } from "../services/device";
import { localMap } from "../../heat-plane";
import { Profiles } from "../workspace/Profiles";
import { Tracks } from "../spatial/Tracks";
import { Observations } from "../replay/Observations";
import { get } from "../../api";
import { preparedRead } from "../services/preparation";
import { Table } from "../design-system/Data";
import { Feedback } from "../design-system/Data";
import type { Scope } from "../selection/state";

type Cell = {
  name: string;
  unit: string;
  valid: number | null;
  observed: number | null;
  expected: number | null;
  missing: number | null;
  invalid: number | null;
  completeness: number | null;
  reason: string | null;
};
type Detail = {
  mapId: string;
  name: string;
  patch?: string;
  rounds: number[];
  players: { id: string; name: string }[];
  abilities: string[];
  cells: Cell[];
  precision: string;
  order: string;
  rate: number | null;
  bins?: {
    eligible: number;
    exact: number;
    bounded: number;
    excludedRounds: number;
    unknown: number;
    dead: number;
    gaps: number[][];
    moreGaps: boolean;
  };
  intervals: {
    median: number | null;
    p95: number | null;
    max: number | null;
  } | null;
  conflicts: number;
  errors?: { cuts: number };
  unique?: number;
  duplicates?: number;
};
type Report = {
  scopeId: string;
  matchId: string;
  maps: Detail[];
  state: string;
  sourceVersions: string[];
  requested: number;
  eligible: number;
  sampleSize: number;
  reason?: string;
  limitations: string;
  evidenceIds: string[];
};
type Links = {
  id: string;
  scopeId: string;
  parents: { date: string; target: string; version: string }[];
  limitations: string;
};
const show = (v: number | null) =>
  v == null ? "Unknown" : v.toLocaleString("en-US");

import type { Link } from "../replay/identity";
import type { Page } from "../replay/model";
type Active = {
  scope: Scope;
  initial?: Link;
  apply: (link: Link) => void;
  restore: () => void;
  team: string;
  module: string;
  entry: import("../selection/state").Entry;
  mapId?: string;
  round?: number;
  choose: (map: string, n?: number) => void;
};
export function Quality({
  teams,
  active,
  workspace,
  scope,
  completed,
  topic,
}: {
  teams?: { id: string; name: string }[];
  active?: Active;
  workspace?: Workspace;
  topic?: string;
  scope: Scope;
  completed?: number;
}) {
  const [team, setTeam] = useState(scope.request.teams[0]),
    [module, setModule] = useState(scope.request.modules[0]),
    [index, setIndex] = useState(0);
  if (active)
    return (
      <section aria-label="Telemetry quality">
        <Inspect
          scope={scope}
          workspace={workspace}
          active={active}
          scopeId={scope.id}
          filters={{
            team: active.team,
            module: active.module,
            matchId: active.entry.id,
          }}
          completed={completed}
          topic={topic}
        />
        <small>
          {active.entry.source} · {active.entry.names.join(" vs ")} ·{" "}
          {active.entry.date}
        </small>
      </section>
    );
  const group = scope.teams[team].modules[module];
  const entry = group.selected[index];
  return (
    <section className="ec-section" aria-labelledby="telemetry-title">
      <h2 id="telemetry-title">
        Telemetry quality · {entry?.source ?? "Server sample"}
      </h2>
      <p className="caption">
        Inspect one frozen sample at a time. Missing fields restrict only the
        analyses that need them.
      </p>
      <div className="fields">
        <label>
          Team sample
          <Picker
            value={team}
            choose={(picked, position) => {
              setIndex(0);
              setTeam(picked);
            }}
          >
            {scope.request.teams.map((t) => (
              <option key={t} value={t}>
                {teams?.find((row) => row.id === t)?.name ??
                  "Team " + (scope.request.teams.indexOf(t) + 1)}
              </option>
            ))}
          </Picker>
        </label>
        <label>
          Analysis sample
          <Picker
            value={module}
            choose={(picked, position) => {
              setIndex(0);
              setModule(picked);
            }}
          >
            {scope.request.modules.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </Picker>
        </label>
        {entry && (
          <label>
            Historical series
            <Picker
              value={index}
              choose={(picked, position) => setIndex(Number(picked))}
            >
              {group.selected.map((m, i) => (
                <option key={m.id} value={i}>
                  {m.date} · {m.names.join(" vs ")}
                </option>
              ))}
            </Picker>
          </label>
        )}
      </div>
      {entry ? (
        <Inspect
          scope={scope}
          workspace={workspace}
          key={[scope.id, team, module, entry.id].join("/")}
          scopeId={scope.id}
          filters={{ team, module, matchId: entry.id }}
          completed={completed}
          topic={topic}
        />
      ) : (
        <Feedback>No eligible series in this sample.</Feedback>
      )}
    </section>
  );
}

function Inspect({
  scope,
  active,
  workspace,
  scopeId,
  filters,
  completed,
  topic,
}: {
  active?: Active;
  workspace?: Workspace;
  topic?: string;
  scopeId: string;
  scope: Scope;
  filters: Record<string, string>;
  completed?: number;
}) {
  const [base, setBase] = useState<Report>(),
    [loaded, setReport] = useState<{ key: string; report: Report }>(),
    [detail, choose] = useState<Record<string, string>>({}),
    [links, setLinks] = useState<Links>(),
    [error, fail] = useState(false),
    [tick, reload] = useState(0),
    [inspect, open] = useState(false);
  const replay =
    topic === "Match Replay" ||
    topic === "Major Events" ||
    topic === "Kill Moments" ||
    topic === "Death Analysis";
  const params = Object.entries({ ...filters, ...detail })
    .filter(([, v]) => v)
    .map(([k, v]) => k + "=" + encodeURIComponent(v))
    .join("&");
  const endpoint = "/analysis/" + scopeId + "/quality?" + params;
  const generation = JSON.stringify([endpoint, tick, completed]);
  const report = loaded?.key === generation ? loaded.report : undefined;
  useEffect(() => {
    const ac = new AbortController();
    setReport(undefined);
    setLinks(undefined);
    open(false);
    fail(false);
    (active
      ? preparedRead<Report>(active.scope, endpoint, ac.signal)
      : get<Report>(endpoint, ac.signal)
    )
      .then((r) => {
        if (
          ac.signal.aborted ||
          r.scopeId !== scopeId ||
          r.matchId !== filters.matchId
        )
          return;
        setReport({ key: generation, report: r });
        if (!detail.mapId) setBase(r);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [endpoint, tick, completed]);
  useEffect(() => {
    if (!inspect || !report) return;
    const ac = new AbortController();
    get<Links>(
      "/evidence/" +
        report.evidenceIds[0] +
        "/links?scopeId=" +
        scopeId +
        "&" +
        params,
      ac.signal,
    )
      .then((r) => {
        if (r.scopeId !== scopeId || r.id !== report.evidenceIds[0])
          throw Error("409");
        if (!ac.signal.aborted) setLinks(r);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [report, inspect, params, scopeId]);
  const choices = base?.maps.find((m) => m.mapId === detail.mapId);
  const map = active?.mapId
    ? report?.maps.find((m) => m.mapId === active.mapId)
    : report?.maps[0];
  const spatial =
    map && report
      ? localMap(workspace, filters.matchId, map, report.sourceVersions)
      : undefined;
  if (active && report && !error) {
    if (!map)
      return <p>{report.reason || "No recorded map in this selection."}</p>;
    if (active.round != null && !map.rounds.includes(active.round))
      return (
        <p role="alert">The selected round is unavailable for this map.</p>
      );
    const round = active.round ?? map.rounds[0];
    const visit =
      workspace &&
      ((link: Link) => {
        const check = async (signal: AbortSignal) => {
          const params = new URLSearchParams({
            scopeId,
            team: active.team,
            module: active.module,
            mapId: link.mapId,
            roundId: String(link.round),
            limit: "1",
            start: String(link.index ?? 0),
          });
          const p = await get<Page>(
            "/matches/" +
              encodeURIComponent(link.sid) +
              "/replay/windows?" +
              params,
            signal,
          );
          if (
            p.scopeId !== scopeId ||
            p.matchId !== link.sid ||
            p.mapId !== link.mapId ||
            p.roundId !== link.round ||
            p.start !== (link.index ?? 0) ||
            !p.events.length ||
            (link.eventId && p.events[0].eventId !== link.eventId)
          )
            throw Error("409");
          return link;
        };
        workspace.evidence.visitServer(link, {
          check,
          map: "Historical round",
          apply: active.apply,
          restore: active.restore,
        });
      });
    return (
      <>
        {round != null ? (
          <Replay
            read={(path, signal) => preparedRead(active.scope, path, signal)}
            initial={active.initial}
            visit={visit}
            game={spatial}
            filters={filters}
            scopeId={scopeId}
            mapId={map.mapId}
            round={round}
            rounds={map.rounds}
            choose={(n) => active.choose(map.mapId, n)}
          />
        ) : (
          <p>{report.reason || "No recorded rounds."}</p>
        )}
        <details>
          <summary>
            Coverage · {map.name} · {report.state}
          </summary>
          {!active.entry.maps?.length && (
            <Picker
              aria-label="Map instance"
              value={map.mapId}
              choose={(picked, position) => active.choose(picked)}
            >
              {report.maps.map((m) => (
                <option key={m.mapId} value={m.mapId}>
                  {m.name}
                </option>
              ))}
            </Picker>
          )}
          <p>
            {report.reason} {report.limitations}
          </p>
          <a href="#analysis/limits">Inspect field evidence</a>
          <button onClick={() => reload((x) => x + 1)}>Refresh coverage</button>
        </details>
      </>
    );
  }
  return (
    <>
      <div className="record">
        <button onClick={() => reload((x) => x + 1)}>Refresh coverage</button>
        {report && (
          <span role="status">
            {report.state} · {report.sourceVersions[0]} · {report.sampleSize}/
            {report.requested} selected · {report.eligible} eligible
          </span>
        )}
      </div>
      {base && base.maps.length > 0 && (
        <div className="fields">
          <label>
            Map instance
            <Picker
              value={detail.mapId || base.maps[0].mapId}
              choose={(picked, position) => choose({ mapId: picked })}
            >
              {base.maps.map((m, i) => (
                <option value={m.mapId} key={m.mapId}>
                  {i + 1} · {m.name}
                </option>
              ))}
            </Picker>
          </label>
          {(["roundId", "playerId", "abilityId"] as const).map((k) => {
            if (replay && k !== "roundId") return null;
            const m = choices || base.maps[0];
            const rows =
              k === "roundId"
                ? m.rounds.map((n) => [String(n), String(n)])
                : k === "playerId"
                  ? m.players.map((p) => [p.id, p.name])
                  : m.abilities.map((a) => [a, a]);
            return rows.length > 0 ? (
              <label key={k}>
                {k === "roundId"
                  ? "Round"
                  : k === "playerId"
                    ? "Player rows"
                    : "Cast ability"}
                <Picker
                  value={detail[k] || ""}
                  choose={(picked, position) =>
                    choose({ ...detail, mapId: m.mapId, [k]: picked })
                  }
                >
                  <option value="">{replay ? "First recorded" : "All"}</option>
                  {rows.map(([v, n]) => (
                    <option key={v} value={v}>
                      {n}
                    </option>
                  ))}
                </Picker>
              </label>
            ) : null;
          })}
        </div>
      )}
      {error ? (
        <Feedback error>
          Coverage could not be verified. Reset filters or refresh the sample.{" "}
          <button
            onClick={() => {
              choose({});
              reload((x) => x + 1);
            }}
          >
            Reset filters
          </button>
        </Feedback>
      ) : !report ? (
        <Feedback>Checking field evidence…</Feedback>
      ) : (
        <>
          {report.reason && <Feedback>{report.reason}</Feedback>}
          {map && (
            <>
              <h3>
                {map.name} · {map.precision}
              </h3>
              <small>Derived historical statistic · {map.order}</small>
              <p>
                {report.limitations} Conflicts recorded · {map.conflicts}.
                Player and ability filters narrow player rows and casts. Combat
                and objective totals cover the selected rounds.
              </p>
              {replay && map.rounds.length > 0 && (
                <Replay
                  game={spatial}
                  key={
                    "replay" + [endpoint, map.mapId, tick, completed].join("/")
                  }
                  filters={filters}
                  scopeId={scopeId}
                  mapId={map.mapId}
                  round={Number(detail.roundId || map.rounds[0])}
                  rounds={(choices || base?.maps[0] || map).rounds}
                  choose={(n) =>
                    choose({ mapId: map.mapId, roundId: String(n) })
                  }
                />
              )}
              {(topic === "Utility Analysis" ||
                topic === "Operator Profiler") && (
                <Profiles
                  spatial={spatial}
                  key={[endpoint, map.mapId, tick, completed].join("/")}
                  scope={scopeId}
                  match={filters.matchId}
                  map={map.mapId}
                  kind={topic === "Utility Analysis" ? "utility" : "operator"}
                  filters={Object.fromEntries(
                    Object.entries({ ...filters, ...detail }).filter(
                      ([k, v]) =>
                        v &&
                        (k !== "abilityId" || topic === "Utility Analysis"),
                    ),
                  )}
                />
              )}
              <Tracks
                spatial={spatial}
                key={
                  "tracks" + [endpoint, map.mapId, tick, completed].join("/")
                }
                players={map.players}
                scopeId={scopeId}
                filters={filters}
                mapId={map.mapId}
                roundId={detail.roundId}
              />
              <Observations
                key={[endpoint, map.mapId, tick, completed].join("/")}
                scopeId={scopeId}
                filters={filters}
                mapId={map.mapId}
                roundId={detail.roundId}
              />
              {map.intervals && (
                <p>
                  Position intervals in ms · median {show(map.intervals.median)}{" "}
                  · p95 {show(map.intervals.p95)} · longest{" "}
                  {show(map.intervals.max)}. Discontinuities ·{" "}
                  {map.errors?.cuts}. Duplicate ticks · {map.duplicates}.{" "}
                  Distinct player ticks · {map.unique}. Event-bound rate ·{" "}
                  {map.rate?.toFixed(3) ?? "Unknown"} per second.
                </p>
              )}
              {map.bins && (
                <details>
                  <summary>
                    Living player coverage ·{" "}
                    {map.bins.eligible.toLocaleString("en-US")} eligible
                    one-second samples
                  </summary>
                  <p>
                    Exact · {map.bins.exact}. Within the preceding 250 ms ·{" "}
                    {map.bins.bounded}. Excluded rounds ·{" "}
                    {map.bins.excludedRounds}. Eliminated · {map.bins.dead}.
                    Unknown life · {map.bins.unknown}.
                  </p>
                  <p>
                    Positions use source coordinates. Floor and calibration
                    error remain unknown. Select a round and player to inspect
                    gaps over three seconds.
                  </p>
                  {detail.roundId &&
                    detail.playerId &&
                    map.bins.gaps.length > 0 && (
                      <ul>
                        {map.bins.gaps.map(([start, end], i) => (
                          <li key={i}>
                            {new Date(start).toISOString()} to{" "}
                            {new Date(end).toISOString()} · {end - start} ms
                          </li>
                        ))}
                      </ul>
                    )}
                  {map.bins.moreGaps && (
                    <p>Only the first 100 gaps are shown.</p>
                  )}
                </details>
              )}
              <Table
                label="Observation quality"
                columns={[
                  "Field",
                  "Unit",
                  "Observed",
                  "Valid",
                  "Inspected",
                  "Missing",
                  "Invalid",
                  "Completeness",
                  "Limit",
                ]}
              >
                {map.cells.map((c) => (
                  <tr key={c.name}>
                    <th scope="row">{c.name}</th>
                    <td>{c.unit}</td>
                    <td>{show(c.observed)}</td>
                    <td>{show(c.valid)}</td>
                    <td>{show(c.expected)}</td>
                    <td>{show(c.missing)}</td>
                    <td>{show(c.invalid)}</td>
                    <td>
                      {c.completeness == null
                        ? "Unknown"
                        : (100 * c.completeness).toFixed(1) + "%"}
                    </td>
                    <td>{c.reason || "—"}</td>
                  </tr>
                ))}
              </Table>
              <button aria-expanded={inspect} onClick={() => open((s) => !s)}>
                Inspect field evidence
              </button>
              {inspect &&
                links &&
                links.parents.map((p) => {
                  const entry = scope.teams[filters.team]?.modules[
                    filters.module
                  ]?.selected.find((row) => row.id === filters.matchId);
                  return (
                    entry && (
                      <EvidenceLink
                        key={p.target}
                        scope={scope}
                        refData={{
                          ...entry,
                          date: p.date,
                          version: p.version,
                          evidence: p.target,
                        }}
                        target={{
                          kind: "coverage",
                          owner: { team: filters.team, module: filters.module },
                          limitations: links.limitations,
                        }}
                      >
                        Source record · {p.date}
                      </EvidenceLink>
                    )
                  );
                })}
            </>
          )}
        </>
      )}
    </>
  );
}
