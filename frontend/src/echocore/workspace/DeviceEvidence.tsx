import { Picker } from "../design-system/Picker";
import { type Workspace } from "../services/device";
export { validGrant, useDevice, type Workspace } from "../services/device";
import { sourceId, norm } from "../../device-scope";
import { resultRow } from "../selection/model";
import { Heatmap } from "../spatial/Atlas";
import type { Link } from "../replay/identity";
import { Replay } from "../replay/Round";
import { Feedback } from "../design-system/Data";
import { Table } from "../design-system/Data";
import { Economy } from "../workspace/Economy";
import { ScoutingRoom } from "../workspace/Notebook";
export { DeviceTerms, DeviceAccess } from "../authentication/Grant";
export function DeviceSummary({ d }: { d: Workspace }) {
  if (!d.list || (!d.query && !d.linked?.failed)) return null;
  const { query, local } = d;
  return (
    <details>
      <summary>Device coverage · {d.ids.length} selected</summary>
      {query?.teams.map((team) => (
        <article key={team}>
          <h3>{d.options.find((o) => o.id === team)?.name}</h3>
          {(query.cohorts?.[team]?.modules ?? query.modules).map((module) => {
            const rows = d.samples.filter(
              (a) =>
                a.team === sourceId(team) && a.module === module && !a.pending,
            );
            return (
              <p key={module}>
                {module} · {new Set(rows.map((a) => a.sid)).size} selected
                series · {rows.length} maps
              </p>
            );
          })}
        </article>
      ))}
      {local && (
        <p>
          {local.unverified} pending · {local.excluded} excluded
        </p>
      )}
      {!!d.linked?.failed && (
        <p>
          {d.linked.failed} samples kept separate because their start, map order
          or rosters could not be verified.
        </p>
      )}
      {local?.more && (
        <button disabled={!!d.busy} onClick={d.expand}>
          Expand GRID search
        </button>
      )}
    </details>
  );
}
export function Device({ d, route }: { d: Workspace; route: string }) {
  const {
    list,
    busy,
    command,
    notice,
    result,
    sid,
    maps,
    map,
    round,
    client,
    visit,
    filters: query,
  } = d;
  if (!list || !d.ids.length)
    return (
      <Feedback>
        GRID Starter · {list ? "No matching series for this module" : d.state}.{" "}
        <a href="#selection">Review Team Explorer</a>
      </Feedback>
    );
  const series = list.series.find((s) => s.id === sid)!;
  const teams = [...new Set(d.ready.map((a) => a.team))];
  const primary = d.ready.find(
    (a) => a.sid === sid && a.mapId === map?.mapId,
  )?.team;
  const people = map
    ? [...map.participants].sort(
        (a, b) => Number(b.teamId === primary) - Number(a.teamId === primary),
      )
    : [];
  const player = people.find(
    (p) =>
      p.teamId === primary &&
      (!query?.agent || norm(p.agent) === norm(query.agent)) &&
      (!query?.player ||
        norm(p.name) === norm(query.player) ||
        p.id === query.player),
  );
  const quality = route === "data",
    analysis = route === "analysis",
    overview = ["overview", "match", "explorer"].includes(route);
  const notebook = JSON.stringify(["notebook", sid, map?.mapId, route]);
  const shown = !!map && !!result && !!client;
  const processed = d.ids.filter((id) => d.reports.has(id)).length;
  const available = d.ids.filter((id) => d.retained.includes(id)).length;

  const initial =
    d.target.sid === sid &&
    d.target.mapId === map?.mapId &&
    d.target.round === round
      ? (d.target as Link)
      : undefined;
  const renderReplay = () =>
    shown &&
    map &&
    client && (
      <Replay
        game={map}
        participant={query?.player ? player?.id : undefined}
        key={[
          sid,
          map.mapId,
          round,
          initial?.index,
          d.evidence.visitNumber,
        ].join("-")}
        filters={{
          matchId: sid,
          module: "device",
          team: "device",
        }}
        mapId={map.mapId}
        scopeId="device"
        round={round}
        rounds={map.rounds}
        choose={(r) => d.pick({ sid, mapId: map.mapId, round: r })}
        reader={client}
        staged={d.authorized() ? client.first?.frame.page : undefined}
        read={client.read}
        visit={visit}
        rehearse={d.rehearse}
        initial={initial}
      />
    );
  if (
    route === "match/match-replay" &&
    shown &&
    (!busy || busy === "switch" || busy === "renew") &&
    !result.compact
  )
    return (
      <section aria-label="GRID device workspace">{renderReplay()}</section>
    );
  if (route === "match/match-replay")
    return busy ? (
      <p role="status">Preparing the selected map…</p>
    ) : notice ? (
      <p role="alert">
        {notice}{" "}
        <button onClick={() => command("open")}>Retry on device</button>
      </p>
    ) : null;
  return (
    <section className="ec-section" aria-label="Historical evidence">
      <h2>
        {analysis
          ? "Selected analysis"
          : quality
            ? "Telemetry quality · GRID"
            : overview
              ? "Selected historical series"
              : "On-device match analysis"}
      </h2>
      {overview &&
        d.ids.map((id) => {
          const series = list.series.find((row) => row.id === id);
          if (!series) return null;
          return (
            <article key={id} className="ec-series-overview">
              <header>
                <h3>{series.teams}</h3>
                <time>{series.date.slice(0, 10)}</time>
              </header>
              <small>{series.event}</small>
              <div>
                {series.maps
                  .filter((m) =>
                    d.assignments.some(
                      (a) => a.sid === id && a.mapId === m.mapId,
                    ),
                  )
                  .map((m) => (
                    <p key={m.mapId}>
                      {resultRow({ ...m, id: m.mapId }).label}
                    </p>
                  ))}
              </div>
            </article>
          );
        })}
      {!overview && (
        <>
          {(analysis || quality) && (
            <>
              <p>
                {processed} / {d.ids.length} series processed. {available} /{" "}
                {d.ids.length} series indexed in memory. Processing completion
                does not establish field completeness.{" "}
                <a href="#settings/data">Inspect coverage</a>
              </p>
              {(analysis || quality) && (
                <div className="fields">
                  <label>
                    Selected series
                    <Picker
                      disabled={!!busy}
                      value={sid}
                      choose={(picked, position) => d.pick({ sid: picked })}
                    >
                      {d.ids.map((id) => {
                        const s = list.series.find((s) => s.id === id)!;
                        return (
                          <option key={id} value={id}>
                            {s.date.slice(0, 10)} · {s.teams}
                          </option>
                        );
                      })}
                    </Picker>
                  </label>
                  {shown && (
                    <>
                      <label>
                        Device map
                        <Picker
                          value={map.mapId}
                          choose={(picked, position) =>
                            d.pick({ sid, mapId: picked })
                          }
                        >
                          {maps.map((m) => (
                            <option key={m.mapId} value={m.mapId}>
                              {m.name}
                            </option>
                          ))}
                        </Picker>
                      </label>
                      <label>
                        Device round
                        <Picker
                          value={round}
                          choose={(picked, position) =>
                            d.pick({
                              sid,
                              mapId: map.mapId,
                              round: Number(picked),
                            })
                          }
                        >
                          {map.rounds.map((n) => (
                            <option key={n}>{n}</option>
                          ))}
                        </Picker>
                      </label>
                    </>
                  )}
                </div>
              )}
              <p className="caption">
                {series.event} · {series.size.toLocaleString("en-US")}{" "}
                compressed bytes ·{" "}
                {d.assignments
                  .filter((a) => a.sid === sid)
                  .map((a) => a.module)
                  .filter((v, i, x) => x.indexOf(v) === i)
                  .join(" / ")}
              </p>
              {(analysis || quality) && <QualityDevice d={d} />}
              {busy ? (
                <div role="status">
                  Processing selected history · {d.percent}%{" "}
                  <progress max="100" value={d.percent} />
                  <button onClick={d.cancel}>Cancel processing</button>
                </div>
              ) : (
                <>
                  {notice && <Feedback>{notice}</Feedback>}
                  <div className="record">
                    {(!shown || notice) && (
                      <button onClick={() => command("open")}>
                        {notice ? "Retry on device" : "Load selected series"}
                      </button>
                    )}
                    {(analysis || d.ids.length > 1) && (
                      <button
                        disabled={processed === d.ids.length}
                        onClick={() => command("batch")}
                      >
                        {processed
                          ? "Resume selected analysis"
                          : "Process selected series"}
                      </button>
                    )}
                  </div>
                  <details>
                    <summary>Device storage and recovery</summary>
                    <p>
                      Up to 18 requests and 32 MiB per session. One encrypted
                      replay and up to ten compact histories. A replaced replay
                      requires the pinned source again.
                    </p>
                    <label>
                      Import matching local file
                      <input
                        type="file"
                        accept=".zst"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = "";
                          if (f) void command("open", f);
                        }}
                      />
                    </label>
                  </details>
                </>
              )}
            </>
          )}
          {shown && (!busy || busy === "renew") && (
            <>
              {(analysis || quality) && (
                <>
                  <p role="status">
                    {result.compact
                      ? "Indexed observations reused"
                      : result.reused
                        ? "Verified cache reused"
                        : "Historical series indexed"}{" "}
                    · {result.index.frames} events · {result.index.full} with
                    ten lanes · {result.index.gaps} gaps over three seconds.
                  </p>
                  <small>
                    Encrypted storage {result.usage.toLocaleString("en-US")}{" "}
                    bytes · {result.received.toLocaleString("en-US")} received ·{" "}
                    {result.attempts} requests
                  </small>
                </>
              )}
              {!quality && !analysis && (
                <>
                  {route !== "reports" && (
                    <details>
                      <summary>
                        Compare indexed maps and inspect round evidence
                      </summary>
                      <Heatmap
                        key={sid + map.mapId}
                        sid={sid}
                        map={map}
                        d={d}
                        team={primary ?? ""}
                        player={query?.player ? player?.id : ""}
                        round={round}
                      />
                      <Table
                        label="Device round evidence"
                        columns={[
                          "Round",
                          "Events",
                          "Ability casts",
                          "Damage events",
                          "Eliminations",
                          "Spike actions",
                        ]}
                      >
                        {result.index.stats
                          .filter((r) => r.mapId === map.mapId)
                          .map((r) => (
                            <tr key={r.round}>
                              <td>
                                <button
                                  onClick={() =>
                                    d.pick({
                                      sid,
                                      mapId: map.mapId,
                                      round: Number(r.round),
                                    })
                                  }
                                >
                                  Round {r.round}
                                </button>
                              </td>
                              {[
                                "events",
                                "Cast",
                                "Damage",
                                "Elimination",
                                "Spike",
                              ].map((k) => (
                                <td key={k}>{r[k] ?? 0}</td>
                              ))}
                            </tr>
                          ))}
                      </Table>
                    </details>
                  )}
                  <ScoutingRoom
                    key={"scout" + sid + map.mapId + route}
                    people={people}
                    teams={teams}
                    initial={query}
                    player={query?.player ? player?.id : ""}
                    route={route}
                    visit={visit}
                    memory={{
                      prior: d.evidence.views.get(notebook) as
                        | import("../workspace/Notebook").NotebookState
                        | undefined,
                      remember: (value) => {
                        const views = d.evidence.views;
                        views.set(notebook, value);
                        if (views.size > 16)
                          views.delete(views.keys().next().value!);
                      },
                    }}
                    load={(q, other, page, coaching, signal) =>
                      client.call(
                        "scout",
                        { sid, q, other, page, coaching },
                        signal,
                      )
                    }
                  />
                  {route === "reports" ? (
                    <p>
                      Inspect the same selection in{" "}
                      <a href="#analysis/death-analysis">Death Analysis</a>,{" "}
                      <a href="#analysis/heatmap">Heatmaps</a> or{" "}
                      <a href="#analysis/economy">Economy</a>.
                    </p>
                  ) : result.compact ? (
                    <p>
                      Compact history ·{" "}
                      <a href="#analysis/replay">Open full replay</a> to restore
                      this series from its pinned source.
                    </p>
                  ) : (
                    <>
                      <Economy
                        key={"econ" + sid + map.mapId}
                        sid={sid}
                        map={{ ...map, participants: people }}
                        player={query?.player ? player?.id : ""}
                        roundNumber={round}
                        visit={visit}
                        load={() =>
                          client.call("economy", { sid, mapId: map.mapId })
                        }
                      />
                    </>
                  )}
                </>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
function QualityDevice({ d }: { d: Workspace }) {
  return (
    <>
      <p>
        GRID Starter · Original event stream. Local use only. Presence counts
        include exact player fields at recorded events. Event recall and
        continuous time coverage remain unverified.
      </p>
      {d.ids.map((id) => {
        const maps = d.reports.get(id);
        return (
          <details key={id} open={id === d.sid}>
            <summary>
              {d.list?.series.find((s) => s.id === id)?.teams} ·{" "}
              {maps
                ? d.retained.includes(id)
                  ? "Processing completed"
                  : "Processed · compact history evicted"
                : d.list?.cached === id
                  ? "Downloaded · verification pending"
                  : d.busy === id
                    ? "Processing"
                    : "Not yet downloaded"}
            </summary>
            {maps
              ?.filter((m) =>
                d.assignments.some((a) => a.sid === id && a.mapId === m.mapId),
              )
              .map((m) => {
                const q = m.quality!;
                return (
                  <article key={m.mapId}>
                    <h3>
                      {m.name} · {m.patch} ·{" "}
                      {q.patchVerified ? "Patch confirmed" : "Patch unverified"}
                    </h3>
                    <p>
                      {q.rounds} rounds · {q.events} events · {q.completeXY}{" "}
                      rounds with at least one complete ten-player XY snapshot ·{" "}
                      {q.conflicts} sequence, pause or clock warnings · {q.gaps}{" "}
                      observation gaps
                    </p>
                    <p>
                      {Object.entries(q.categories)
                        .map(([name, n]) => name + " · " + n)
                        .join(" / ")}
                      . Event totals do not prove exhaustive recall.
                    </p>
                    <p>
                      {Object.entries(q.features)
                        .map(([k, v]) => k + " · " + v)
                        .join(" / ")}
                    </p>
                    <Table
                      label={"GRID field coverage · " + m.name}
                      columns={[
                        "Field",
                        "Exact / expected lanes",
                        "Missing",
                        "Status",
                      ]}
                    >
                      {Object.entries(q.fields).map(([key, n]) => (
                        <tr key={key}>
                          <td>{key}</td>
                          <td>
                            {n} / {q.expected}
                          </td>
                          <td>{q.expected - n}</td>
                          <td>
                            {!n
                              ? "Missing"
                              : n === q.expected
                                ? "Observed throughout"
                                : "Incomplete"}
                          </td>
                        </tr>
                      ))}
                    </Table>
                    <p>
                      Floor, impact, placement and trajectory unavailable.
                      Calibrated position unverified.{" "}
                      <a
                        href="#analysis/heatmap"
                        onClick={() => d.pick({ sid: id, mapId: m.mapId })}
                      >
                        Review position sampling
                      </a>
                    </p>
                  </article>
                );
              })}
          </details>
        );
      })}
    </>
  );
}
