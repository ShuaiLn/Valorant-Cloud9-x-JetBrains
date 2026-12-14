import { useEffect, useState } from "react";
import { get } from "./api";
import { Feedback, Field } from "./Access";
type Budget = {
  period: string;
  environment: string;
  cpu: number;
  reported_cpu: number | null;
  reported_at: string | null;
  cpu_limit: number;
  level: string;
  reserve: number;
  held: number;
  remaining: number;
  peak: number;
  elapsed: number;
  memory_gb_h: number;
  invocations: number;
  downloaded: number;
  payload: number;
  storage: string;
  database: number;
  growth: number;
  reused: number;
  processed: number;
  reservations: number;
};
const path = "/admin/resources";
export function Resources() {
  const [data, set] = useState<Budget>(),
    [error, fail] = useState(false),
    [pending, wait] = useState(false);
  async function refresh(changes?: object) {
    wait(true);
    fail(false);
    try {
      set(
        await get<Budget>(path, undefined, changes, changes ? "PATCH" : "GET"),
      );
    } catch {
      fail(true);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  return (
    <section className="panel" aria-label="Resources">
      <header>
        <h2>Resource budget</h2>
        <button disabled={pending} onClick={() => refresh()}>
          Refresh usage
        </button>
      </header>
      {error && (
        <Feedback error>
          Usage unavailable. Check the current limits before retrying.
        </Feedback>
      )}
      {data ? (
        <>
          <Feedback>
            {data.environment} · {data.period.slice(0, 7)} UTC · {data.level} ·
            Database {data.storage}
          </Feedback>
          <dl className="readings">
            {Object.entries({
              "Worker CPU": data.cpu.toFixed(3) + " s",
              "Operating reserve": data.reserve + " s",
              "Reserved for jobs": data.held.toFixed(2) + " s",
              "Available for analysis": data.remaining.toFixed(2) + " s",
              "Worker attempts": data.invocations,
              Duration: data.elapsed.toFixed(2) + " s",
              "Peak memory": (data.peak / 1e6).toFixed(1) + " MB",
              "Memory estimate": data.memory_gb_h.toFixed(5) + " GB-hours",
              "Database size": (data.database / 1e6).toFixed(2) + " MB",
              "Database growth": data.growth + " bytes",
              "Worker downloads": data.downloaded + " bytes",
              "Result payload": data.payload + " bytes",
              "Cache reused / processed": data.reused + " / " + data.processed,
              "Provider CPU":
                data.reported_cpu === null
                  ? "Unreported"
                  : data.reported_cpu +
                    " s · " +
                    data.reported_at?.slice(0, 10),
            }).map(([name, n]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{n}</dd>
              </div>
            ))}
          </dl>
          <p>
            Worker estimates exclude unrelated services. Compare with the
            provider dashboard before changing the monthly limit. Set the limit
            to zero to pause additional work.
          </p>
          <form
            className="inline"
            key={data.cpu_limit}
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              void refresh({
                cpu_limit: Number(form.get("limit")),
                ...(form.get("reported")
                  ? { reported_cpu: Number(form.get("reported")) }
                  : {}),
              });
              e.currentTarget.reset();
            }}
          >
            <Field
              label="Analysis limit (CPU seconds)"
              name="limit"
              type="number"
              min={0}
              max={10080}
              step="any"
              defaultValue={data.cpu_limit}
            />
            <label>
              New dashboard CPU reading (seconds)
              <input type="number" name="reported" min={0} step="any" />
            </label>
            <button disabled={pending}>Update budget</button>
          </form>
        </>
      ) : (
        !error && <Feedback>Checking usage…</Feedback>
      )}
    </section>
  );
}
