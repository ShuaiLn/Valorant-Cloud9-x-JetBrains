import { useEffect, useState } from "react";
import type { ReplayRead } from "./Replay";
import type { Opportunity, death, patterns } from "./deaths";
import { Feedback } from "./Access";
type Case = ReturnType<typeof death>;
type Report = ReturnType<typeof patterns> & { total: number; series: number };
type Player = { id: string; name: string };
export type Link = {
  sid: string;
  mapId: string;
  round: number;
  index?: number;
  eventId?: string;
};
export function Death({
  eventId,
  query,
  people,
  read,
  jump,
  visit,
}: {
  eventId: string;
  query: string;
  people: Player[];
  read: ReplayRead;
  jump: (index: number) => void;
  visit?: (entry: Link) => void;
}) {
  const [data, save] = useState<Case>(),
    [report, show] = useState<Report>(),
    [failed, fail] = useState(false),
    [offset, setOffset] = useState(0),
    [history, compare] = useState(false),
    [opened, expand] = useState(false);
  useEffect(() => {
    const ac = new AbortController();
    fail(false);
    save(undefined);
    read<Case>(
      "/deaths/" + encodeURIComponent(eventId) + "/analysis?" + query,
      ac.signal,
    )
      .then((r) => {
        if (ac.signal.aborted) return;
        if (r.eventId !== eventId) throw Error();
        save(r);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [query, eventId]);
  useEffect(() => {
    if (!data?.target || !opened) return;
    const ac = new AbortController();
    show(undefined);
    fail(false);
    read<Report>(
      "/players/" +
        encodeURIComponent(data.target) +
        "/death-patterns?" +
        query +
        "&history=" +
        history +
        "&start=" +
        offset,
      ac.signal,
    )
      .then((r) => {
        if (!ac.signal.aborted) show(r);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [opened, data, query, history, offset]);
  if (!data)
    return failed ? (
      <Feedback error>Death evidence unavailable.</Feedback>
    ) : (
      <p role="status">Reading death evidence…</p>
    );
  const name = (id: string) =>
    people.find((p) => p.id === id)?.name ?? "Unknown";
  const state = (item: Case["actorState"]) =>
    "Health " +
    (item.health ?? "unknown") +
    " · armor " +
    (item.armor ?? "unknown") +
    " · credits " +
    (item.credits ?? "unknown") +
    " · Operator possession " +
    (item.possession ?? "unknown");
  const showRef = (r: Opportunity) => (
    <li key={r.sid + "/" + r.mapId + "/" + r.round}>
      {visit ? (
        <button onClick={() => visit(r)}>
          Series {r.sid} · {r.map} · round {r.round}
        </button>
      ) : (
        <span>
          Series {r.sid} · {r.map} · round {r.round}
        </span>
      )}{" "}
      {r.trade ?? "No recorded death"} ·{" "}
      {r.won == null ? "Outcome unknown" : r.won ? "Won" : "Lost"} ·{" "}
      {r.time ?? "Round evidence"}
    </li>
  );
  return (
    <section aria-label="Death evidence">
      <details key={eventId}>
        <summary>Generate Death Explanation · on device</summary>
        <p>
          Deterministic review · {name(data.target)} · {eventId}. No external
          processing or export.
        </p>
        <p>
          {data.own != null && data.opposing != null && data.own < data.opposing
            ? "The recorded numerical disadvantage may have limited support. Compare the preceding engagement before judging the decision."
            : "The preceding state does not establish that support was unavailable. Check the prior events and the timing of the team call."}
        </p>
        <p>
          {data.followUp
            ? "Five-second outcome · " +
              data.trade +
              ". Check the cited follow-up before changing spacing."
            : "The follow-up is incomplete. Do not label this a missed trade."}{" "}
          The record cannot establish visibility, intent or responsibility.
        </p>
        {data.prior.length > 0 && (
          <button onClick={() => jump(data.prior[data.prior.length - 1].index)}>
            Inspect preceding event
          </button>
        )}
        <button disabled>
          Generate AI explanation · source permission unavailable
        </button>
      </details>
      <h4>Verified observations · {name(data.target)}</h4>
      <p>
        Elimination by {name(data.actor)} · {eventId}
      </p>
      <p>
        Five-second follow-up · {data.trade}.{" "}
        {data.followUp
          ? "Outcome observed."
          : "Incomplete or ambiguous follow-up."}
      </p>
      <p>
        Last eligible pre-event state · {data.previousMs ?? "unknown"} ms.
        Living players · {data.own ?? "unknown"} vs {data.opposing ?? "unknown"}
        .
      </p>
      <p>
        {name(data.target)} · {state(data.victimState)}
      </p>
      <p>
        {name(data.actor)} · {state(data.actorState)}
      </p>
      <p>
        Inspect each player in the replay at the preceding observation to
        compare inventory and ability charges. Possession alone does not
        establish use.
      </p>
      <details>
        <summary>
          Damage sources and nearby events · {data.damage.length} damage records
        </summary>
        <ol>
          {[
            ...data.prior,
            ...data.attempts,
            ...(data.converted ? [data.converted] : []),
          ].map((e) => (
            <li key={e.eventId}>
              <button onClick={() => jump(e.index)}>
                {e.offsetMs} ms · {e.label} · {name(e.actor)}
              </button>{" "}
              {e.amount ?? "Amount unknown"} · {e.source ?? "Source unverified"}{" "}
              · {e.eventId}
            </li>
          ))}
        </ol>
        <p>
          Up to ten seconds before the event in the same continuous segment.
          Later events describe follow-up only.
        </p>
      </details>
      <details>
        <summary>Recent observed movement</summary>
        {data.movement.length ? (
          data.movement.map((p) => (
            <button key={p.index} onClick={() => jump(p.index)}>
              {p.offsetMs} ms · {p.xy.join(", ")}
            </button>
          ))
        ) : (
          <p>No verified prior position.</p>
        )}
      </details>
      <h4>Possible contributing factors</h4>
      <p>
        {data.own != null && data.opposing != null && data.own < data.opposing
          ? "The observed numerical disadvantage may have limited available support."
          : "The evidence does not establish a numerical disadvantage."}{" "}
        Other explanations include unobserved information or team coordination.
        No definitive cause or responsibility is assigned.
      </p>
      <p>
        Isolation and spatial trade potential unknown. A common calibrated
        floor, meter scale and sufficiently simultaneous living teammate
        positions are required. Visibility and intent are unknown.
      </p>
      <button aria-expanded={opened} onClick={() => expand(!opened)}>
        Review death patterns
      </button>
      {opened && (
        <section aria-label="Recurring death patterns">
          <h4>Recurring patterns · {name(data.target)}</h4>
          <label>
            <input
              type="checkbox"
              checked={history}
              onChange={(e) => {
                compare(e.target.checked);
                setOffset(0);
              }}
            />
            {visit
              ? "Compare series opened in this workspace (up to ten)"
              : "Compare eligible series in the selected scope"}
          </label>
          <p>
            One first recorded death per player-round. Separate team, player,
            agent, map, patch and side. A recurring label needs three distinct
            rounds across two series. Unknown follow-up is excluded from trade
            rates.
          </p>
          {failed ? (
            <Feedback error>Pattern evidence unavailable.</Feedback>
          ) : !report ? (
            <p role="status">Comparing rounds…</p>
          ) : (
            <>
              <p>
                {report.series} independent series · {report.excluded} rounds
                excluded for missing or conflicting context. {report.total}{" "}
                supported groups.{" "}
                {(report as Report & { unavailable?: number }).unavailable ?? 0}{" "}
                unavailable series or partitions.
              </p>
              {report.patterns.map((group, i) => (
                <details key={i}>
                  <summary>
                    {group.recurring
                      ? "Recurring"
                      : group.series === 1
                        ? "Match-specific"
                        : "Limited sample"}{" "}
                    · {group.tag} · {group.sample.map} · {group.sample.patch} ·{" "}
                    {group.sample.agent} · {group.sample.side} · {group.count}/
                    {group.eligible} rounds
                  </summary>
                  <p>
                    {group.series} contributing series · {group.wins} wins and{" "}
                    {group.count - group.wins} losses · {group.excluded} extra
                    exclusions.
                  </p>
                  <h5>Supporting rounds</h5>
                  <ul>{group.hits.map(showRef)}</ul>
                  <h5>Contrasting rounds</h5>
                  {group.other.length ? (
                    <ul>{group.other.map(showRef)}</ul>
                  ) : (
                    <p>No eligible counterexample in this group.</p>
                  )}
                </details>
              ))}
              <button disabled={!offset} onClick={() => setOffset(offset - 10)}>
                Previous groups
              </button>
              <button
                disabled={offset + 10 >= report.total}
                onClick={() => setOffset(offset + 10)}
              >
                Next groups
              </button>
            </>
          )}
        </section>
      )}
    </section>
  );
}
