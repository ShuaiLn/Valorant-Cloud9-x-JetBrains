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
type Work = { job: string; id?: string; expires?: string; cached?: boolean };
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
                      {m.date} · {m.teams.join(" vs ")} · {m.series} ·{" "}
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
        <a href="#analysis/lab">Open What-If Lab</a>
      </p>
    </details>
  );
}
export function Reports({
  scope,
  jobs,
  device,
  restore,
  changed,
}: {
  restore: (scope: Scope) => void;
  changed: () => Promise<void>;
  scope?: Scope;
  jobs: Job[];
  device: boolean;
}) {
  const [versions, list] = useState<Version[]>([]),
    [recent, remember] = useState<{ scope: string; created: string }[]>([]),
    [report, save] = useState<Report>(),
    [kind, choose] = useState("scouting"),
    [focus, rank] = useState("General"),
    [module, pick] = useState(scope?.request.modules[0]),
    [busy, wait] = useState(false),
    [message, tell] = useState(""),
    [brief, toggle] = useState(false),
    [paper, size] = useState("A4"),
    [include, mark] = useState<string[]>([]),
    [work, track] = useState<Work>(),
    [practice, attach] = useState(false),
    [synthetic, exercise] = useState(false),
    [map, filter] = useState("");
  const allowed = scope?.request.teams.every((t) => t.startsWith("vct:"));
  const path = "/reports/" + report?.id;
  const refresh = () => {
    if (scope && allowed)
      void get<Version[]>("/reports?scopeId=" + scope.id)
        .then(list)
        .catch((e) => tell(error(e)));
  };
  useEffect(refresh, [scope?.id]);
  useEffect(() => {
    if (!scope && !device)
      void get<{ scope: string; created: string }[]>("/reports/recent")
        .then(remember)
        .catch((e) => tell(error(e)));
  }, [scope?.id, device]);
  const job = jobs.find((j) => j.id === work?.job);
  async function load(id?: string) {
    wait(true);
    tell("");
    track(undefined);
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
      if (r.scopeId !== scope?.id) throw Error();
      exercise(r.module === "Synthetic");
      choose(r.kind);
      rank(r.focus);
      if (r.module !== "Synthetic") pick(r.module);
      attach(r.sections.some((s) => s.category === "Preparation"));
      save(r);
      mark(r.printable);
      toggle(false);
      filter("");
      refresh();
    } catch (e) {
      save(undefined);
      tell(error(e));
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    if (!work || !report) return;
    if (!work.id && (work.cached || job?.state === "COMPLETED"))
      void load(report.id);
    if (job && ["FAILED", "CANCELLED"].includes(job.state)) {
      tell(
        "Work stopped. Check rights and capacity. Eligible HTML remains available.",
      );
      track(undefined);
    }
  }, [job?.state, work?.job]);
  async function submit(pdf: boolean) {
    if (!report) return;
    const event = report.sections.find((s) => s.event)?.event;
    if (!pdf && report.kind === "death" && !event) return;
    wait(true);
    tell("");
    try {
      track(
        await get<Work>(
          pdf
            ? path + "/exports"
            : event
              ? "/deaths/" + encodeURIComponent(event) + "/explain"
              : "/reports/generate",
          undefined,
          pdf
            ? {
                versionId: report.id,
                paper,
                format: "PDF",
                locale: "en",
                sectionIds: include,
              }
            : {
                versionId: report.id,
                confirm: true,
                revision: report.revision,
              },
        ),
      );
      void changed();
    } catch (e) {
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
  const pending = busy || (!!work && job?.state !== "COMPLETED");
  return (
    <section aria-label="Scouting reports" className="ec-briefing">
      <small className="eyebrow">Scouting / Match preparation</small>
      <h2>Saved reports</h2>
      <ScenarioBrief jobs={jobs} />
      <PracticePanel brief />
      {!scope && !device && recent.length > 0 && (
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
                  restore(await get<Scope>("/scopes/" + x.scope));
                } catch (e) {
                  tell(error(e));
                  wait(false);
                }
              }}
            >
              Restore sample · {x.created.slice(0, 16)}
            </button>
          ))}
        </details>
      )}
      {!scope && message && <p role="status">{message}</p>}
      {device && (
        <p>
          Private history stays on this device. Use the scouting notebook below
          for player, equipment, utility and opponent analysis. AI and export
          are unavailable for that evidence.
        </p>
      )}
      {!allowed || !scope ? (
        <p>
          {device
            ? "The server report is separate."
            : "Choose a VCT Reference sample for a saved report or open permitted device history."}{" "}
          <a href="#selection">Team Explorer</a>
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
                track(undefined);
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
                {synthetic && <option value="death">Death explanation</option>}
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
              <Picker value={focus} choose={(picked, position) => rank(picked)}>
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
                <option value="">Choose a version</option>
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.synthetic ? "Synthetic · " : ""}
                    {v.kind} · {v.focus} · {v.created.slice(0, 16)} · version{" "}
                    {versions.indexOf(v) + 1}
                  </option>
                ))}
              </Picker>
            </label>
          )}
          <p role="status">
            {busy
              ? "Working…"
              : message || job?.label || (work ? "Waiting for worker" : "")}
          </p>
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
                  Coach Briefing Mode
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
              <div className="record">
                <button
                  disabled={pending || !!report.reason}
                  onClick={() => submit(false)}
                >
                  {report.kind === "death"
                    ? "Generate AI death explanation"
                    : report.kind === "counter"
                      ? "Generate AI counter-strategy"
                      : "Generate AI interpretation"}
                </button>
                <span>
                  {report.reason ||
                    "Explicit request uses the administrator’s budget."}
                </span>
              </div>
              <details>
                <summary>Print and PDF · {include.length} selected</summary>
                <p>
                  {report.sections.length - report.printable.length} sections
                  excluded by permission. Match display does not grant
                  redistribution. Previously saved copies cannot be recalled.
                </p>
                {report.printable.length ? (
                  <>
                    {report.sections
                      .filter((s) => report.printable.includes(s.id))
                      .map((s) => (
                        <label key={s.id}>
                          <input
                            type="checkbox"
                            checked={include.includes(s.id)}
                            onChange={(e) =>
                              mark(
                                e.target.checked
                                  ? [...include, s.id]
                                  : include.filter((id) => id !== s.id),
                              )
                            }
                          />
                          {s.map} · {s.side} · {s.subject}
                        </label>
                      ))}
                    <div className="record">
                      <label>
                        Paper
                        <Picker
                          value={paper}
                          choose={(picked, position) => size(picked)}
                        >
                          <option>A4</option>
                          <option>Letter</option>
                        </Picker>
                      </label>
                      {include.length > 0 && (
                        <a
                          target="_blank"
                          rel="noreferrer"
                          href={
                            "/api/v1" +
                            path +
                            "/print?version=" +
                            report.id +
                            "&paper=" +
                            paper +
                            "&sections=" +
                            include.join(".")
                          }
                        >
                          Open authorized print view
                        </a>
                      )}
                      <button
                        disabled={pending || !include.length}
                        onClick={() => submit(true)}
                      >
                        Prepare PDF
                      </button>
                      {work?.id && job?.state === "COMPLETED" && (
                        <a
                          href={"/api/v1/exports/" + work.id}
                          download="EchoCore-coach.pdf"
                          onClick={() =>
                            setTimeout(() => track(undefined), 250)
                          }
                        >
                          Download once · expires {work.expires?.slice(11, 19)}{" "}
                          UTC
                        </a>
                      )}
                    </div>
                  </>
                ) : (
                  <p>
                    No eligible sections. A separate practice guide can be
                    included during assembly.
                  </p>
                )}
              </details>
              {items.map((s) => (
                <Finding
                  s={s}
                  key={s.id}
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
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
