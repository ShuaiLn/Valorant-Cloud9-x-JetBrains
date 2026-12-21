import { Picker } from "../design-system/Picker";
import { Inspector } from "../replay/Inspector";
import { Relief } from "./Relief";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  aggregate,
  intervals,
  resolutions,
  metrics,
  sampled,
  lifeLabel,
  type HeatFilter,
  type Page as Data,
  type Metric,
} from "../../device-tactics";
import { Density, drawField, Reference, type usePlane } from "../spatial/Atlas";
import {
  appearance,
  gridCheck,
  layout,
  type SpatialMap,
} from "../../heat-plane";
import { routeRequest, type Reader } from "../services/transport";
import type { Page, ReplayRead } from "../replay/model";
import type { Tick } from "../replay";
import type { Link } from "../replay/identity";
import { additional, tracks, type State } from "./analysis";
import type { Point } from "../../spatial";

type Input = {
  page: Page;
  ticks: Tick[];
  range: Point;
  state: State;
  set: (change: Partial<State>) => void;
  reference: ReturnType<typeof usePlane>;
  map?: SpatialMap;
  reader?: Reader;
  read: ReplayRead;
  path: string;
  rounds: number[];
  jump: (r: Link) => void;
  depth: boolean;
  setDepth: (v: boolean) => void;
};
const percent = (n: number) =>
  n > 0 && n < 0.0001 ? "<0.01%" : (100 * n).toFixed(2) + "%";
const units: Record<Metric, string> = {
  exposure: "player-time",
  occupancy: "sample windows",
  visits: "player-rounds per cell",
  observations: "reported timestamps",
  damage: "damage events",
  kills: "opposing kills",
  deaths: "deaths",
  casts: "caster positions",
  plants: "plants",
};
type Group = Data["groups"][number];
type Cell = Group["cells"][number];
function numbers(c: Cell, m: Metric) {
  return (
    <>
      {c.entries != null && (
        <>
          {c.entries} confirmed {c.entries === 1 ? "entry" : "entries"} ·{" "}
        </>
      )}
      {c.count} {sampled(m) ? "samples" : units[m]} · {percent(c.share)} of{" "}
      {units[m]}
      {sampled(m) && <> · {c.seconds.toFixed(3)} s estimated exposure</>}{" "}
      {c.reconstructed > 0 && <> · {c.reconstructed} with reconstructed life</>}
    </>
  );
}

