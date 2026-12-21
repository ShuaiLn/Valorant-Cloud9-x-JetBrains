import { useEffect, useState } from "react";
import type { Position } from "./echocore/state/replay";
import type { ReplayRead } from "./Replay";
import type { Opportunity, death, patterns } from "./deaths";
import { Feedback } from "./Access";
export type Case = ReturnType<typeof death>;
type Report = ReturnType<typeof patterns> & { total: number; series: number };
type Player = { id: string; name: string };
export type Link = {
  sid: string;
  mapId: string;
  round: number;
  index?: number;
  eventId?: string;
};
export function Patterns({
  data,

  query,
  people,
  read,

  visit,
  resume,
}: {
  data: Case;
  query: string;
  people: Player[];
  read: ReplayRead;

  visit?: (entry: Link, patterns: NonNullable<Position["patterns"]>) => void;
  resume?: Position["patterns"];
}) {
  const [report, show] = useState<Report>(),
    [failed, fail] = useState(false),
    [offset, setOffset] = useState(resume?.offset ?? 0),
    [history, compare] = useState(resume?.history ?? false),
    [opened, expand] = useState(!!resume);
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
  const name = (id: string) =>
    people.find((p) => p.id === id)?.name ?? "Unknown";
  const showRef = (group: number) => (r: Opportunity) => (
    <li key={r.sid + "/" + r.mapId + "/" + r.round}>
      {visit ? (
        <button
          aria-haspopup="dialog"
          onClick={() =>
            visit(
              {
                sid: r.sid,
                mapId: r.mapId,
                round: r.round,
                index: r.index,
                eventId: r.eventId,
              },
              { history, offset, group },
            )
          }
        >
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
    <div>
      <button aria-expanded={opened} onClick={() => expand(!opened)}>
        Review death patterns
      </button>
      {opened && (
        <section aria-label="Recurring death patterns">
          <h4>Exploratory patterns · {name(data.target)}</h4>
          <label>
            <input
              type="checkbox"
              checked={history}
              onChange={(e) => {
                compare(e.target.checked);
                setOffset(0);
              }}
            />
            {query.includes("scopeId=device")
              ? "Compare series opened in this workspace (up to ten)"
              : "Compare eligible series in the selected scope"}
          </label>
          <p>
            These groups do not control for layout, economy or opportunity. One
            first recorded death per player-round. Separate team, player, agent,
            map, patch and side. A recurring label needs three distinct rounds
            across two series. Unknown follow-up is excluded from trade rates.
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
                <details
                  key={i}
                  open={
                    resume?.offset === offset &&
                    resume?.history === history &&
                    resume.group === i
                  }
                >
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
                  <ul>{group.hits.map(showRef(i))}</ul>
                  <h5>Contrasting rounds</h5>
                  {group.other.length ? (
                    <ul>{group.other.map(showRef(i))}</ul>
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
    </div>
  );
}
