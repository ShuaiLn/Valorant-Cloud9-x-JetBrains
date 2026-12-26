import { purge } from "../briefing/draft";
import { Context } from "../findings/List";
import { useContext } from "react";
import { Editor } from "../briefing/Editor";
import { Review } from "../briefing/Review";
import { Picker } from "../design-system/Picker";
import { interpretation, sources } from "../design-system/content";
import { useEffect, useRef, useState } from "react";
import { get } from "../../api";
import type { Scope } from "../selection/state";
import type { Job } from "../services/updates";

type Section = {
  id: string;
  source: string;
  subject: string;
  side: string;
  map: string;
  metric: string;
  value: string;
  breakdown?: Record<string, { wins: number; total: number }>;
  period: string;
  category: string;
  trigger: string;
  response: string;
  contingency: string;
  risk: string;
  limitation: string;
  recurrence: number;
  support: string[];
  contrary: string[];
  model?: string;
  interpretation?: string;
  event?: string;
};
type Version = {
  id: string;
  created: string;
  kind: string;
  focus: string;
  synthetic?: boolean;
};
type Report = Version & {
  expires: string;
  teams: string[];
  brief: string[];
  module: string;
  scopeId: string;
  sections: Section[];
  refs: Record<
    string,
    { teams: string[]; series: string; date: string; version: string }
  >;
  printable: string[];
  reason: string;
  cached: boolean;
  gaps: string[];
  revision: number;
};

const error = (e: unknown) =>
  ({
    "403": "Permission unavailable. No copy or interpretation was issued.",
    "410": "Evidence has changed or expired. Review the selection.",
    "429": "Budget or request limit reached. Check usage before trying again.",
    "413": "Too much evidence. Select fewer sections.",
    "503": "Service unavailable. Use the authorized print view if eligible.",
    "409": "Policy changed or billing is unresolved. Check the saved report.",
  })[e instanceof Error ? e.message : ""] ??
  "Unable to open this version. Check access and retry.";

function Finding({ s, r, open }: { s: Section; r: Report; open?: () => void }) {
  const [evidence, show] = useState(false),
    back = useRef<HTMLButtonElement>(null),
    panel = useRef<HTMLDivElement>(null);
  const close = () => {
    show(false);
    back.current?.focus();
  };
  useEffect(() => {
    if (evidence) panel.current?.focus();
  }, [evidence]);
  return (
    <article id={"finding-" + r.sections.indexOf(s)} tabIndex={-1}>
      <small className="eyebrow">
        {s.map} / {s.side} preparation
      </small>
      <h4>{s.subject}</h4>
      <p className="finding">
        {s.metric} · {s.value}
      </p>
      <p>
        {s.category} · {s.period} · {sources.get(s.source) ?? s.source}
      </p>
      <p>
        <strong>Trigger</strong> · {s.trigger}
      </p>
      <p>
        <strong>Response</strong> · {s.response}
      </p>
      <p>
        <strong>Contingency</strong> · {s.contingency}
      </p>
      <p>
        <strong>Risk</strong> · {s.risk}
      </p>
      <p>{s.limitation}</p>
      {interpretation(s.interpretation) && (
        <p className="evidence">
          Cached AI interpretation · {s.model} · {s.interpretation}
        </p>
      )}
      {(s.category === "Observed" || s.category === "Synthetic") && (
        <div className="record">
          <button
            ref={back}
            aria-expanded={evidence}
            onClick={() => show(!evidence)}
          >
            Evidence · {s.support.length} supporting / {s.contrary.length} mixed
            or contrary
          </button>
          {open && <button onClick={open}>Open full finding</button>}
        </div>
      )}
      {evidence && (
        <div
          className="evidence"
          tabIndex={-1}
          ref={panel}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
        >
          {(
            [
              ["Supporting", s.support],
              ["Mixed or contrary", s.contrary],
            ] as const
          ).map(([title, ids]) => (
            <section key={title}>
              <strong>{title}</strong>
              {ids.length ? (
                ids.map((key) => {
                  const m = r.refs[key];
                  const split = s.breakdown?.[key];
                  return (
                    <p key={key}>
                      {m.date} · {m.teams.join(" vs ")}
                      {split && (
                        <strong>
                          {" "}
                          · {split.wins}/{split.total} rounds won on {s.map}
                        </strong>
                      )}
                    </p>
                  );
                })
              ) : (
                <p>None in this sample</p>
              )}
            </section>
          ))}
          {s.category !== "Synthetic" && (
            <a href="#analysis/team">Compare team statistics</a>
          )}{" "}
          <button onClick={close}>Return to finding</button>
        </div>
      )}
    </article>
  );
}

