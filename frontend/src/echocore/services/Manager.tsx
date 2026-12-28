import { EvidenceButton } from "../workspace/EvidenceLink";
import { Picker } from "../design-system/Picker";
import { useRef, useState } from "react";
import type { Selection } from "../selection/state";
import {
  jobStatus,
  type Job,
  type Match,
  type useUpdates,
} from "../services/updates";
import { routeRequest } from "./transport";
import { activeJob, useAction, evidence, frozen } from "./activity";
import { Dialog } from "../design-system/controls";

type Feed = ReturnType<typeof useUpdates>;
type Props = {
  selection: Selection;
  feed: Feed;
  selected: string;
  select: (id: string) => void;
};

export function Manager({ selection, feed, selected, select }: Props) {
  const { scope } = selection,
    { jobs } = feed;
  const job = activeJob(jobs, selected, scope?.id);
  const identity = JSON.stringify([scope?.id, selection.device.query]);
  const submit = useAction(identity);
  const eligible =
    scope &&
    Object.values(scope.teams).some((t) =>
      Object.values(t.modules).some((m) => m.selected.length),
    );
  return (
    <>
      <div className="ec-line">
        <div>
          <h2>Server · Advanced analysis</h2>
          {scope ? (
            <>
              <p>{scope.request.modules.join(" · ")}</p>
              <a href="#settings/data">Review coverage</a>
            </>
          ) : (
            <p>
              <a href="#selection">Choose a sample</a> to start a server job.
              Private GRID history stays on this device.
            </p>
          )}
        </div>
        {scope && (
          <button
            className="primary"
            disabled={!eligible || submit.busy}
            onClick={() => {
              if (feed.submission.current?.scope !== scope.id)
                feed.submission.current = {
                  scope: scope.id,
                  key: crypto.randomUUID(),
                };
              const request_key = feed.submission.current.key;
              submit.start(
                "Submitting analysis…",
                async () => {
                  const created = await routeRequest({
                    origin: "server",
                    command: "submit",
                    input: { id: scope.id, key: request_key },
                  });
                  if (feed.submission.current?.key === request_key)
                    feed.submission.current = undefined;
                  void feed.changed();
                  return () => select(created.id);
                },
                true,
              );
            }}
          >
            Run Advanced Analysis
          </button>
        )}
        {submit.status}
      </div>
      <div className="ec-line">
        <h2>Saved work</h2>
        {job && (
          <label>
            Analysis history
            <Picker
              value={job.id}
              choose={(picked, position) => select(picked)}
            >
              {jobs.map((j, i) => (
                <option key={j.id} value={j.id}>
                  {j.scope_id ? "Analysis" : "Reference"} {i + 1} ·{" "}
                  {jobStatus(j.state)}
                </option>
              ))}
            </Picker>
          </label>
        )}
        <button onClick={() => void feed.refresh(true)}>Refresh history</button>
      </div>
      {!feed.loaded ? (
        <p role="status">
          {feed.offline ? "History unavailable." : "Checking saved work…"}
        </p>
      ) : job ? (
        <Progress key={job.id + identity} {...{ selection, job, feed }} />
      ) : (
        <p>No analysis history yet.</p>
      )}
    </>
  );
}

function Progress({
  selection,
  job,
  feed,
}: {
  selection: Selection;
  job: Job;
  feed: Feed;
}) {
  const restore = useAction(job.id + job.changed);

  if (job.label === "Source unavailable")
    return (
      <p role="status">
        Source unavailable. Check permissions in{" "}
        <a href="#settings/data">Data</a>.
      </p>
    );
  return (
    <>
      <div className="ec-line ec-progress">
        <strong aria-live="polite" aria-atomic="true">
          {jobStatus(job.state)}
          {job.total != null &&
            " · " + job.completed + " of " + job.total + " steps saved"}
        </strong>
        {job.state === "PARTIALLY_COMPLETED" && (
          <span className="ec-caution">
            Some results are missing. Review sample coverage.
          </span>
        )}
        <Recovery job={job} feed={feed} />
        {job.total != null && job.total > 0 && (
          <progress
            aria-label="Saved steps"
            value={job.completed ?? 0}
            max={job.total}
          />
        )}
        {job.state === "PAUSED_BUDGET" && (
          <p>
            Budget pause · Saved results remain available. Processing resumes
            when capacity returns.{" "}
            <button onClick={() => void feed.refresh(true)}>
              Check progress
            </button>
          </p>
        )}
        {job.scope_id && job.scope_id !== selection.scope?.id && (
          <div>
            This job uses a different sample.{" "}
            <button
              disabled={restore.busy}
              onClick={() =>
                restore.start(
                  "Checking the original sample…",
                  async (signal) => {
                    const scope = await frozen(job, signal);
                    return () => selection.setScope(scope);
                  },
                )
              }
            >
              Restore job selection
            </button>
            {restore.status}
          </div>
        )}
      </div>
      {!!job.samples?.length && (
        <details>
          <summary>Sample coverage</summary>
          {job.samples.map((s) => (
            <p key={s.team + "/" + s.module}>
              {selection.catalog?.teams.find((t) => t.id === s.team)?.name ??
                "Selected team"}{" "}
              · {s.module} · {s.eligible}/{s.requested} eligible{" "}
              {s.eligible < s.requested &&
                " · " + s.selected + " selected · " + s.reason}
            </p>
          ))}
        </details>
      )}
      {job.matches?.length ? (
        <div className="ec-ledger">
          <h3>Match progress</h3>
          <div aria-hidden="true" className="ec-columns">
            <span>Series and source</span>
            <span>Maps and rounds</span>
            <span>Saved work</span>
            <span>Evidence</span>
          </div>
          {job.matches.map((m) => (
            <ResultLine key={m.step} job={job} row={m} feed={feed} />
          ))}
        </div>
      ) : (
        job.result?.matches?.map((m) => (
          <p key={m.id}>
            {m.teams.join(" vs ")} · {m.rounds} rounds · {m.wins.join(" / ")}{" "}
            wins
          </p>
        ))
      )}
    </>
  );
}