export function Field({
  page,
  ticks,
  range,
  state: s,
  set,
  reference,
  map,
  reader,
  read,
  path,
  rounds,
  jump,
  depth,
  setDepth,
}: Input) {
  const { filter: f, more, cell, group, page: offset } = s,
    metric = f.metric!,
    size = f.cell!,
    { matchId: sid, mapId, roundId: round } = page;
  const [lo, hi] = range;
  const people = page.participants;
  const who = (id: string) =>
    people.find((p) => p.id === id)?.name || "Unknown player";
  const teams = [
    ...new Map(
      people
        .filter((p) => p.teamId)
        .map((p) => [
          p.teamId!,
          p.team || (p.teamId === people[0]?.teamId ? "Team 1" : "Team 2"),
        ]),
    ).entries(),
  ];
  const name = (id: string) =>
    teams.find(([k]) => k === id)?.[1] ?? "Both teams";
  const rows = useMemo(() => tracks(page, ticks), [ticks, page]);
  const q = useMemo<HeatFilter>(
    () => ({
      ...f,
      round: more ? 0 : round,
      range: more || (!lo && hi === ticks.length - 1) ? undefined : [lo, hi],
    }),
    [f, more, lo, hi, round, ticks],
  );
  const [extra, load] = useState<typeof rows>();
  const [error, fail] = useState(false);
  const roundKey = rounds.join(",");
  useEffect(() => {
    if (!more || reader) return;
    const ac = new AbortController();
    fail(false);
    additional(page, rounds, path, read, ac.signal)
      .then((v) => {
        if (!ac.signal.aborted) load(v);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => {
      ac.abort();
      load(undefined);
    };
  }, [more, reader, page, path, read, roundKey]);
  const local = useMemo(() => {
    if (more && !extra) return;
    try {
      return aggregate(more ? [...rows, ...extra!] : rows, q, [sid], {
        sid,
        mapId,
      });
    } catch {
      return null;
    }
  }, [more, extra, rows, q, sid, mapId]);
  const [remote, save] = useState<{ q: HeatFilter; data?: Data }>();
  const fetchPage = useMemo(
    () =>
      reader && more
        ? (offset: number, signal: AbortSignal, branch?: number[]) =>
            routeRequest(
              {
                origin: "device",
                client: reader,
                command: "tactics",
                input: { sid, mapId, filter: q, offset, branch },
              },
              signal,
            )
        : undefined,
    [reader, more, q, sid, mapId],
  );
  useEffect(() => {
    if (!fetchPage) return;
    const ac = new AbortController();
    fetchPage(0, ac.signal)
      .then((data) => {
        if (!ac.signal.aborted) save({ q, data });
      })
      .catch(() => {
        if (!ac.signal.aborted) save({ q });
      });
    return () => ac.abort();
  }, [fetchPage]);
  const data = useMemo(
    () => (local ? local(0) : remote?.q === q ? remote.data : undefined),
    [local, remote, q],
  );
  const broken =
    local === null ||
    (more && ((!reader && error) || (remote?.q === q && !remote.data)));
  const { info, layer } = reference;
  const style = useMemo(
    () => ({
      full: true,
      smooth: true,
      radius: 0,
      scale: s.scale,
      context: true,
      markers: s.markers,
      opacity: 0,
    }),
    [s.scale, s.markers],
  );
  const charts = useMemo(() => {
    if (!data) return;
    const checks = data.groups.map((g) =>
      gridCheck(
        info,
        g,
        size,
        g.cellCount === g.density.length &&
          g.contextCount === g.landmarks.length,
        true,
      ),
    );
    const check = checks.find((v) => v.reason) ?? checks[0];
    const art = !layer.aligned || check.reason ? undefined : layer.art;
    const planes = data.groups.map((g) =>
      layout(g, data.groups, size, art ? info?.atlas : undefined, true),
    );
    const tone = appearance(planes.map((p) => p.boxes));
    const panels = planes.map((p) => drawField(p, style, tone));
    const grid = planes.map((p) =>
      drawField(p, { ...style, smooth: false }, tone),
    );
    return {
      check,
      art,
      tone,
      panels,
      rawPeak: Math.max(...grid.map((v) => v.maximum)),
      peak: Math.max(...panels.map((v) => v.maximum)),
    };
  }, [data, info, layer.art, layer.aligned, size, style]);
  const chosen = useMemo(
    () =>
      data?.groups.map((g) =>
        cell
          ? g.density.findIndex(([x, y]) => cell[0] === x && cell[1] === y)
          : -1,
      ),
    [data, cell],
  );
  const [details, show] = useState<{
    chosen: typeof chosen;
    offset: number;
    group: number;
    groups?: Group[];
  }>();
  useEffect(() => {
    if (!chosen || !cell) return;
    const ac = new AbortController();
    Promise.all(
      chosen.map(async (i, j) => {
        const start = i < 0 ? offset : i;
        const branch = i >= 0 && j === group ? [j, i, offset] : undefined;
        return (
          local
            ? local(start, branch)
            : await fetchPage!(start, ac.signal, branch)
        ).groups[j];
      }),
    )
      .then((groups) => {
        if (!ac.signal.aborted) show({ chosen, offset, group, groups });
      })
      .catch(() => {
        if (!ac.signal.aborted) show({ chosen, offset, group });
      });
    return () => ac.abort();
  }, [chosen, group, offset, local, fetchPage, cell]);
  const current =
    details?.chosen === chosen &&
    details?.offset === offset &&
    details?.group === group
      ? details
      : undefined;
  const change = (patch: Partial<HeatFilter>) =>
    set({
      filter: { ...f, ...patch },
      page: 0,
      ...("cell" in patch || "compare" in patch
        ? { cell: null, group: 0 }
        : {}),
    });
  const origin = useRef<HTMLElement | null>(null);
  const branch = useRef<HTMLElement>(null);
  const close = () => {
    set({ cell: null, page: 0 });
    const parent = origin.current?.closest("details");
    if (parent) parent.open = true;
    if (origin.current?.isConnected) origin.current.focus();
    else
      branch.current
        ?.closest(".ec-columns")
        ?.querySelector<HTMLElement>("canvas[tabindex]")
        ?.focus();
  };
  function pin(i: number, x: number, y: number) {
    if (!cell || !branch.current?.contains(document.activeElement))
      origin.current = document.activeElement as HTMLElement;
    set({ cell: [x, y], group: i, page: 0 });
    requestAnimationFrame(() =>
      branch.current?.focus({ preventScroll: window.innerWidth > 900 }),
    );
  }
  const options = (values: string[], label: string) => (
    <>
      <option value="">{label}</option>
      {[...new Set(values.filter(Boolean))].map((v) => (
        <option key={v}>{v}</option>
      ))}
    </>
  );
  const main = current?.groups?.[group];
  const [table, turn] = useState(0);
  useEffect(() => turn(0), [q]);
  return (
    <div
      className="ec-field"
      onKeyDown={(e) => {
        if (e.key === "Escape" && cell) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <div className="ec-columns">
        <div>
          <div className="ec-field-maps">
            {data && charts ? (
              data.groups.map((g, i) => (
                <div key={i}>
                  <strong>
                    {name(g.team)} ·{" "}
                    {charts.art
                      ? info?.basis
                        ? "Verified Overlay"
                        : "Approximate"
                      : layer.art
                        ? "Reference"
                        : layer.pending
                          ? "Loading map"
                          : "Raw XY"}
                  </strong>
                  <Density
                    {...{ style, depth, setDepth }}
                    plan={charts.panels[i].plan}
                    smooth={s.smooth}
                    view={s.view}
                    move={(view) => set({ view })}
                    label={name(g.team) + " density"}
                    tone={charts.tone}
                    art={layer.art}
                    referenceOnly={
                      layer.pending || (!!layer.art && !charts.art)
                    }
                    peak={s.smooth ? charts.peak : charts.rawPeak}
                    smoothPeak={charts.peak}
                    selected={chosen?.[i] ?? -1}
                    inspect={(j) => pin(i, g.density[j][0], g.density[j][1])}
                  />
                  {g.cellCount > g.density.length && (
                    <small>Showing the strongest 4,096 cells.</small>
                  )}
                </div>
              ))
            ) : (
              <>
                {layer.art && (
                  <div className="ec-density-plane">
                    <Relief
                      art={layer.art}
                      raised={depth}
                      lose={() => setDepth(false)}
                    />
                  </div>
                )}
                <p role="status">
                  {broken
                    ? "Evidence unavailable. Narrow the scope or renew access."
                    : "Reading permitted observations…"}
                </p>
              </>
            )}
          </div>
          <a href="#analysis/limits">Limitations</a>
        </div>
        <Inspector
          label="Cell inspection"
          branch={branch}
          tools={
            <>
              <div className="ec-field-tools">
                <Picker
                  aria-label="Heatmap metric"
                  value={metric}
                  choose={(picked, position) =>
                    change({ metric: picked as Metric })
                  }
                >
                  {Object.entries(metrics).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </Picker>
                <Picker
                  aria-label="Heatmap team"
                  value={f.team}
                  choose={(picked, position) =>
                    change({ team: picked, pid: "", compare: "" })
                  }
                >
                  <option value="">Both teams</option>
                  {teams.map(([id, n]) => (
                    <option key={id} value={id}>
                      {n}
                    </option>
                  ))}
                </Picker>
                <Picker
                  aria-label="Heatmap player"
                  value={f.pid}
                  choose={(picked, position) =>
                    change({ pid: picked, compare: "" })
                  }
                >
                  <option value="">All players</option>
                  {people
                    .filter((p) => !f.team || f.team === p.teamId)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                </Picker>
                {teams.length === 2 && (
                  <button
                    aria-pressed={!!f.compare}
                    onClick={() =>
                      change({
                        team: f.compare ? "" : teams[0][0],
                        compare: f.compare ? "" : teams[1][0],
                        pid: "",
                      })
                    }
                  >
                    Compare teams
                  </button>
                )}
                <button
                  aria-pressed={s.smooth}
                  onClick={() => set({ smooth: !s.smooth })}
                >
                  {s.smooth ? "Smoothed" : "Raw grid"}
                </button>
                <button
                  aria-pressed={more}
                  onClick={() => set({ more: !more, cell: null, page: 0 })}
                >
                  {more ? "Return to interval" : "More · full map"}
                </button>
              </div>
              <details className="ec-field-options">
                <summary>
                  Filters &amp; layers · {f.side || "Both sides"} ·{" "}
                  {f.phase || (f.includeBuy ? "Including buy" : "Live round")}
                </summary>
                <div className="ec-field-tools">
                  <label>
                    Side
                    <Picker
                      value={f.side}
                      choose={(picked, position) => change({ side: picked })}
                    >
                      {options(["attacker", "defender"], "Either")}
                    </Picker>
                  </label>
                  <label>
                    Phase
                    <Picker
                      value={f.phase}
                      choose={(picked, position) =>
                        change({
                          phase: picked,
                          includeBuy: picked === "Buy",
                        })
                      }
                    >
                      {options(["Buy", "Pre-plant", "Post-plant"], "All")}
                    </Picker>
                  </label>
                  {!f.phase && (
                    <label>
                      <input
                        type="checkbox"
                        checked={!!f.includeBuy}
                        onChange={() => change({ includeBuy: !f.includeBuy })}
                      />{" "}
                      Include buy
                    </label>
                  )}
                  <label>
                    Agent
                    <Picker
                      value={f.agent}
                      choose={(picked, position) => change({ agent: picked })}
                    >
                      {options(
                        people.map((p) => p.agent || ""),
                        "All",
                      )}
                    </Picker>
                  </label>
                  <label>
                    Ability
                    <Picker
                      value={f.ability}
                      choose={(picked, position) => change({ ability: picked })}
                    >
                      {options(data?.ability ?? [f.ability], "All")}
                    </Picker>
                  </label>
                  <label>
                    Item
                    <Picker
                      value={f.item}
                      choose={(picked, position) => change({ item: picked })}
                    >
                      {options(data?.item ?? [f.item], "All")}
                    </Picker>
                  </label>
                  <label>
                    Cell width
                    <Picker
                      value={size}
                      choose={(picked, position) => change({ cell: +picked })}
                    >
                      {resolutions.map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </Picker>
                  </label>
                  {sampled(metric) && (
                    <label>
                      Interval (ms)
                      <Picker
                        value={f.step}
                        choose={(picked, position) => change({ step: +picked })}
                      >
                        {intervals.map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </Picker>
                    </label>
                  )}
                  {(sampled(metric) || metric === "visits") && (
                    <label>
                      <input
                        type="checkbox"
                        checked={f.layer === "exact"}
                        onChange={() =>
                          change({
                            layer: f.layer === "exact" ? "living" : "exact",
                          })
                        }
                      />{" "}
                      Exact life only
                    </label>
                  )}
                  <label>
                    Scale
                    <Picker
                      value={s.scale}
                      choose={(picked, position) =>
                        set({ scale: picked as State["scale"] })
                      }
                    >
                      {["Auto", "Linear", "Square root", "Logarithmic"].map(
                        (v) => (
                          <option key={v}>{v}</option>
                        ),
                      )}
                    </Picker>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={s.markers}
                      onChange={() => set({ markers: !s.markers })}
                    />{" "}
                    Evidence points
                  </label>
                </div>
                {map && info && charts && (
                  <Reference
                    info={info}
                    map={map}
                    layer={layer}
                    check={charts.check}
                  />
                )}
              </details>
            </>
          }
        >
          <div className="ec-line">
            <h3>{cell ? "Cell " + cell.join(", ") : "Spatial evidence"}</h3>
            {cell && <button onClick={close}>Close</button>}
          </div>
          <small>
            {more
              ? "All eligible rounds in this map instance"
              : "Round " +
                round +
                " · " +
                ticks[lo].time +
                " – " +
                ticks[hi].time}{" "}
            · {f.side || "Both sides"} ·{" "}
            {f.phase || (f.includeBuy ? "All phases" : "Live round")}
          </small>
          {current && !current.groups && (
            <p role="alert">
              Cell evidence unavailable. Review access or narrow the scope.
            </p>
          )}
          {metric === "casts" && (
            <p>Attributed caster position only. Landing unknown.</p>
          )}
          {metric === "visits" && (
            <p>
              One contribution per player, round and cell. Repeat entries
              unknown.
            </p>
          )}
          {cell &&
            data?.groups.map((g, i) => {
              const c = current?.groups?.[i]?.cells[0];
              const present =
                c && c.x === cell[0] && c.y === cell[1] ? c : undefined;
              return (
                <div key={i} className="ec-cell-values">
                  <button
                    disabled={(chosen?.[i] ?? -1) < 0}
                    aria-pressed={i === group}
                    onClick={() => set({ group: i, page: 0 })}
                  >
                    {name(g.team)}
                  </button>
                  {present ? (
                    <>
                      <p>{numbers(present, metric)}</p>
                      <strong>
                        {present.presence
                          ? "Present in " +
                            present.presence.hits +
                            " of " +
                            present.presence.total +
                            " observable rounds (" +
                            present.presence.percent.toFixed(1) +
                            "%)"
                          : "Round frequency unavailable"}
                      </strong>
                    </>
                  ) : (
                    <p>
                      {!current
                        ? "Reading cell…"
                        : g.observable &&
                            g.cellCount === g.density.length &&
                            chosen?.[i] === -1
                          ? "Present in 0 of " +
                            g.observable +
                            " observable rounds (0%)"
                          : "No supported observation"}
                    </p>
                  )}
                </div>
              );
            })}
          {cell && main?.moments && (
            <>
              {main.cells[0]?.presence?.links.length ? (
                <details>
                  <summary>Matching observable rounds</summary>
                  {main.cells[0].presence.links.map((v) => (
                    <button key={v.round} onClick={() => jump(v)}>
                      Round {v.round} · {v.time}
                    </button>
                  ))}
                </details>
              ) : null}
              <h4>Supporting observations</h4>
              {main.moments.map((m, i) => (
                <div className="ec-moment" key={i}>
                  <strong>
                    {who(m.pid)} · {m.agent}
                  </strong>
                  <small>
                    {m.role} · {m.side} · {lifeLabel(m.state)} · XY{" "}
                    {m.xy.join(", ")}
                  </small>
                  <button
                    onClick={() =>
                      jump({
                        sid: m.sid,
                        mapId: m.mapId,
                        round: m.round,
                        index: m.index,
                        eventId: m.eventId,
                      })
                    }
                  >
                    Round {m.round} · #{m.index + 1} · {m.time}
                  </button>
                </div>
              ))}
              {offset > 0 && (
                <button onClick={() => set({ page: offset - 20 })}>
                  Previous observations
                </button>
              )}
              {offset + 20 < (main.momentCount ?? 0) && (
                <button onClick={() => set({ page: offset + 20 })}>
                  More observations
                </button>
              )}
            </>
          )}
          {!cell && (
            <p>
              Select a source cell for players, timing and replay. Shading
              between samples has no evidence of its own.
            </p>
          )}
          <button onClick={() => change({ metric: "deaths" })}>
            Death Heatmap
          </button>
          <details open={!cell}>
            <summary>Evidence table</summary>
            {data?.groups.map((g, i) => (
              <table key={i}>
                <caption>{name(g.team)}</caption>
                <thead>
                  <tr>
                    <th>Raw cell</th>
                    <th>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {g.density.slice(table, table + 20).map(([x, y, v]) => (
                    <tr key={x + "," + y}>
                      <td>
                        <button onClick={() => pin(i, x, y)}>
                          {x}, {y}
                        </button>
                      </td>
                      <td>{percent(v)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
            {table > 0 && (
              <button onClick={() => turn(table - 20)}>Previous cells</button>
            )}
            {data?.groups.some((g) => g.density.length > table + 20) && (
              <button onClick={() => turn(table + 20)}>More cells</button>
            )}
          </details>
        </Inspector>
      </div>
    </div>
  );
}
