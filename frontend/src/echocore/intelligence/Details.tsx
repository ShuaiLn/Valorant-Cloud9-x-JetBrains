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
  useLayoutEffect(() => {
    const dialog = root.current!.closest("dialog")!;
    dialog.scrollTop = p.top;
    if (p.focus != null)
      dialog
        .querySelectorAll("button")
        [p.focus]?.focus({ preventScroll: true });
  }, []);
  const close = () => {
    p.close();
    if (!p.parent && history.state?.finding) history.back();
  };
  useLayoutEffect(() => {
    const pop = () => {
      if (!history.state?.finding) p.close();
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [p]);
  function analysis() {
    if (!m) return;
    const hash = location.hash;
    const dialog = root.current!.closest("dialog")!;
    const snapshot = {
      ...p,
      top: dialog.scrollTop,
      focus: Array.from(dialog.querySelectorAll("button")).findIndex(
        (b) => b === document.activeElement,
      ),
    };
    const before = state.branch;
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
        state.navigate(before);
        if (location.hash !== hash) location.hash = hash;
        state.inspect(snapshot);
      },
    });
    if (["reports", "findings"].includes(resolveFragment(hash)))
      location.hash = "analysis/overview";
  }
  async function more() {
    wait(true);
    try {
      const next = await state.client!.call<Detail>("findings", {
        revision,
        focus: state.focus,
        id: row.id,
        offset: d.more,
      });
      if (next.revision !== revision || !state.authorized())
        throw Error("expired");
      if (root.current)
        state.inspect({
          ...p,
          data: {
            ...d,
            more: next.more,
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
  const unit = d.family === "lineup" ? "team-maps" : "team-rounds";
  return (
    <Dialog title="Finding Detail" close={close} closeLabel="Return">
      <div className="ec-inspect" ref={root}>
        <p className="ec-kicker">
          {selected.name} · {selected.map} · {d.dates}
        </p>
        <h3>{row.sentence}</h3>
        <p>
          {row.score == null ? (
            "Unscored observation"
          ) : (
            <>
              <strong>Reference score {row.score}</strong> · Review priority,
              not a probability.
            </>
          )}{" "}
          {d.recurring
            ? "Repeated across comparable series."
            : d.series === 1
              ? "Evidence from one series."
              : "Limited support for recurrence."}{" "}
          {d.association == null
            ? "No qualified outcome comparison."
            : "Matched outcome difference " +
              d.association.toFixed(1) +
              " percentage points. Association only."}
        </p>
        <h4>Tactical breakdown</h4>
        <p>
          {d.phase && d.phase + " · "}
          {d.events === d.observed
            ? "One recorded occurrence per supporting unit."
            : "Multiple events can belong to a single " +
              (d.family === "lineup" ? "map." : "round.")}
        </p>
        <dl>
          {[
            ["Occurrences", d.events],
            ["Supporting " + unit, d.observed],
            ["Series", d.series],
            ...(d.total && d.known != null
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
        {!d.total && <p>No comparable denominator.</p>}
        {d.known != null && d.known < d.observed && (
          <p>Only eligible observations enter the rate.</p>
        )}
        <h4>Evidence</h4>
        <div className="ec-examples">
          {list.map((ex, i) => {
            const anchor = ex.moments[0];
            const contrary = i >= d.support.length;
            return (
              <button
                key={i}
                disabled={!anchor}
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
                  {contrary ? "Contrary" : "Support"} · {ex.date} · {ex.map} ·
                  Round {anchor?.round}
                </b>
                <span>
                  {[
                    ex.side,
                    ex.person ?? anchor?.actor,
                    anchor?.time,
                    ex.phrase,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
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
        {!d.contrary.length && (
          <p>
            No eligible counterexample recorded. Other outcomes remain possible.
          </p>
        )}
        <p>
          {[
            selected.agent,
            selected.equipment != null &&
              "Starting loadout " + selected.equipment + " credits",
            selected.patch && "Patch " + selected.patch,
            selected.lineup?.split("|").join(" · "),
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {selected.moments.map((v, i) => (
          <button
            key={i}
            aria-pressed={p.related === i}
            onClick={() => state.inspect({ ...p, related: i })}
          >
            Event {v.index + 1} · {describe(v)}
          </button>
        ))}
        <div className="ec-actions">
          <button
            className="primary"
            disabled={!m}
            onClick={() =>
              state.jump(m, selected.team, [
                selected.subject,
                ...selected.moments.map((x) => x.player),
              ])
            }
          >
            View Replay
          </button>
          <button disabled={!m} onClick={analysis}>
            Open Analysis
          </button>
          <button aria-pressed={saved} onClick={() => state.toggle(row)}>
            {saved ? "Remove bookmark" : "Add to briefing"}
          </button>
          <a href="#analysis/limits" onClick={() => state.inspect(undefined)}>
            Limitations
          </a>
        </div>
        {!!d.related.length && (
          <section className="ec-findings">
            <h4>Related findings</h4>
            {d.related.map((r) => (
              <FindingLink key={r.id} row={r} revision={revision} />
            ))}
          </section>
        )}
      </div>
    </Dialog>
  );
}