function Measures({ row }: { row: Match }) {
  const r = row.result;
  return (
    <>
      {r?.maps?.map((map, i) => (
        <div key={i}>
          {map.map} · {map.rounds} rounds{" "}
          {map.wins && " · " + map.wins.join(" / ") + " wins"}
          {map.roundWinsByTeam && (
            <small>
              Recorded team wins ·{" "}
              {Object.values(map.roundWinsByTeam).join(" and ")}
            </small>
          )}
          {map.observations && (
            <small>
              {Object.entries(map.observations)
                .map(([k, n]) => k + " " + n)
                .join(" · ")}
            </small>
          )}
        </div>
      )) ??
        r?.scores?.map((v) => v ?? "Unknown").join(" / ") ??
        "No recorded score"}
      {Object.entries(row.missing ?? {}).map(([k, v]) => (
        <small key={k}>
          {k} · {v}
        </small>
      ))}
      {Object.entries(r?.dependencies ?? {}).map(([k, v]) => (
        <small key={k}>
          {k} ·{" "}
          {v.missing.length ? "Missing " + v.missing.join(", ") : "Complete"}
        </small>
      ))}
    </>
  );
}

function Recovery({ job, feed }: { job: Job; feed: Feed }) {
  const update = useAction(job.id + job.changed);
  return (
    <>
      {job.actions
        .filter((a) => a === "cancel" || a === "retry")
        .map((action) => (
          <button
            key={action}
            disabled={update.busy}
            onClick={() =>
              update.start(
                action === "cancel"
                  ? "Requesting cancellation…"
                  : "Resuming unfinished steps…",
                async () => {
                  await routeRequest({
                    origin: "server",
                    command: action,
                    input: { id: job.id, revision: job.revision },
                  });
                  await feed.changed();
                },
                true,
              )
            }
          >
            {action === "cancel" ? "Cancel job" : "Retry unfinished work"}
          </button>
        ))}
      {update.status}
    </>
  );
}

function ResultLine({ job, row, feed }: { job: Job; row: Match; feed: Feed }) {
  const revision = JSON.stringify([job.changed, job.revision, row.step]);
  const read = useAction(revision);
  const [detail, show] = useState<{ revision: string; data: Match }>();
  const origin = useRef<HTMLButtonElement>(null);
  const close = () => {
    show(undefined);
    origin.current?.focus({ preventScroll: true });
  };
  const cache = row.result?.cache;
  return (
    <article className="ec-result">
      <div>
        <strong>{row.names.join(" vs ")}</strong>
        <small>
          {row.source} · {row.date}
        </small>
      </div>
      <div>
        <Measures row={row} />
      </div>
      <div>
        {jobStatus(row.state)}
        <small>
          {cache
            ? cache.reused + " reused · " + cache.processed + " processed"
            : "Reuse unknown"}
        </small>
      </div>
      {row.result && (
        <div>
          <button
            ref={origin}
            aria-haspopup="dialog"
            aria-disabled={read.busy}
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              read.start("Checking evidence…", async (signal) => {
                const data = await evidence(job, row, signal);
                return () => {
                  if (
                    origin.current?.parentElement?.contains(
                      document.activeElement,
                    )
                  )
                    show({ revision, data });
                };
              });
            }}
          >
            Inspect evidence
          </button>
          {read.status}
        </div>
      )}
      {detail?.revision === revision && (
        <Dialog
          title={detail.data.names.join(" vs ")}
          close={close}
          closeLabel="Return to saved work"
        >
          <p>
            {detail.data.source} · {detail.data.date}
          </p>
          <Measures row={detail.data} />
          <EvidenceButton
            title="Analysis Manager"
            identity={revision}
            load={(signal) => evidence(job, detail.data, signal)}
            render={(checked) => (
              <>
                <strong>{checked.names.join(" vs ")}</strong>
                <small>
                  {checked.source} · {checked.date}
                </small>
                <p>
                  {jobStatus(job.state)}
                  {job.total != null &&
                    " · " + job.completed + " of " + job.total + " steps saved"}
                </p>
                <Measures row={checked} />
                <Recovery job={job} feed={feed} />
                <button onClick={() => void feed.refresh(true)}>
                  Check progress
                </button>
              </>
            )}
          >
            Source record
          </EvidenceButton>
        </Dialog>
      )}
    </article>
  );
}
