import { Inspector } from "../replay/Inspector";
import { Picker } from "../design-system/Picker";
import { routeRequest, type Reader } from "../services/transport";
import type { ReplayRead } from "../replay/model";
import type { Link } from "../replay/identity";
import { routeHistory } from "../../device-tactics";
import { tracks, additional, initialFilter } from "./analysis";
import { useState, useEffect, useMemo } from "react";
import { formation, routes, type State } from "./analysis";
import type { Tick } from "../replay";
import { ReplayBoard, type Camera } from "../replay/Board";
import type { Page } from "../replay/model";
import type { SpatialMap } from "../../heat-plane";
import type { usePlane } from "../spatial/Atlas";
import { lifeLabel } from "../../device-tactics";
import { change as boundary, type Point } from "../../spatial";

export function Movement({
  page,
  ticks,
  range,
  state: s,
  set,
  map,
  reference,
  camera,
  update,
  jump,
  read,
  reader,
  path,
  rounds,
  visit,
  player,
  select,
}: {
  page: Page;
  ticks: Tick[];
  range: Point;
  state: State;
  set: (patch: Partial<State>) => void;
  map?: SpatialMap;
  reference: ReturnType<typeof usePlane>;
  camera: Camera;
  update: (v: Camera) => void;
  jump: (i: number) => void;
  read: ReplayRead;
  reader?: Reader;
  path: string;
  rounds: number[];
  visit?: (link: Link) => void;
  player: string;
  select: (id: string) => void;
}) {
  const people = page.participants,
    [lo, hi] = range;
  const teams = [
    ...new Map(
      people.filter((p) => p.teamId).map((p) => [p.teamId!, p.team]),
    ).entries(),
  ];
  const team = s.team || (s.formation ? teams[0]?.[0] : "");
  const ids = useMemo(
    () =>
      people
        .filter(
          (p) =>
            (!team || team === p.teamId) &&
            (s.formation || !s.pids.length || s.pids.includes(p.id)),
        )
        .map((p) => p.id),
    [people, team, s.pids, s.formation],
  );
  const request = useMemo(
    () => ({ ids, exact: s.exact, offset: s.historyPage }),
    [ids, s.exact, s.historyPage],
  );
  const [past, publish] = useState<{
    request: typeof request;
    data?: ReturnType<ReturnType<typeof routeHistory>>;
  }>();
  const history = s.history && !s.formation && !!visit;
  const roundKey = rounds.join(",");
  const [local, cache] = useState<ReturnType<typeof tracks>>();
  useEffect(() => {
    if (!history) return;
    const ac = new AbortController();
    const load = async () => {
      if (reader) {
        const result = await routeRequest(
          {
            origin: "device",
            client: reader,
            command: "tactics",
            input: {
              sid: page.matchId,
              mapId: page.mapId,
              filter: {
                ...initialFilter,
                layer: request.exact ? "exact" : "living",
                transitions: request.ids,
              },
              offset: request.offset,
            },
          },
          ac.signal,
        );
        return result.history;
      }
      const rows = local ?? [
        ...tracks(page, ticks),
        ...(await additional(page, rounds, path, read, ac.signal)),
      ];
      ac.signal.throwIfAborted();
      if (!local) cache(rows);
      return routeHistory(rows, request.ids, request.exact)(request.offset);
    };
    load()
      .then((data) => {
        if (!ac.signal.aborted) publish({ request, data });
      })
      .catch(() => {
        if (!ac.signal.aborted) publish({ request });
      });
    return () => ac.abort();
  }, [request, history, page, reader, path, read, roundKey, ticks]);
  const pastData = past?.request === request ? past.data : undefined;
  const r = useMemo(
    () => routes(ticks, ids, [lo, hi], s.exact),
    [ticks, ids, lo, hi, s.exact],
  );
  const who = (id: string) =>
    people.find((p) => p.id === id)?.name || "Unknown player";
  const index =
    s.event >= lo && s.event <= hi ? s.event : (r.points.at(-1)?.i ?? hi);
  const t = ticks[index],
    snapshot = formation(r.points, index);
  const prev = r.points.filter((p) => p.i < index).at(-1)?.i;
  const previous =
    prev == null ||
    BigInt(t.tickNs) - BigInt(ticks[prev].tickNs) > 3000000000n ||
    ticks
      .slice(prev + 1, index + 1)
      .some((row, i) => boundary(ticks[prev + i], row)?.stop)
      ? null
      : formation(r.points, prev);
  const active = r.sorted.find(([key]) => key === s.route);
  const landmarks = useMemo(
    () => new Set(active?.[1].flatMap((v) => [v.a, v.b])),
    [active],
  );
  const dots = useMemo(
    () =>
      r.points
        .filter((p) => !s.formation || p.i === index)
        .map((p) => ({
          ...p,
          active: active ? landmarks.has(p) : p.i === index || p.pid === player,
          label: [
            who(p.pid),
            ticks[p.i].time,
            p.xy.join(", "),
            lifeLabel(p.state),
          ].join(" · "),
        })),
    [r, index, player, active, s.formation],
  );
  const inspectPoint = (i: number, id: string) => {
    set({ event: i });
    select(id);
  };
  const change = (patch: Partial<State>) =>
    set({
      event: -1,
      route: "",
      transitionPage: 0,
      historyPage: 0,
      edge: "",
      ...patch,
    });
  const where = r.points.filter((p) => !player || p.pid === player);
  return (
    <div className="ec-columns ec-movement">
      <div className="ec-plane">
        <ReplayBoard
          {...{ map, reference, camera, update, select, inspectPoint }}
          selected={player}
          participants={people}
          row={{
            ...t,
            lanes: Object.fromEntries(
              snapshot.group.map((p) => [p.pid, t.samples?.[p.pid] ?? {}]),
            ),
          }}
          frame={page.frame ?? undefined}
          bounds={page.bounds}
          history={[]}
          trailPoints={dots}
        />
        <small>
          Round {page.roundId} · #{index + 1} · {t.time} · {r.cuts} support
          breaks. Dots show observations only.{" "}
          <a href="#analysis/limits">Limitations</a>
        </small>
      </div>
      <Inspector
        label="Movement evidence"
        tools={
          <>
            <div className="ec-line">
              {["Historical Routes", "Formation"].map((label, i) => (
                <button
                  aria-pressed={s.formation === !!i}
                  key={label}
                  onClick={() => change({ formation: !!i })}
                >
                  {label}
                </button>
              ))}
            </div>
            <Picker
              aria-label="Movement team"
              value={team}
              choose={(picked, position) => change({ team: picked, pids: [] })}
            >
              {!s.formation && <option value="">Both teams</option>}
              {teams.map(([id, n]) => (
                <option key={id} value={id}>
                  {n}
                </option>
              ))}
            </Picker>
            <label>
              <input
                type="checkbox"
                checked={s.exact}
                onChange={() => change({ exact: !s.exact })}
              />{" "}
              Exact life only
            </label>
            {!s.formation && (
              <details>
                <summary>
                  {s.pids.length
                    ? s.pids.length + " selected"
                    : "Compare players"}
                </summary>
                {people
                  .filter((p) => !team || p.teamId === team)
                  .map((p) => (
                    <label key={p.id}>
                      <input
                        type="checkbox"
                        checked={s.pids.includes(p.id)}
                        onChange={() =>
                          change({
                            pids: s.pids.includes(p.id)
                              ? s.pids.filter((id) => id !== p.id)
                              : [...s.pids, p.id],
                          })
                        }
                      />
                      {p.name} · {p.agent}
                    </label>
                  ))}
              </details>
            )}
          </>
        }
      >
        {!s.exact && <small>Open dots use reconstructed life.</small>}
        {s.formation ? (
          <>
            <h3>Recorded spacing</h3>
            <p>
              {snapshot.group.length} players at event #{index + 1}.{" "}
              {snapshot.mean == null
                ? "No synchronized pair."
                : "Mean pair separation " +
                  snapshot.mean.toFixed(1) +
                  " XY units."}
            </p>
            {previous && prev != null && (
              <button onClick={() => set({ event: prev })}>
                Previous group · #{prev + 1} · {previous.group.length} players{" "}
                {previous.mean != null &&
                  " · " + previous.mean.toFixed(1) + " XY"}
              </button>
            )}
            {snapshot.pairs.map(({ a, b, gap }) => {
              const old = previous?.pairs.find(
                (p) => p.a.pid === a.pid && p.b.pid === b.pid,
              );
              return (
                <div className="ec-line" key={a.pid + "|" + b.pid}>
                  <span>
                    {who(a.pid)} / {who(b.pid)}
                  </span>
                  <strong>
                    {gap.toFixed(1)}
                    {old && " (Δ " + (gap - old.gap).toFixed(1) + ")"}
                  </strong>
                </div>
              );
            })}
            <button onClick={() => jump(index)}>Replay this observation</button>
          </>
        ) : (
          <>
            {visit && (
              <details
                open={history}
                onToggle={(e) => {
                  if (e.currentTarget.open !== history)
                    set({ history: e.currentTarget.open });
                }}
              >
                <summary>Compare across rounds</summary>
                {history && (
                  <>
                    <p>
                      Entire live rounds on this map · same players and life
                      filter. Counts describe recorded changes only.
                    </p>
                    {pastData ? (
                      <>
                        {pastData.count} transitions · {pastData.distinct}{" "}
                        distinct pairs
                        {pastData.items.map((edge) => (
                          <div key={edge.key}>
                            <button
                              aria-pressed={edge.key === s.edge}
                              onClick={() =>
                                set({
                                  edge: s.edge === edge.key ? "" : edge.key,
                                  route: r.sorted.some(([k]) => k === edge.key)
                                    ? edge.key
                                    : "",
                                })
                              }
                            >
                              {edge.key} · {edge.count}/{pastData.count} ·{" "}
                              {edge.rounds} rounds
                            </button>
                            {edge.key === s.edge &&
                              edge.examples.map((v) => (
                                <div key={v.round} className="ec-moment">
                                  <strong>
                                    Round {v.round} · {who(v.pid)} · {v.side} ·{" "}
                                    {v.ms} ms apart
                                  </strong>
                                  <button
                                    onClick={() =>
                                      visit({
                                        sid: v.sid,
                                        mapId: v.mapId,
                                        round: v.round,
                                        index: v.start,
                                      })
                                    }
                                  >
                                    From #{v.start + 1}
                                  </button>
                                  <button
                                    onClick={() =>
                                      visit({
                                        sid: v.sid,
                                        mapId: v.mapId,
                                        round: v.round,
                                        index: v.index,
                                        eventId: v.eventId,
                                      })
                                    }
                                  >
                                    To #{v.index + 1} · {v.time}
                                  </button>
                                </div>
                              ))}
                          </div>
                        ))}
                        {!!s.historyPage && (
                          <button
                            onClick={() =>
                              set({ historyPage: s.historyPage - 12 })
                            }
                          >
                            Previous pairs
                          </button>
                        )}
                        {s.historyPage + 12 < pastData.distinct && (
                          <button
                            onClick={() =>
                              set({ historyPage: s.historyPage + 12 })
                            }
                          >
                            More pairs
                          </button>
                        )}
                      </>
                    ) : past?.request === request ? (
                      "Round comparison unavailable."
                    ) : (
                      "Checking selected rounds…"
                    )}
                  </>
                )}
              </details>
            )}
            <h3>Observed transitions</h3>
            <small>
              Changes between 200-unit cells · {r.total} recorded in round{" "}
              {page.roundId}. Endpoint order only.
            </small>
            {!r.total && (
              <p>
                No supported cell changes in this interval. Inspect individual
                observations below.
              </p>
            )}
            {r.sorted
              .slice(s.transitionPage, s.transitionPage + 12)
              .map(([key, list]) => (
                <div key={key}>
                  <button
                    aria-pressed={key === s.route}
                    onClick={() =>
                      set({
                        route: s.route === key ? "" : key,
                        event: list[0].b.i,
                      })
                    }
                  >
                    {key} · {list.length}/{r.total}
                  </button>
                  {active?.[0] === key &&
                    list.map(({ a, b, ms }) => (
                      <div key={b.pid + b.i} className="ec-moment">
                        <strong>
                          {who(b.pid)} · {ms} ms apart
                        </strong>
                        <button onClick={() => jump(a.i)}>
                          From #{a.i + 1} · {ticks[a.i].time}
                        </button>
                        <button onClick={() => jump(b.i)}>
                          To #{b.i + 1} · {ticks[b.i].time}
                        </button>
                      </div>
                    ))}
                </div>
              ))}
            {s.transitionPage > 0 && (
              <button
                onClick={() => set({ transitionPage: s.transitionPage - 12 })}
              >
                Previous transitions
              </button>
            )}
            {s.transitionPage + 12 < r.sorted.length && (
              <button
                onClick={() => set({ transitionPage: s.transitionPage + 12 })}
              >
                More transitions
              </button>
            )}
          </>
        )}
        <details open={!!player}>
          <summary>
            {player ? who(player) : "Position evidence"} · {where.length}
          </summary>
          {player && <button onClick={() => select("")}>Show everyone</button>}
          {where
            .filter((p) => p.i === index)
            .map((p) => (
              <button key={p.pid} onClick={() => jump(index)}>
                {who(p.pid)} · XY {p.xy.join(", ")} · {lifeLabel(p.state)} · #
                {index + 1}
              </button>
            ))}
          <Picker
            aria-label="Recorded position"
            value=""
            choose={(picked, position) => {
              if (!picked) return;
              const p = where[+picked];
              if (p) inspectPoint(p.i, p.pid);
            }}
          >
            <option value="">Choose an observation</option>
            {where.map((p, i) => (
              <option key={i} value={i}>
                {who(p.pid)} · #{p.i + 1} · {ticks[p.i].time} ·{" "}
                {p.xy.join(", ")}
              </option>
            ))}
          </Picker>
        </details>
      </Inspector>
    </div>
  );
}
