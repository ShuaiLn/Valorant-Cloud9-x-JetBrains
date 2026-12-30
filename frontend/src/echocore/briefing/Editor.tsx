import { FindingStatus } from "../findings/List";
import { useMemo, useContext, useState, useRef, type ReactNode } from "react";
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  NotebookPen,
  Bookmark,
} from "lucide-react";
import { Context, FindingLink } from "../findings/List";
import { move, refresh, remove, type Entry } from "./draft";
import "./editor.css";

export function Tools({
  index,
  count,
  change,
  children,
}: {
  index: number;
  count: number;
  change: (to: number | null) => void;
  children?: ReactNode;
}) {
  return (
    <div
      className="ec-edit-tools"
      data-glass="control"
      role="group"
      aria-label={"Edit item " + (index + 1)}
    >
      {children}
      <button
        aria-label="Move up"
        disabled={!index}
        onClick={() => change(index - 1)}
      >
        <ArrowUp />
      </button>
      <button
        aria-label="Move down"
        disabled={index + 1 >= count}
        onClick={() => change(index + 1)}
      >
        <ArrowDown />
      </button>
      <button aria-label="Remove item" onClick={() => change(null)}>
        <Trash2 />
      </button>
    </div>
  );
}

export function Editor({
  children,
  renderReport,
  footer,
}: {
  children: ReactNode;
  renderReport: (entry: Entry) => ReactNode;
  footer: ReactNode;
}) {
  const state = useContext(Context)!;
  const { current, draft, edit, focus, reconcile, rows } = state;
  const [review, show] = useState("");
  const body = useRef<HTMLDivElement>(null);
  const [status, tell] = useState("");
  const ready = current?.final && current.next == null;
  const proposal = reconcile && ready ? refresh(draft, current) : undefined;
  const update = (x: Entry, patch: Partial<Entry>) =>
    edit({
      ...draft,
      dirty: true,
      items: draft.items.map((y) => (y === x ? { ...x, ...patch } : y)),
    });
  function visit(i: number, field = false) {
    requestAnimationFrame(() => {
      const target =
        body.current?.querySelectorAll<HTMLElement>(".ec-draft-item")[i];
      const element = field ? target?.querySelector("textarea") : target;
      (element ?? document.getElementById("add-coach-note"))?.focus({
        preventScroll: true,
      });
      element?.scrollIntoView({ block: "center" });
    });
  }
  function change(x: Entry, i: number, to: number | null) {
    if (to === null) {
      edit(remove(draft, x));
      visit(Math.min(i, draft.items.length - 2));
      tell("Item removed.");
    } else {
      const items = move(draft.items, i, to);
      items[to] = { ...x, moved: true };
      edit({ ...draft, items, dirty: true });
      visit(to);
      tell("Moved to position " + (to + 1) + ".");
    }
  }
  const lookup = useMemo(
    () => new Map(rows.map((row) => [row.id, row])),
    [rows],
  );
  const label = (x: Entry) =>
    x.report
      ? "Report evidence"
      : x.counter
        ? "Operator counter"
        : x.comparison
          ? "Comparison"
          : x.row
            ? x.manual
              ? "Bookmark"
              : "Finding"
            : "Coaching note";
  return (
    <div className="ec-paper">
      <nav aria-label="Briefing outline">
        <h3>Outline</h3>
        {draft.items.map((x, i) => (
          <button key={x.id} onClick={() => visit(i)}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <span className="ec-outline-label">
              {x.note?.trim().split("\n")[0] || x.row?.sentence || label(x)}
            </span>
          </button>
        ))}
        <button
          onClick={() => {
            const summary = document.getElementById("report-library");
            summary?.closest("details")?.setAttribute("open", "");
            summary?.focus();
            summary?.scrollIntoView({ block: "center" });
          }}
        >
          Reports
        </button>
        <button
          onClick={() => document.getElementById("print-review")?.focus()}
        >
          Print & export
        </button>
      </nav>
      <div className="ec-manuscript">
        <small className="eyebrow">
          Match preparation · {focus.replaceAll("_", " ")}
        </small>
        <h2>Coach Briefing</h2>
        <div className="ec-edit-actions">
          <button
            id="add-coach-note"
            onClick={() => {
              edit({
                ...draft,
                dirty: true,
                items: [...draft.items, { id: crypto.randomUUID(), note: "" }],
              });
              visit(draft.items.length, true);
            }}
          >
            Add coaching note
          </button>
          {reconcile && (
            <button
              disabled={!proposal}
              onClick={() => show(current?.revision ?? "")}
            >
              Review new recommendations
            </button>
          )}
        </div>
        <FindingStatus />
        {proposal && review === current?.revision && (
          <section aria-label="Recommendation changes">
            <h3>Proposed changes</h3>
            {draft.items.map(
              (x, i) =>
                (x.id !== proposal.items[i]?.id ||
                  x.row?.score !== proposal.items[i]?.row?.score) && (
                  <p key={x.id}>
                    {x.row?.sentence} {x.row?.score} →{" "}
                    {proposal.items[i]?.row?.sentence ??
                      "Remove from automatic selection"}{" "}
                    {proposal.items[i]?.row?.score}
                  </p>
                ),
            )}
            <p>Keep bookmarks, edited items and removals in place.</p>
            <button
              onClick={() => {
                edit({ ...proposal, dirty: true });
                show("");
              }}
            >
              Refresh automatic findings
            </button>
            <button onClick={() => show("")}>Cancel</button>
          </section>
        )}
        <div role="status" className="sr-only">
          {status}
        </div>
        <div className="ec-findings" aria-label="Briefing findings" ref={body}>
          {!draft.items.length && (
            <p>Add a note or choose a finding in Analysis to begin.</p>
          )}
          {draft.items.map((x, i) => {
            const row =
              lookup.get(x.id) ?? (!reconcile && !ready ? x.row : undefined);
            const changed =
              x.row && row && x.row.score !== null && row.score === null;
            return (
              <section
                key={x.id}
                className="ec-draft-item"
                aria-label={label(x) + " " + (i + 1)}
                tabIndex={-1}
              >
                {x.report && renderReport(x)}
                {x.counter &&
                  (current?.final &&
                  x.evidence?.revision === current.revision &&
                  x.evidence.until > Date.now() ? (
                    <>
                      <strong>Operator counter · Preparation hypothesis</strong>
                      <p>{x.counter.text}</p>
                      {x.counter.rounds.map((m, j) => (
                        <button
                          key={j}
                          onClick={() => state.jump(m, x.counter!.team)}
                        >
                          {m.sid} · {m.mapId} · R{m.round}
                        </button>
                      ))}
                    </>
                  ) : (
                    <p>Counter evidence unavailable in this scope.</p>
                  ))}
                {x.comparison && current?.final && (
                  <>
                    <small>Historical comparison · Exploratory</small>
                    <p>{x.comparison.text}</p>
                    <button
                      onClick={() =>
                        state.jump(x.comparison!.moment, x.comparison!.team)
                      }
                    >
                      View earlier round
                    </button>
                  </>
                )}
                {x.row && (
                  <>
                    {x.manual && (
                      <small>
                        <Bookmark size={13} /> Selected evidence
                      </small>
                    )}
                    {row && current?.final ? (
                      <FindingLink
                        row={row}
                        revision={current.revision}
                        saved={x.evidence}
                      />
                    ) : (
                      <p>Evidence unavailable in this ranking.</p>
                    )}
                    {row && current?.final && x.evidence && (
                      <small>{x.evidence.qualifier}.</small>
                    )}
                    {changed && (
                      <button onClick={() => state.add(row)}>
                        Keep as unscored observation
                      </button>
                    )}
                    {row && x.hypothesis && (
                      <p>
                        <strong>
                          Counter-Strategy · Preparation hypothesis
                        </strong>
                        <br />
                        {x.hypothesis}
                      </p>
                    )}
                  </>
                )}
                {x.note !== undefined && (!x.row || row) && (
                  <label>
                    Coaching note
                    <textarea
                      maxLength={2000}
                      rows={3}
                      value={x.note}
                      onChange={(e) => update(x, { note: e.target.value })}
                    />
                  </label>
                )}
                <Tools
                  index={i}
                  count={draft.items.length}
                  change={(to) => change(x, i, to)}
                >
                  {x.note === undefined && (
                    <button
                      aria-label="Annotate finding"
                      onClick={() => {
                        update(x, { note: "" });
                        visit(i, true);
                      }}
                    >
                      <NotebookPen />
                    </button>
                  )}
                </Tools>
              </section>
            );
          })}
        </div>
        {!!draft.removed.length && (
          <details>
            <summary>Removed findings · {draft.removed.length}</summary>
            {draft.removed.map((x) => {
              const row = lookup.get(x.id) ?? (!reconcile ? x.row : undefined);
              return row ? (
                <p key={x.id}>
                  {row.sentence}{" "}
                  <button onClick={() => state.add(row)}>Add back</button>
                </p>
              ) : null;
            })}
          </details>
        )}
        {children}
        <h3>Limitations</h3>
        <p>
          Reference scores prioritize the selected history. They do not estimate
          wins or establish causes. Review coverage and counterexamples in each
          finding. Coaching notes and preparation hypotheses are separate from
          observations.
        </p>
        <footer id="print-review" tabIndex={-1}>
          {footer}
        </footer>
      </div>
    </div>
  );
}
