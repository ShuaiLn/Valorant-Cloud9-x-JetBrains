import { DeviceSummary } from "./DeviceEvidence";
import { useEffect, useState } from "react";
import { Feedback } from "../design-system/Data";
import { Samples } from "../selection/Coverage";
import { entries, type Selection } from "../selection/state";
import { get } from "../../api";
import { Table } from "../design-system/Data";
import { Sources } from "../workspace/Sources";
import { Device } from "../workspace/DeviceEvidence";
import { Quality } from "../workspace/Telemetry";
import type { Job } from "../services/updates";
type Cache = {
  shared: { entries: number; bytes: number };
  local?: Record<string, { bytes: number; capacity: number }>;
};
type Sync = {
  configured: boolean;
  states: { synchronization: string; processing: string; results: number }[];
};
export function DataCenter({
  selection,
  jobs,
}: {
  selection: Selection;
  jobs: Job[];
}) {
  const [cache, save] = useState<Cache>(),
    [sync, set] = useState<Sync>(),
    [tick, retry] = useState(0),
    [error, fail] = useState(false);
  const { scope } = selection;
  const job = jobs.find((j) => j.scope_id === scope?.id && j.scope_id);
  useEffect(() => {
    const ac = new AbortController();
    fail(false);
    Promise.all([
      get<Cache>("/cache/status", ac.signal).then(save),
      get<Sync>("/sync/status", ac.signal).then(set),
    ]).catch(() => {
      if (!ac.signal.aborted) fail(true);
    });
    return () => ac.abort();
  }, [tick, job?.id, job?.completed]);
  return (
    <>
      <DeviceSummary d={selection.device} />
      <div className="record">
        <a href="#settings/jobs">Open Analysis Manager</a>
        <button onClick={() => retry((x) => x + 1)}>Refresh storage</button>
      </div>
      {!!selection.device.ids.length && (
        <Device d={selection.device} route="data" />
      )}
      <h2>Server sources and resources</h2>
      <Sources />
      {error && (
        <Feedback error>Some storage readings are unavailable.</Feedback>
      )}
      <div className="pair">
        <section className="ec-section">
          <h2>Result cache</h2>
          <p>
            Shared VCT summaries expire within seven days. Server maintenance is
            restricted. Automatic synchronization is off.
          </p>
          {cache ? (
            <>
              <p>
                {cache.shared.entries} active entries ·{" "}
                {cache.shared.bytes.toLocaleString("en-US")} bytes
              </p>
              {cache.local &&
                Object.entries(cache.local).map(([k, v]) => (
                  <p key={k}>
                    {k} · {v.bytes.toLocaleString("en-US")} /{" "}
                    {v.capacity.toLocaleString("en-US")} bytes
                  </p>
                ))}
            </>
          ) : (
            !error && <Feedback>Reading cache…</Feedback>
          )}
        </section>
        <section className="ec-section">
          <h2>Synchronization</h2>
          {sync ? (
            <>
              <p>
                {sync.configured ? "Configured" : "Transfer not configured"}
              </p>
              {sync.states.length ? (
                sync.states.map((s, i) => (
                  <p key={i}>
                    {s.results} results · {s.synchronization}
                  </p>
                ))
              ) : (
                <p>No transfers recorded.</p>
              )}
            </>
          ) : (
            !error && <Feedback>Checking transfers…</Feedback>
          )}
        </section>
      </div>
      <section className="ec-section">
        <h2>Server processing</h2>
        <p role="status">
          {job
            ? job.label +
              " · " +
              job.completed +
              " of " +
              job.total +
              " steps saved"
            : "No server job for this selection"}
        </p>
        <small>
          Advanced analysis pauses when capacity runs low. The operating reserve
          is 30%. Detailed account usage is restricted to administrators.
        </small>
      </section>
      {!scope ? (
        selection.device.query ? null : (
          <Feedback>
            <a href="#selection">Select teams</a> to inspect coverage.
          </Feedback>
        )
      ) : (
        <>
          <Quality
            teams={selection.catalog?.teams}
            key={scope.id}
            scope={scope}
            completed={job?.completed}
          />
          <section className="ec-section">
            <h2>Field coverage at selection</h2>
            {entries(scope).length ? (
              <Table
                label="Field coverage"
                columns={[
                  "Series",
                  "Source availability",
                  "Processing",
                  "Sync",
                  "Video",
                  "Index",
                  "Fields",
                ]}
              >
                {entries(scope).map((m) => (
                  <tr key={m.id}>
                    <td>
                      <a href={m.evidence} target="_blank" rel="noreferrer">
                        {m.names.join(" vs ")}
                      </a>
                      <small>
                        {m.source} · {m.date}
                      </small>
                    </td>
                    <td>{m.coverage.sourceAvailability}</td>
                    <td>{m.coverage.processing}</td>
                    <td>{m.coverage.synchronization}</td>
                    <td>{m.coverage.vod}</td>
                    <td>{m.coverage.vodIndex}</td>
                    <td>
                      {Object.entries(m.coverage.features).map(([k, v]) => (
                        <div key={k}>
                          {k} · {v}
                        </div>
                      ))}
                    </td>
                  </tr>
                ))}
              </Table>
            ) : (
              <Feedback>No selected records.</Feedback>
            )}
            <p className="caption">
              Coverage is frozen with this scope. Later video checks are in{" "}
              <a href="#analysis/vod">VOD &amp; Highlights</a>.
            </p>
          </section>
          <Samples selection={selection} />
        </>
      )}
    </>
  );
}
