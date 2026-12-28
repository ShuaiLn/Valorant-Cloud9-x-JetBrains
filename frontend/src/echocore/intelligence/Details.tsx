import { replayTarget } from "../replay/identity";
import { useContext, useLayoutEffect, useRef, useState } from "react";
import { Context, FindingLink, type Inspection } from "../findings/List";
import { Dialog } from "../design-system/controls";
import type { Detail } from "../findings/merge";
import type { Moment } from "./model";
import { resolveFragment } from "../navigation/routes";
import "./intelligence.css";

export function destination(family: string) {
  switch (family) {
    case "trade":
    case "death":
      return 6;
    case "utility":
    case "sequence":
      return 3;
    case "loadout":
      return 5;
    case "operator":
      return 4;
    case "postplant":
    case "retake":
    case "spike":
      return 7;
    case "lineup":
      return 2;
    default:
      return 1;
  }
}
export function describe(m: Moment) {
  return [
    m.actor,
    m.item,
    m.target && "→ " + m.target,
    m.time,
    m.seconds != null && m.seconds.toFixed(2) + " s from live start",
    m.xy && "Actor XY " + m.xy.join(", "),
    m.gap && "Observation gap",
  ]
    .filter(Boolean)
    .join(" · ");
}
export function Details({ preview: p }: { preview: Inspection }) {
  const state = useContext(Context)!;
  const { data: d, row, revision } = p;
  const list = [...d.support, ...d.contrary];
  const index = p.index < 0 ? d.support.length - p.index - 1 : p.index;
  const selected = list[index];
  const m = selected.moments[p.related];
  const saved = state.ids.includes(row.id);
  const [failed, warn] = useState(false);
  const [busy, wait] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const latest = useRef(p);
  latest.current = p;
  useLayoutEffect(() => {
    const dialog = root.current!.closest("dialog")!;
    dialog.scrollTop = p.top;
    const evidence = dialog.querySelector(".ec-examples");
    if (evidence) {
      evidence.scrollTop = p.evidenceTop ?? 0;
      const selected = evidence.querySelector<HTMLElement>(
        '[aria-pressed="true"]',
      );
      if (selected && p.evidenceTop == null && p.index !== 0)
        evidence.scrollTop =
          selected.getBoundingClientRect().top -
          evidence.getBoundingClientRect().top;
    }
    if (p.focus != null)
      dialog
        .querySelectorAll("button")
        [p.focus]?.focus({ preventScroll: true });
  }, []);
  const close = () => {
    let original = p;
    while (original.parent) original = original.parent;
    original.close();
    if (history.state?.finding) history.back();
  };
  useLayoutEffect(() => {
    const pop = () => {
      if (!history.state?.finding) close();
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [p]);
  function analysis() {
    if (!m || !state.authorized()) return;
    const hash = location.hash;
    const dialog = root.current!.closest("dialog")!;
    const snapshot = {
      ...p,
      top: dialog.scrollTop,
      evidenceTop: dialog.querySelector(".ec-examples")?.scrollTop,
      focus: Array.from(dialog.querySelectorAll("button")).findIndex(
        (b) => b === document.activeElement,
      ),
    };
    const before = state.branch;
    const restoreOrigin = state.captureOrigin();
    state.inspect(undefined);
    state.navigate({
      tab: destination(d.family),
      revision,
      moment: m,
      query: {
        team: selected.team,
        sid: m.sid,
        mapId: m.mapId,
        side: d.family === "lineup" ? undefined : selected.side,
        player: selected.subject,
        family: d.family,
      },
      back: () => {
        if (!restoreOrigin()) return;
        state.navigate(before);
        if (location.hash !== hash) location.hash = hash;
        state.inspect(snapshot);
      },
    });
    if (["reports", "findings"].includes(resolveFragment(hash)))
      location.hash = "analysis/overview";
  }
  async function more() {
    if (busy || !state.authorized()) return;
    wait(true);
    warn(false);
    try {
      const next = await state.client!.call<Detail>("findings", {
        revision,
        focus: state.focus,
        id: row.id,
        offset: d.more,
      });
      if (
        next.revision !== revision ||
        !state.authorized() ||
        (next.more !== null && next.more <= d.more!)
      )
        throw Error("expired");
      if (root.current)
        state.inspect({
          ...latest.current,
          data: {
            ...d,
            more: next.more,
            links: [...d.links, ...next.links],
            support: [...d.support, ...next.support],
            contrary: [...d.contrary, ...next.contrary],
          },
        });
    } catch {
      warn(true);
    } finally {
      wait(false);
    }
  }
  const map = d.family === "lineup";
  const unit = map ? "team-maps" : "team-rounds";
  const review = guidance(d.family);
  const exact = !!m && !!replayTarget(m).eventId && state.authorized();
  const qualifier =
    d.reason ??
    (d.recurring
      ? "Repeated across comparable series"
      : d.series === 1
        ? "Evidence from one series"
        : "Limited evidence for recurrence");
  return (
    <Dialog title="Finding Detail" close={close} closeLabel="Return">
      <div className="ec-inspect" ref={root}>
        {p.parent && (
          <button onClick={p.close}>Back to previous finding</button>
        )}
        <div className="ec-finding-meta">
          <span>
            {selected.name} · {selected.map} · {d.dates}
          </span>
          <strong>
            {row.score == null
              ? "Unscored observation"
              : "Score " + row.score + "/100"}
          </strong>
        </div>
        <h3>{row.sentence}</h3>
        <dl>
          {[
            ["Occurrences", d.events],
            ["Rounds", d.rounds],
            ["Maps", d.maps],
            ["Series", d.series],
            ...(d.total &&
            d.known != null &&
            !d.reason?.startsWith("Conflicting")
              ? [
                  ["Comparable " + unit, d.known + " / " + d.total],
                  [
                    "Observed rate",
                    ((100 * d.known) / d.total).toFixed(1) + "%",
                  ],
                ]
              : []),
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {d.observation && <p>{d.observation}</p>}
        {d.reason && <p>{d.reason}.</p>}
        {d.known != null && d.known < d.observed && (
          <p>Only eligible observations enter the rate.</p>
        )}
        {d.association != null && (
          <p>
            Association · Matched outcome difference {d.association.toFixed(1)}{" "}
            percentage points. Other factors may explain the difference.
          </p>
        )}
        <p>
          <strong>Why it may matter</strong> · {review.context}
        </p>
        <p>
          <strong>Preparation option</strong> · {review.option}
        </p>
        <h4>Evidence</h4>
        <div className="ec-examples">
          {list.map((ex, i) => {
            const anchor = ex.moments[0],
              contrary = i >= d.support.length;
            const valid =
              !!anchor && !!replayTarget(anchor).eventId && state.authorized();
            const person = ex.person ?? anchor?.actor;
            return (
              <button
                key={JSON.stringify([
                  ex.sid,
                  ex.mapId,
                  ex.round,
                  anchor?.eventId,
                  contrary,
                ])}
                disabled={!valid}
                className={contrary ? "contrary" : ""}
                aria-pressed={i === index}
                onClick={() =>
                  state.inspect({
                    ...p,
                    index: contrary ? d.support.length - i - 1 : i,
                    related: 0,
                  })
                }
              >
                <b>
                  {contrary ? "Contrary" : "Support"} · {ex.date} · {ex.name}
                  {ex.opponent && " vs " + ex.opponent} · {ex.map} · Round{" "}
                  {ex.round}
                </b>
                <span>
                  {ex.phrase}
                  {person &&
                    !ex.phrase?.includes(person) &&
                    " (" + person + ")"}
                  {anchor?.time && " at " + anchor.time}.{" "}
                  {contrary
                    ? "This comparable " +
                      (map ? "map" : "round") +
                      " did not show the same pattern."
                    : !valid
                      ? "The exact event is unavailable."
                      : ""}
                </span>
              </button>
            );
          })}
        </div>
        {d.more != null && (
          <button disabled={busy} onClick={more}>
            More evidence
          </button>
        )}
        {failed && <p role="alert">Additional evidence unavailable.</p>}
        <div className="ec-moment-list">
          {selected.moments.map((v, i) => (
            <button
              key={i}
              aria-pressed={p.related === i}
              disabled={!replayTarget(v).eventId}
              onClick={() => state.inspect({ ...p, related: i })}
            >
              Event {v.index + 1} ·{" "}
              {[v.actor, v.item, v.target && "→ " + v.target, v.time]
                .filter(Boolean)
                .join(" · ")}
            </button>
          ))}
        </div>
        <div className="ec-actions">
          <button
            className="primary"
            disabled={!exact}
            onClick={() =>
              state.jump(m, selected.team, [
                selected.subject,
                ...selected.moments.map((v) => v.player),
              ])
            }
          >
            View Replay
          </button>
          <button disabled={!exact} onClick={analysis}>
            Open Analysis
          </button>
          <button
            disabled={!exact || !state.current?.final}
            aria-pressed={saved}
            onClick={() => {
              if (!state.add(row, undefined, m, qualifier)) warn(true);
            }}
          >
            {saved ? "Added to briefing" : "Add to briefing"}
          </button>
        </div>
        <details
          open={p.limits}
          onToggle={(e) => {
            const limits = e.currentTarget.open;
            if (limits !== !!p.limits) state.inspect({ ...p, limits });
          }}
        >
          <summary>Limitations</summary>
          <p>
            {qualifier}. Each {map ? "map" : "round"} contributes at most once
            to frequency. Occurrences count separate event references.
          </p>
          {row.score !== null && (
            <>
              <p>
                The score sets review priority. It does not estimate a
                probability. Impact carries 30%, evidence and frequency 20%
                each, relevance and data quality 15% each. Missing components
                contribute no points.
              </p>
              <ul>
                {d.audit.components.map((c) => (
                  <li key={c.name}>
                    {c.name === "quality"
                      ? "Data quality"
                      : c.name[0].toUpperCase() + c.name.slice(1)}{" "}
                    · {c.value == null ? c.reason : c.value.toFixed(2)}
                  </li>
                ))}
              </ul>
              <p>
                Weighted sum {d.audit.lower?.toFixed(2)} · upper bound{" "}
                {d.audit.upper?.toFixed(2)} · {d.audit.complete}% complete.
                Evidence accounts for concentration within a series.
              </p>
            </>
          )}
          {!d.total && <p>No comparable denominator.</p>}
        </details>
        {!!d.related.length && (
          <section className="ec-findings">
            <h4>Related Findings</h4>
            {d.related.map((r) => (
              <FindingLink key={r.id} row={r} revision={revision} />
            ))}
          </section>
        )}
      </div>
    </Dialog>
  );
}
function guidance(family: string) {
  switch (family) {
    case "opening":
      return {
        context:
          "First contact can change the numbers available for the next duel.",
        option:
          "Review the first duel and compare an entry with a teammate close enough to trade.",
      };
    case "trade":
    case "death":
      return {
        context:
          "The timing of a response can leave a short window for a second duel.",
        option:
          "Check the recorded follow-up and consider a different spacing between teammates.",
      };
    case "lineup":
      return {
        context: "The lineup determines which abilities are available.",
        option:
          "Review this composition in preparation and compare the utility available for entry.",
      };
    case "utility":
    case "sequence":
    case "response":
      return {
        context:
          "Ability timing may affect which options are available at contact.",
        option:
          "Compare the event order and consider delaying a second ability.",
      };
    case "spike":
    case "retake":
    case "postplant":
      return {
        context:
          "The plant changes the time available to contest the objective.",
        option:
          "Review the plant and follow-up. Compare a different order for contesting the Spike.",
      };
    case "operator":
    case "loadout":
      return {
        context:
          "Equipment can change the ranges a team can contest. Possession alone does not establish a purchase.",
        option:
          "Review the starting equipment and consider an alternative angle.",
      };
    default:
      return {
        context:
          "Recorded spacing can help identify moments to review for coordination. Gaps leave movement uncertain.",
        option:
          "Review the recorded positions and compare an alternative entry in preparation.",
      };
  }
}
