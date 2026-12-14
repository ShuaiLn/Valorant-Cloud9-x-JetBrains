import { useState, useEffect } from "react";
import { get } from "./api";
import { Feedback } from "./Access";

type Service = {
  source: string;
  health: string;
  availability: string;
  mode: string;
  checked?: string;
  capabilities: string[];
};
export function Integrations({ admin }: { admin: boolean }) {
  const [rows, set] = useState<Service[]>(),
    [error, show] = useState(false),
    [busy, wait] = useState("");
  const path = admin ? "/admin/integrations/status" : "/sources/status";
  useEffect(() => {
    const ac = new AbortController();
    get<Service[]>(path, ac.signal)
      .then(set)
      .catch(() => {
        if (!ac.signal.aborted) show(true);
      });
    return () => ac.abort();
  }, [path]);
  async function check(name: string) {
    wait(name);
    show(false);
    try {
      await get("/admin/integrations/" + name + "/test", undefined, {});
      set(await get<Service[]>(path));
    } catch {
      show(true);
    } finally {
      wait("");
    }
  }
  return (
    <details className="panel">
      <summary>Integration availability</summary>
      {error && (
        <Feedback error>
          Service status unavailable. Other sources remain independent.
        </Feedback>
      )}
      {!rows && !error && <Feedback>Checking services…</Feedback>}
      <div className="services">
        {rows?.map((row) => {
          const test = (
            {
              "GRID Open Access": "grid",
              Cito: "cito",
              "Valorant-API": "assets",
            } as Record<string, string>
          )[row.source];
          return (
            <article key={row.source}>
              <strong>{row.source}</strong>
              <Feedback>
                {row.health === "Unconfigured" ? "Unavailable" : row.health} ·{" "}
                {row.mode}
              </Feedback>
              <small>
                Coverage · {row.availability}
                {row.checked
                  ? " · Checked " +
                    new Date(row.checked).toISOString().slice(0, 10)
                  : ""}
              </small>
              {admin && <p>{row.capabilities.join(" · ")}</p>}
              {admin && test && row.health !== "Unconfigured" && (
                <button disabled={!!busy} onClick={() => check(test)}>
                  {busy === test ? "Checking…" : "Check " + row.source}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </details>
  );
}
