import { Diagnostics, Maintenance } from "./Review";
import { Settings } from "lucide-react";
import { Dialog } from "../design-system/controls";
import { useState, useLayoutEffect, type ReactNode } from "react";
import { Choice } from "../design-system/controls";
import {
  useBudget,
  useCodes,
  useSources,
  usePolicy,
  money,
} from "./operations";

const areas = [
  "Participant access",
  "Resource budget",
  "Integrations",
  "AI Intelligence & Reports",
  "Data maintenance",
  "Administrator Diagnostics",
] as const;
export default function Management({
  header,
  account,
}: {
  header: ReactNode;
  account: ReactNode;
}) {
  const [section, select] = useState<number>(0);
  const [open, show] = useState(false);
  useLayoutEffect(() => {
    const reset = () => {
      if (location.hash) history.replaceState(null, "", location.pathname);
    };
    reset();
    window.addEventListener("hashchange", reset);
    document.title = "Administrator Management · EchoCore";
    document.querySelector("h1")?.focus();
    return () => window.removeEventListener("hashchange", reset);
  }, []);
  return (
    <>
      <div className="ec-corner">{header}</div>
      <div className="ec-tools">
        <button
          data-glass="control"
          aria-label="Settings"
          onClick={() => show(true)}
        >
          <Settings />
        </button>
      </div>
      {open && (
        <Dialog title="Settings" close={() => show(false)}>
          {account}
        </Dialog>
      )}
      <div className="surface management-body">
        <h1 tabIndex={-1}>Administrator Management</h1>
        <div className="ec-control-plane">
          <nav className="ec-admin-nav" aria-label="Management sections">
            {areas.map((label, i) => (
              <button
                key={label}
                aria-pressed={section === i}
                onClick={() => select(i)}
              >
                {label}
              </button>
            ))}
          </nav>
          <section
            key={section}
            className="ec-admin"
            aria-label={areas[section]}
          >
            <h2>{areas[section]}</h2>
            {section === 0 ? (
              <Access />
            ) : section === 1 ? (
              <Budget />
            ) : section === 2 ? (
              <Sources />
            ) : section === 3 ? (
              <Policy />
            ) : section === 4 ? (
              <Maintenance />
            ) : (
              <Diagnostics />
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function Access() {
  const { list, code, reveal, error, busy, change, reload } = useCodes();
  const [purpose, setPurpose] = useState("summary"),
    [replace, setReplace] = useState("");
  const [confirm, ask] = useState<{ label: string; run: () => void }>();
  const [editing, choose] = useState<NonNullable<typeof list>[number]>();
  const [issuing, issue] = useState(false);
  const candidates = list?.filter((v) => !v.revoked) ?? [];
  const options = Object.fromEntries(
    candidates.map((v, i) => [
      String(i + 1),
      [v.label, v.purpose, v.expires.slice(0, 10)].join(" · "),
    ]),
  );
  const close = () => {
    setReplace("");
    setPurpose("summary");
    issue(false);
  };
  const confirmation = confirm && (
    <Dialog
      title={confirm.label}
      close={() => ask(undefined)}
      closeLabel="Cancel"
    >
      <p>
        This ends all sessions for this code. Existing work stays with its
        original identity.
      </p>
      <button
        className="primary"
        disabled={busy}
        onClick={() => {
          ask(undefined);
          confirm.run();
        }}
      >
        Confirm
      </button>
    </Dialog>
  );
  return (
    <>
      <button
        className="primary"
        disabled={busy || !list}
        onClick={() => issue(true)}
      >
        Issue access code
      </button>
      {issuing ? (
        <Dialog title="Issue access code" close={close} closeLabel="Cancel">
          <form
            className="ec-admin-form"
            onSubmit={(e) => {
              e.preventDefault();
              const fields = new FormData(e.currentTarget);
              const replaces = replace
                ? candidates[Number(replace) - 1]?.id
                : undefined;
              if (replace && !replaces) return;
              const submit = () => {
                void change("", {
                  label: fields.get("label"),
                  days: Number(fields.get("days")),
                  purpose,
                  replaces,
                });
                close();
              };
              if (replaces)
                ask({
                  label: "Replace and revoke " + options[replace] + "?",
                  run: submit,
                });
              else submit();
            }}
          >
            <label>
              Label
              <input name="label" required maxLength={60} />
            </label>
            <label>
              Valid days
              <input
                name="days"
                type="number"
                required
                min={1}
                max={365}
                defaultValue={7}
              />
            </label>
            <Choice
              label="Authorized purpose"
              value={purpose}
              select={setPurpose}
              options={{
                summary: "Research without private sources",
                evaluation: "Evaluation on this device",
                project: "Authorized project research",
              }}
            />
            <Choice
              label="Replace and revoke"
              value={replace}
              select={setReplace}
              options={{ "": "Issue a new code", ...options }}
            />
            <button className="primary" disabled={busy}>
              Generate code
            </button>
          </form>
          {confirmation}
        </Dialog>
      ) : (
        confirmation
      )}
      {editing && (
        <Dialog
          title="Edit participant access"
          closeLabel="Cancel"
          close={() => choose(undefined)}
        >
          <form
            className="ec-admin-form"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const label = String(form.get("label")).trim();
              if (!label) return;
              const days = form.get("days");
              void change("/" + editing.id, {
                label,
                ...(days ? { days: Number(days) } : {}),
              });
              choose(undefined);
            }}
          >
            <label>
              Label
              <input
                name="label"
                required
                maxLength={60}
                defaultValue={editing.label}
              />
            </label>
            <label>
              New validity in days
              <input name="days" type="number" min={1} max={365} />
            </label>
            <p>
              Leave validity empty to keep the current expiry. A new period
              starts now. Purpose stays unchanged.
            </p>
            <button disabled={busy}>Confirm changes</button>
          </form>
        </Dialog>
      )}
      {code && (
        <Dialog
          title="Save this code now"
          close={() => reveal("")}
          closeLabel="Hide"
        >
          <p>It appears only once.</p>
          <code>{code}</code>
        </Dialog>
      )}
      {error ? (
        <p role="alert">
          Could not verify access. Check the list before retrying.{" "}
          <button disabled={busy} onClick={reload}>
            Refresh access
          </button>
        </p>
      ) : !list ? (
        <p role="status">Loading access codes…</p>
      ) : (
        !list.length && <p>No access codes yet.</p>
      )}
      {list?.map((item) => (
        <article key={item.id}>
          <div>
            <h3>{item.label}</h3>
            <p>
              {item.purpose} ·{" "}
              {item.revoked ? "Revoked" : item.expired ? "Expired" : "Expires"}{" "}
              {item.expires.slice(0, 16).replace("T", " ")} UTC
            </p>
            <small>
              {item.sign_ins} sign-ins since tracking began
              {item.last_used && " · Last used " + item.last_used.slice(0, 10)}
            </small>
          </div>
          {!item.revoked && !item.expired && (
            <div>
              {item.purpose !== "retired" && (
                <button disabled={busy} onClick={() => choose(item)}>
                  Edit access
                </button>
              )}
              <button
                disabled={busy}
                onClick={() =>
                  ask({
                    label: "Expire " + item.label + " now?",
                    run: () => void change("/" + item.id, { days: 0 }),
                  })
                }
              >
                Expire now
              </button>
              <button
                disabled={busy}
                onClick={() =>
                  ask({
                    label: "Revoke " + item.label + "?",
                    run: () => void change("/" + item.id),
                  })
                }
              >
                Revoke
              </button>
            </div>
          )}
        </article>
      ))}
    </>
  );
}

function Sources() {
  const { rows, error, busy, check } = useSources();
  return (
    <>
      {error && (
        <p role="alert">
          Service status unavailable. Other sources remain independent.
        </p>
      )}
      {!rows && !error && <p role="status">Checking services…</p>}
      {rows?.map((source) => {
        const target = (
          {
            "GRID Open Access": "grid",
            Cito: "cito",
            "Valorant-API": "assets",
          } as Record<string, string>
        )[source.source];
        return (
          <article key={source.source}>
            <div>
              <h3>{source.source}</h3>
              <p>
                {source.health} · {source.mode} · {source.availability}
              </p>
              <small>
                {source.capabilities.join(" · ")}
                {source.checked && " · Checked " + source.checked.slice(0, 10)}
              </small>
            </div>
            {target && source.health !== "Unconfigured" && (
              <button disabled={!!busy} onClick={() => void check(target)}>
                {busy === target ? "Checking…" : "Check " + source.source}
              </button>
            )}
          </article>
        );
      })}
    </>
  );
}

function Budget() {
  const [proposal, propose] = useState<{
    cpu_limit: number;
    reported_cpu?: number;
  }>();
  const { data, error, pending, refresh } = useBudget();
  if (!data)
    return (
      <p role="status">
        {error ? (
          <button onClick={() => void refresh()}>Retry usage</button>
        ) : (
          "Checking usage…"
        )}
      </p>
    );
  const readings = {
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
        : data.reported_cpu + " s · " + data.reported_at?.slice(0, 10),
  };
  return (
    <>
      <article>
        <div>
          <strong>
            {data.environment} · {data.period.slice(0, 7)} UTC
          </strong>
          <p>
            {data.level} · Database {data.storage}
          </p>
        </div>
        <button disabled={pending} onClick={() => void refresh()}>
          Refresh usage
        </button>
      </article>
      {error && (
        <p role="alert">
          Usage unavailable. Check the current limits before retrying.
        </p>
      )}
      <dl className="ec-budget">
        {Object.entries(readings).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>
        Worker estimates exclude unrelated services. Check the provider
        dashboard before changing the monthly limit. Zero pauses additional
        work.
      </p>
      <form
        className="ec-admin-form"
        key={data.cpu_limit}
        onSubmit={(e) => {
          e.preventDefault();
          const fields = new FormData(e.currentTarget);
          propose({
            cpu_limit: Number(fields.get("limit")),
            ...(fields.get("reported")
              ? { reported_cpu: Number(fields.get("reported")) }
              : {}),
          });
        }}
      >
        <label>
          Analysis limit (CPU seconds)
          <input
            name="limit"
            required
            type="number"
            min={0}
            max={10080}
            step="any"
            defaultValue={data.cpu_limit}
          />
        </label>
        <label>
          New dashboard CPU reading (seconds)
          <input name="reported" type="number" min={0} step="any" />
        </label>
        <button disabled={pending}>Update budget</button>
      </form>
      {proposal && (
        <Dialog
          title="Apply monthly budget?"
          closeLabel="Cancel"
          close={() => propose(undefined)}
        >
          <p>
            Set the account analysis limit to {proposal.cpu_limit} CPU seconds.{" "}
            {proposal.reported_cpu !== undefined &&
              "Replace the provider reading with " +
                proposal.reported_cpu +
                " seconds."}{" "}
            This may pause jobs.
          </p>
          <button
            onClick={() => {
              propose(undefined);
              void refresh(proposal);
            }}
          >
            Apply budget
          </button>
        </Dialog>
      )}
    </>
  );
}
function Policy() {
  const [confirm, ask] = useState(false);
  const { info, policy, message, busy, usage, edit, run } = usePolicy();
  return (
    <>
      <article>
        <button disabled={busy} onClick={() => void run("settings")}>
          Reload policy and usage
        </button>
        <button disabled={busy} onClick={() => void run("disable")}>
          Emergency shutdown
        </button>
      </article>
      <p role="status">{busy ? "Checking policy…" : message}</p>
      {info && policy && (
        <>
          <article>
            <div>
              <h3>
                {info.available ? info.connection : "Integration unavailable"}
              </h3>
              <p>
                {info.reason} · Policy {info.revision}
              </p>
              {info.discovery?.httpStatus && (
                <p>
                  Model discovery · HTTP {info.discovery.httpStatus} ·{" "}
                  {info.discovery.category?.replaceAll("_", " ") ??
                    (info.discovery.modelListed
                      ? "Supported model listed"
                      : "Supported model absent")}
                </p>
              )}
              <small>
                {info.supported.join(", ")}
                {info.checked && " · Checked " + info.checked}
              </small>
            </div>
            <button
              disabled={busy || !info.available}
              onClick={() => void run("test")}
            >
              Check model list
            </button>
          </article>
          <form
            className="ec-policy"
            onSubmit={(event) => {
              event.preventDefault();
              ask(true);
            }}
          >
            <label>
              Model ID
              <input
                required
                maxLength={78}
                value={policy.model}
                onChange={(e) => edit({ ...policy, model: e.target.value })}
              />
            </label>
            {info.models.length > 0 && (
              <Choice
                label="Discovered models"
                options={Object.fromEntries(
                  info.models.map((id) => [
                    id,
                    id +
                      (info.supported.includes(id)
                        ? " · Supported"
                        : " · Unverified"),
                  ]),
                )}
                value={policy.model}
                select={(model) => edit({ ...policy, model })}
              />
            )}
            <div className="ec-admin-form">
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
            <div className="ec-admin-form">
              {(["cache", "enabled", "automatic"] as const).map((k) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={policy[k]}
                    disabled={k !== "cache" && !policy[k]}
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
      {confirm && policy && (
        <Dialog
          title="Save model policy?"
          closeLabel="Cancel"
          close={() => ask(false)}
        >
          <p>
            Apply {policy.model} to this environment with a daily limit of{" "}
            {money(policy.globalMicros * 1000)} globally and{" "}
            {money(policy.codeMicros * 1000)} per code. Existing reservations
            remain in effect.
          </p>
          <button
            disabled={busy}
            onClick={() => {
              ask(false);
              void run("save");
            }}
          >
            Confirm policy
          </button>
        </Dialog>
      )}
      {usage && (
        <section>
          <h3>Usage today · UTC</h3>
          {[usage.total, ...usage.codes].map((row, index) => (
            <article key={row.owner ?? "total"}>
              <strong>{index ? "Participant " + index : "Global"}</strong>
              <div>
                {row.requests} requests · {row.inputs} input and {row.outputs}{" "}
                output tokens
                <p>
                  {money(row.held)} reserved · {money(row.spent)} spent ·{" "}
                  {row.unresolved} unresolved
                </p>
              </div>
            </article>
          ))}
          <p>
            Unresolved costs stay reserved across daily resets until reviewed.
          </p>
        </section>
      )}
    </>
  );
}
