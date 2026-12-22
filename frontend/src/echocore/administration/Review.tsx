import { useLayoutEffect, useState } from "react";
import { get } from "../../api";
import { Dialog } from "../design-system/controls";

function useReview<T>(path: string) {
  const [snapshot, set] = useState<T>(),
    [error, fail] = useState(false),
    [revision, update] = useState(0);
  const retry = () => update((n) => n + 1);
  useLayoutEffect(() => {
    const ac = new AbortController();
    set(undefined);
    fail(false);
    if (!document.hidden)
      get<T>(path, ac.signal)
        .then(set)
        .catch(() => {
          if (!ac.signal.aborted) fail(true);
        });
    const hide = () => {
      ac.abort();
      set(undefined);
    };
    const check = () => {
      hide();
      if (!document.hidden) retry();
    };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pagehide", hide);
    window.addEventListener("focus", check);
    return () => {
      ac.abort();
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("pagehide", hide);
    };
  }, [path, revision]);
  return {
    snapshot,
    retry,
    status: (
      <div className="ec-line">
        <p role="status">
          {error
            ? "Review unavailable. Check access and try again."
            : snapshot
              ? "Read only"
              : "Checking access…"}
        </p>
        <button onClick={retry}>Refresh review</button>
      </div>
    ),
  };
}
const labels = {
  model: "Model Internals",
  logs: "Logs",
  performance: "Performance",
  validation: "Validation Records",
};
type Area = keyof typeof labels;
type Summary = {
  model: string | null;
  version: string;
  enabled: boolean;
  events: { at: string }[];
  start: string;
  worker: null | {
    elapsed: number;
    peak: number;
    invocations: number;
    processed: number;
  };
  jobs: { terminal: number; failures: number; turnaround: number | null };
  check: string;
  date: string;
  outcome: string;
  summary: string;
};
const stamp = (s: string) =>
  new Date(s).toISOString().slice(0, 16).replace("T", " ") + " UTC";
function Reading({ area }: { area: Area }) {
  const { snapshot: s, status } = useReview<Summary>(
    "/admin/diagnostics/" + area,
  );
  return (
    <>
      {status}
      {s && (
        <>
          {area === "model" && (
            <>
              <h3>
                {s.model ?? "Unsupported model"} · {s.version}
              </h3>
              <p>
                Structured interpretation of approved scouting selections. Uses
                cited observations and preserves deterministic calculations.
              </p>
              <p>
                Generation policy {s.enabled ? "enabled" : "disabled"}. Separate
                pricing and source approval required. No private match
                processing or qualified prediction.
              </p>
            </>
          )}
          {area === "logs" && (
            <>
              <h3>Model policy · latest 25 changes</h3>
              {s.events.length === 0 && <p>No recorded changes.</p>}
              {s.events.map((v, i) => (
                <article key={i}>
                  <time>{stamp(v.at)}</time>
                  <span>Information · Policy update committed</span>
                </article>
              ))}
            </>
          )}
          {area === "performance" && (
            <>
              <h3>Month to date · since {s.start} UTC</h3>
              <p>
                Completed and failed jobs in this environment, including queue
                time and retries.
              </p>
              <dl className="ec-budget">
                <div>
                  <dt>Terminal jobs</dt>
                  <dd>{s.jobs.terminal}</dd>
                </div>
                <div>
                  <dt>Failures</dt>
                  <dd>{s.jobs.failures}</dd>
                </div>
                {s.jobs.turnaround !== null && (
                  <div>
                    <dt>Mean completion latency</dt>
                    <dd>{s.jobs.turnaround.toFixed(2)} s</dd>
                  </div>
                )}
              </dl>
              {s.worker && (
                <>
                  <h3>Account worker measurements</h3>
                  <p>
                    {s.worker.invocations} attempts · {s.worker.processed}{" "}
                    processed · {s.worker.elapsed.toFixed(2)} s total ·{" "}
                    {(s.worker.peak / 1e6).toFixed(1)} MB peak
                  </p>
                </>
              )}
            </>
          )}
          {area === "validation" && (
            <>
              <h3>
                {s.check} · {s.outcome}
              </h3>
              <p>
                {s.date} · {s.version}
              </p>
              <p>{s.summary}</p>
            </>
          )}
        </>
      )}
    </>
  );
}
export function Diagnostics() {
  const [area, select] = useState<Area>("model");
  return (
    <>
      <nav className="ec-admin-nav" aria-label="Diagnostic areas">
        {(Object.keys(labels) as Area[]).map((k) => (
          <button key={k} aria-pressed={k === area} onClick={() => select(k)}>
            {labels[k]}
          </button>
        ))}
      </nav>
      <Reading key={area} area={area} />
    </>
  );
}
type MaintenanceData = {
  catalog: {
    audited_at: string;
    field: string;
    disposition: string;
    facts: number;
  }[];
  cache: { active: number; expired: number };
};
export function Maintenance() {
  const {
    snapshot: s,
    status,
    retry,
  } = useReview<MaintenanceData>("/admin/maintenance");
  const [confirm, ask] = useState(false),
    [busy, wait] = useState(false),
    [message, tell] = useState("");
  async function remove() {
    ask(false);
    wait(true);
    try {
      const result = await get<{ removed: number }>(
        "/admin/maintenance/cleanup",
        undefined,
        { scope: "expired-shared-round-wins" },
      );
      tell(result.removed + " expired entries removed.");
    } catch {
      tell(
        "Cleanup could not be verified. Review the latest counts before retrying.",
      );
    } finally {
      retry();
      wait(false);
    }
  }
  const queue = s?.catalog.filter(
    (r) => r.disposition !== "cleared" && r.facts,
  );
  return (
    <>
      {status}
      <p role="status">{message}</p>
      {s && (
        <>
          <h3>Shared server cache</h3>
          <article>
            <span>
              VCT round wins · {s.cache.active} active · {s.cache.expired}{" "}
              expired
            </span>
            <button
              disabled={!s.cache.expired || busy}
              onClick={() => ask(true)}
            >
              Remove expired entries
            </button>
          </article>
          {confirm && (
            <Dialog
              title="Clear expired server results?"
              closeLabel="Cancel"
              close={() => ask(false)}
            >
              <p>
                Permanently remove up to 100 expired VCT round-win entries from
                the shared cache. Active results, jobs and device data stay
                intact.
              </p>
              <button onClick={remove}>Confirm removal</button>
            </Dialog>
          )}
          <h3>Metadata exception queue</h3>
          {s.catalog.length ? (
            <>
              <p>
                Active directory audited {stamp(s.catalog[0].audited_at)}.
                Review by field in the maintenance workflow before publishing a
                correction.
              </p>
              {queue?.length ? (
                queue.map((r) => (
                  <article key={r.field + r.disposition}>
                    <strong>
                      {r.field} · {r.disposition}
                    </strong>
                    <span>{r.facts} records</span>
                  </article>
                ))
              ) : (
                <p>No flagged fields in this release.</p>
              )}
            </>
          ) : (
            <p>No audited directory is active.</p>
          )}
        </>
      )}
    </>
  );
}