import { PracticePanel } from "../workspace/Exercises";
function ScenarioBrief({ jobs }: { jobs: Job[] }) {
  const [summary, show] = useState<{
    version: string;
    body: string;
    limits: string;
    trigger: string;
  } | null>(null);
  const [message, note] = useState("");
  const ready = jobs.filter((j) => "scenario" in j && j.state === "COMPLETED");
  return (
    <details>
      <summary>What-If briefing · manual exercises</summary>
      <p>
        Only timing assumptions appear here. Historical export and generated
        interpretations are unavailable.
      </p>
      {ready.map((job) => (
        <button
          key={job.id}
          onClick={async () => {
            show(null);
            try {
              show(await get("/simulations/" + job.id + "/briefing"));
              note("");
            } catch {
              note("This exercise is no longer available.");
            }
          }}
        >
          Review exercise {ready.indexOf(job) + 1}
        </button>
      ))}
      {message && <p role="alert">{message}</p>}
      {summary && (
        <article>
          <h3>Manual exercise</h3>
          <p>{summary.trigger}</p>
          <p>{summary.body}</p>
          <small>{summary.limits}</small>
        </article>
      )}
      <p>
        <a href="#analysis/replay">Select a paused replay for What-If</a>
      </p>
    </details>
  );
}
export function Reports({
  scope,
  jobs,
  device,
  changed,
}: {
  changed: () => Promise<void>;
  scope?: Scope;
  jobs: Job[];
  device: boolean;
}) {
  const { draft, edit } = useContext(Context)!;
  const [versions, list] = useState<Version[]>([]),
    [report, save] = useState<Report>(),
    [kind, choose] = useState("scouting"),
    [focus, rank] = useState("General"),
    [module, pick] = useState(scope?.request.modules[0]),
    [busy, wait] = useState(false),
    [message, tell] = useState(""),
    [brief, toggle] = useState(false),
    [practice, attach] = useState(true),
    [synthetic, exercise] = useState(false),
    [map, filter] = useState("");
  const allowed =
    !device && scope?.request.teams.every((t) => t.startsWith("vct:"));

  const stop = draft.items.reduce(
    (until, x) => Math.min(until, x.report?.expires ?? Infinity),
    report ? Date.parse(report.expires) : Infinity,
  );
  useEffect(() => {
    if (!Number.isFinite(stop)) return;
    const check = () => {
      const now = Date.now();
      if (now < stop) return;
      edit((d) => purge(d, now));
      if (report && Date.parse(report.expires) <= now) {
        save(undefined);
        tell("The saved report has expired.");
      }
    };
    const timer = setTimeout(check, Math.max(0, stop - Date.now() + 5));
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
    };
  }, [stop, report, edit]);
  const refresh = () => {
    if (scope && allowed)
      void get<Version[]>("/reports?scopeId=" + scope.id)
        .then(list)
        .catch((e) => tell(error(e)));
  };
  useEffect(refresh, [scope?.id]);
  async function load(id?: string) {
    wait(true);
    tell("");

    try {
      const r = await get<Report>(
        "/reports/" + (id ?? "assemble"),
        undefined,
        id
          ? undefined
          : {
              scopeId: scope?.id,
              kind,
              focus,
              module: synthetic ? undefined : module,
              practice,
              synthetic,
            },
      );
      if (r.scopeId !== scope?.id || !(Date.parse(r.expires) > Date.now()))
        throw Error("410");
      exercise(r.module === "Synthetic");
      choose(r.kind);
      rank(r.focus);
      if (r.module !== "Synthetic") pick(r.module);
      attach(r.sections.some((s) => s.category === "Preparation"));
      save(r);

      toggle(false);
      filter("");
      refresh();
      return r;
    } catch (e) {
      if (id && e instanceof Error && ["403", "404", "410"].includes(e.message))
        edit((d) => ({
          ...d,
          items: d.items.filter((x) => x.report?.version !== id),
        }));
      save(undefined);
      tell(error(e));
    } finally {
      wait(false);
    }
  }
  const items = report
    ? (brief
        ? report.brief.map((k) => report.sections.find((s) => s.id === k)!)
        : report.sections
      ).filter((s) => !map || s.map === map)
    : [];
  const pending = busy;
  const approved =
    report?.sections
      .filter(
        (s) =>
          s.category === "Preparation" &&
          report.printable.includes(s.id) &&
          /^guide-[012]$/.test(s.id),
      )
      .sort(
        (a, b) =>
          Number(b.side === report.focus) - Number(a.side === report.focus),
      ) ?? [];
  return (
    <Editor
      renderReport={(entry) => {
        const ref = entry.report!;
        const selected =
          report?.id === ref.version
            ? report.sections.find((x) => x.id === ref.section)
            : undefined;
        return (
          <>
            {selected && (
              <>
                <small>
                  Selected evidence · {selected.map} · {selected.period}
                </small>
                <p>
                  {selected.subject} · {selected.metric} · {selected.value}
                </p>
                <p>{selected.limitation}</p>
              </>
            )}
            <button
              disabled={busy}
              onClick={async () => {
                const current = selected ? report : await load(ref.version);
                const index = current?.sections.findIndex(
                  (x) => x.id === ref.section,
                );
                const library = document.getElementById("report-library");
                library?.closest("details")?.setAttribute("open", "");
                if (index == null || index < 0) {
                  library?.focus();
                  return;
                }
                filter("");
                toggle(false);
                requestAnimationFrame(() =>
                  document.getElementById("finding-" + index)?.focus(),
                );
              }}
            >
              {selected ? "Open report evidence" : "Reopen saved evidence"}
            </button>
          </>
        );
      }}
      footer={
        !device && report && !report.synthetic && approved.length ? (
          <Review
            key={report.id}
            versionId={report.id}
            sections={approved}
            jobs={jobs}
            changed={changed}
          />
        ) : (
          <p>
            {allowed && !device
              ? "Include a practice guide when assembling a report to enable print review."
              : "Screen only. No authorized printable sections in this selection."}
          </p>
        )
      }
    >
      <details className="ec-briefing">
        <summary id="report-library">Scouting reports</summary>
        {device || !allowed || !scope ? (
          <p>
            Choose a VCT Reference sample in <a href="#selection">Selection</a>{" "}
            for saved reports and printable practice guides.
          </p>
        ) : (
          <>
            <p>
              {synthetic
                ? "The exercise uses only fictional teams and events. It replaces all selected match data."
                : "Assemble a report from the selected sample."}{" "}
              No AI request is made.
            </p>
            <label>
              <input
                type="checkbox"
                checked={synthetic}
                onChange={(e) => {
                  exercise(e.target.checked);
                  if (kind === "death") choose("scouting");
                  save(undefined);
                }}
                disabled={pending}
              />{" "}
              Use a synthetic exercise
            </label>
            <div className="fields">
              <label>
                Report type
                <Picker
                  value={kind}
                  choose={(picked, position) => choose(picked)}
                >
                  <option value="scouting">Team scouting</option>
                  <option value="counter">Counter-strategy</option>
                  <option value="mistakes">Review losses</option>
                  <option value="player">Player evidence</option>
                  {synthetic && (
                    <option value="death">Death explanation</option>
                  )}
                </Picker>
              </label>
              <label>
                Sample
                <Picker
                  disabled={synthetic}
                  value={synthetic ? "Synthetic" : module}
                  choose={(picked, position) => pick(picked)}
                >
                  {synthetic && <option>Synthetic</option>}
                  {scope.request.modules.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </Picker>
              </label>
              <label>
                Coaching focus
                <Picker
                  value={focus}
                  choose={(picked, position) => rank(picked)}
                >
                  {["General", "Attack", "Defense"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </Picker>
              </label>
            </div>
            <div className="record">
              <label>
                <input
                  type="checkbox"
                  checked={practice}
                  onChange={(e) => attach(e.target.checked)}
                />{" "}
                Include printable practice guide (no match data)
              </label>
              <button disabled={pending} onClick={() => load()}>
                Assemble report
              </button>
            </div>
            {versions.length > 0 && (
              <label>
                Saved reports
                <Picker
                  disabled={pending}
                  value={report?.id ?? ""}
                  choose={(picked, position) => {
                    if (picked) void load(picked);
                  }}
                >
                  <option value="">Open saved report</option>
                  {versions.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.synthetic ? "Synthetic · " : ""}
                      {v.kind} · {v.focus} · {v.created.slice(0, 16)}
                    </option>
                  ))}
                </Picker>
              </label>
            )}
            <p role="status">{busy ? "Working…" : message}</p>
            {report && (
              <div key={report.id}>
                <h3>
                  {report.teams.join(" vs ")} · {report.kind}
                </h3>
                <p>
                  {report.cached ? "Cached" : "Saved"} · {report.module} ·{" "}
                  {report.focus} first ·{report.created.slice(0, 10)}
                </p>
                <div className="record">
                  <button aria-pressed={!brief} onClick={() => toggle(false)}>
                    Full report
                  </button>
                  <button
                    aria-pressed={brief}
                    onClick={() => {
                      toggle(true);
                      if (map === "Practice") filter("");
                    }}
                  >
                    Focus priorities
                  </button>
                  <label>
                    Map
                    <Picker
                      value={map}
                      choose={(picked, position) => filter(picked)}
                    >
                      <option value="">All maps</option>
                      {[...new Set(report.sections.map((s) => s.map))].map(
                        (x) => (
                          <option key={x}>{x}</option>
                        ),
                      )}
                    </Picker>
                  </label>
                </div>
                {brief && (
                  <p>
                    Up to three priorities per map. Ordered by focus, supporting
                    series and comparable effect. At least two supporting series
                    required.
                  </p>
                )}
                {!items.length && <p>Insufficient evidence for this view.</p>}
                {report.gaps.map((g) => (
                  <p key={g}>{g}</p>
                ))}
                {items.map((s) => (
                  <div key={s.id}>
                    <Finding
                      s={s}
                      r={report}
                      open={
                        brief
                          ? () => {
                              toggle(false);
                              requestAnimationFrame(() =>
                                document
                                  .getElementById(
                                    "finding-" + report.sections.indexOf(s),
                                  )
                                  ?.focus(),
                              );
                            }
                          : undefined
                      }
                    />
                    {s.category === "Observed" && (
                      <button
                        disabled={draft.items.some(
                          (x) =>
                            x.report?.version === report.id &&
                            x.report.section === s.id,
                        )}
                        onClick={() => {
                          const id = JSON.stringify([report.id, s.id]);
                          edit((d) =>
                            d.items.some((x) => x.id === id)
                              ? d
                              : {
                                  ...d,
                                  dirty: true,
                                  items: [
                                    ...d.items,
                                    {
                                      id,
                                      manual: true,
                                      report: {
                                        version: report.id,
                                        expires: Date.parse(report.expires),
                                        section: s.id,
                                      },
                                    },
                                  ],
                                },
                          );
                        }}
                      >
                        Include evidence in briefing
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </details>
      <ScenarioBrief jobs={jobs} />
      <PracticePanel brief />
    </Editor>
  );
}

// Restore a saved membership before entering the guarded briefing workspace.
export function SavedSamples({ restore }: { restore: (scope: Scope) => void }) {
  const [recent, remember] = useState<{ scope: string; created: string }[]>([]);
  const [message, tell] = useState("");
  const [busy, wait] = useState(false);
  const [control] = useState(() => new AbortController());
  useEffect(() => {
    void get<typeof recent>("/reports/recent", control.signal)
      .then(remember)
      .catch((e) => {
        if (!control.signal.aborted) tell(error(e));
      });
    return () => control.abort();
  }, [control]);
  return (
    <>
      <a href="#selection">Select teams</a>
      {recent.length > 0 && (
        <details open>
          <summary>Restore a saved sample</summary>
          <p>
            Restore the original Team Explorer selection, then choose a saved
            report.
          </p>
          {recent.map((x) => (
            <button
              key={x.scope}
              disabled={busy}
              onClick={async () => {
                wait(true);
                try {
                  const sample = await get<Scope>(
                    "/scopes/" + x.scope,
                    control.signal,
                  );
                  if (!control.signal.aborted && sample.id === x.scope)
                    restore(sample);
                } catch (e) {
                  tell(error(e));
                } finally {
                  wait(false);
                }
              }}
            >
              Restore sample · {x.created.slice(0, 16)}
            </button>
          ))}
        </details>
      )}
      {message && <p role="status">{message}</p>}
    </>
  );
}
