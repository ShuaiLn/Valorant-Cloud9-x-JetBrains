import { useState, useEffect } from "react";
import { get } from "./api";

type Policy = {
  versions: number;
  revision: number;
  model: string;
  enabled: boolean;
  automatic: boolean;
  globalMicros: number;
  codeMicros: number;
  daily: number;
  output: number;
  cache: boolean;
};
type Info = Policy & {
  available: boolean;
  reason: string;
  models: string[];
  supported: string[];
  inputCap: number;
  pricing: string | null;
  connection: string;
  discovery?: {
    httpStatus?: number;
    category?: string;
    modelListed?: boolean | null;
  };
  ceiling: number;
  codeCeiling: number;
  cumulativeCeiling: number | null;
  checked?: string;
};
type Usage = {
  owner: string;
  requests: number;
  held: number;
  spent: number;
  unresolved: number;
  inputs: number;
  outputs: number;
  active: number;
};
const money = (n: number) => "$" + (n / 1e9).toFixed(9);
export function AISettings() {
  const [info, set] = useState<Info>(),
    [policy, edit] = useState<Policy>(),
    [message, tell] = useState(""),
    [busy, wait] = useState(false);
  const [usage, show] = useState<{ total: Usage; codes: Usage[] }>();
  async function run(action: string) {
    wait(true);
    try {
      const data = await get<Info>(
        "/admin/ai/" + (action === "save" ? "settings" : action),
        undefined,
        action === "save" ? policy : action === "settings" ? undefined : {},
        action === "save" ? "PATCH" : undefined,
      );
      set(data);
      const {
        versions,
        revision,
        model,
        enabled,
        automatic,
        globalMicros,
        codeMicros,
        daily,
        output,
        cache,
      } = data;
      edit({
        versions,
        revision,
        model,
        enabled,
        automatic,
        globalMicros,
        codeMicros,
        daily,
        output,
        cache,
      });
      tell(
        action === "disable"
          ? "Generation stopped. Dispatched requests may still incur cost."
          : action === "save"
            ? "Policy saved."
            : data.reason,
      );
      show(await get("/admin/ai/usage"));
    } catch (e) {
      tell(
        String(e).includes("422")
          ? "Unsupported model or policy above the authorized limit."
          : "Settings unavailable or changed. Reload before saving.",
      );
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void run("settings");
  }, []);
  return (
    <section className="panel coach" aria-label="Model controls">
      <small className="eyebrow">Administration / OpenAI</small>
      <h2>Model & spending</h2>
      <div className="record">
        <button onClick={() => run("disable")}>Emergency shutdown</button>
        <button disabled={busy} onClick={() => run("settings")}>
          Reload policy and usage
        </button>
      </div>
      <p role="status">{busy ? "Checking policy…" : message}</p>
      {info && policy && (
        <>
          <p>
            {info.available ? info.connection : "Integration unavailable"} ·{" "}
            {info.reason || "Generation available for authorized evidence"} ·
            Policy {info.revision}
          </p>
          {info.discovery?.httpStatus && (
            <p role="status">
              Model discovery · HTTP {info.discovery.httpStatus} ·{" "}
              {info.discovery.category?.replaceAll("_", " ") ??
                (info.discovery.modelListed
                  ? "Supported model listed"
                  : "Supported model absent")}
            </p>
          )}
          <button
            disabled={busy || !info.available}
            onClick={() => run("test")}
          >
            Test connection and discover models
          </button>
          <p>
            Checks the model list only. Supported for structured output ·{" "}
            {info.supported.join(", ")}. Last check · {info.checked ?? "None"}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void run("save");
            }}
          >
            <div className="fields">
              <label>
                Model ID
                <input
                  required
                  list="ai-models"
                  maxLength={78}
                  value={policy.model}
                  onChange={(e) => edit({ ...policy, model: e.target.value })}
                />
              </label>
              <datalist id="ai-models">
                {info.models.map((id) => (
                  <option key={id} value={id}>
                    {info.supported.includes(id) ? "Supported" : "Unverified"}
                  </option>
                ))}
              </datalist>
              {(["globalMicros", "codeMicros", "daily", "output"] as const).map(
                (key) => (
                  <label key={key}>
                    {
                      {
                        globalMicros: "Global USD per day",
                        codeMicros: "USD per code per day",
                        daily: "Requests per code per day",
                        output: "Output tokens per request",
                      }[key]
                    }
                    <input
                      type="number"
                      required
                      min={key === "output" ? 128 : key === "daily" ? 1 : 0}
                      step={key.endsWith("Micros") ? 0.000001 : 1}
                      max={
                        key === "daily"
                          ? 10
                          : key === "output"
                            ? 2000
                            : (key === "globalMicros"
                                ? info.ceiling
                                : info.codeCeiling) / 1e6
                      }
                      value={policy[key] / (key.endsWith("Micros") ? 1e6 : 1)}
                      onChange={(e) =>
                        edit({
                          ...policy,
                          [key]: Math.round(
                            Number(e.target.value) *
                              (key.endsWith("Micros") ? 1e6 : 1),
                          ),
                        })
                      }
                    />
                  </label>
                ),
              )}
            </div>
            <p>
              UTC reset · Two concurrent requests globally, one per code. Input
              ceiling {info.inputCap} tokens. Pricing{" "}
              {info.pricing ?? "unverified"}. Owner ceiling{" "}
              {money(info.ceiling * 1000)}.
              {info.cumulativeCeiling && (
                <>
                  {" "}
                  Cumulative limit across UTC days{" "}
                  {money(info.cumulativeCeiling * 1000)}.
                </>
              )}
            </p>
            <label>
              Version limit per report
              <input
                type="number"
                value={policy.versions}
                min={1}
                max={24}
                required
                onChange={(e) =>
                  edit({ ...policy, versions: Number(e.target.value) })
                }
              />
            </label>
            <div className="record">
              {(["cache", "enabled", "automatic"] as const).map((k) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={policy[k]}
                    disabled={k !== "cache" && !info.ceiling}
                    onChange={(e) => edit({ ...policy, [k]: e.target.checked })}
                  />
                  {
                    {
                      cache: "Reuse cached interpretations",
                      enabled: "Allow paid generation",
                      automatic: "Allow separately approved automation",
                    }[k]
                  }
                </label>
              ))}
            </div>
            <button disabled={busy}>Save model policy</button>
          </form>
        </>
      )}
      {usage && (
        <>
          <h3>Usage today · UTC</h3>
          <div
            className="scroll"
            role="region"
            aria-label="AI spending"
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  {[
                    "Code ID",
                    "Requests",
                    "Reserved",
                    "Spent",
                    "Input / output tokens",
                    "Unresolved",
                  ].map((t) => (
                    <th key={t}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[usage.total, ...usage.codes].map((u) => (
                  <tr key={u.owner ?? "total"}>
                    <th>{u.owner?.slice(0, 8) ?? "Global"}</th>
                    <td>{u.requests}</td>
                    <td>{money(u.held)}</td>
                    <td>{money(u.spent)}</td>
                    <td>
                      {u.inputs} / {u.outputs}
                    </td>
                    <td>{u.unresolved}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Unknown billing stays reserved across daily resets for manual
            review.
          </p>
        </>
      )}
    </section>
  );
}
