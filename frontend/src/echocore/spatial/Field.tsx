import { useEffect, useMemo, useRef, useState } from "react";
import {
  metrics,
  intervals,
  resolutions,
  sampled,
  usesLife,
  type Metric,
  type HeatFilter,
  type Track,
} from "../../device-tactics";
import type { SpatialMap } from "../../heat-plane";
import type { Page, ReplayRead } from "../replay/model";
import type { Tick } from "../replay";
import type { Link } from "../replay/identity";
import { Picker } from "../design-system/Picker";
import { Inspector } from "../replay/Inspector";
import { tracks, additional } from "./analysis";
import { roster } from "./Movement";
import { Scene, type Common } from "./Scene";
import { surface } from "./plane";
import { label, relative, useInterval } from "./Interval";
import { panels, product } from "./products";
import type { Mask } from "./containment";
const percent = (n: number) =>
  n > 0 && n < 0.0001 ? "<0.01%" : (n * 100).toFixed(2) + "%";
const units: Record<Metric, string> = {
  exposure: "supported seconds",
  occupancy: "supported windows",
  visits: "distinct player-rounds per cell",
  observations: "player timestamps",
  damage: "damage events",
  kills: "opposing kills",
  deaths: "victim deaths",
  casts: "caster activations",
  plants: "completed plants",
};
function MetricChoice({
  metric,
  choose,
}: {
  metric: Metric;
  choose: (m: Metric) => void;
}) {
  const [open, show] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const close = () => {
    show(false);
    button.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) show(false);
    };
    document.addEventListener("pointerdown", outside);
    root.current
      ?.querySelector<HTMLButtonElement>('[aria-selected="true"]')
      ?.focus();
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <div
      ref={root}
      className="sp-metric"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          close();
          return;
        }
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
        e.preventDefault();
        e.stopPropagation();
        if (!open) return show(true);
        const rows = Array.from(
          root.current!.querySelectorAll<HTMLButtonElement>('[role="option"]'),
        );
        const i = rows.indexOf(document.activeElement as HTMLButtonElement);
        rows[
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? rows.length - 1
              : (i + (e.key === "ArrowDown" ? 1 : -1) + rows.length) %
                rows.length
        ]?.focus();
      }}
    >
      <button
        ref={button}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => show(!open)}
      >
        Heatmap metric · {metrics[metric]}
      </button>
      {open && (
        <div role="listbox" aria-label="Heatmap metric">
          {Object.entries(metrics).map(([k, v]) => (
            <button
              key={k}
              role="option"
              aria-label={v}
              aria-selected={k === metric}
              tabIndex={k === metric ? 0 : -1}
              onClick={() => {
                choose(k as Metric);
                close();
              }}
            >
              {v}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
type Input = Common & {
  page: Page;
  ticks: Tick[];
  map?: SpatialMap;
  read: ReplayRead;
  path: string;
  rounds: number[];
  jump: (r: Link) => void;
  mask?: Mask;
};
export function Field({
  state: s,
  set,
  reference,
  page,
  ticks,
  map,
  read,
  path,
  rounds,
  jump,
  mask,
}: Input) {
  const { filter: f, more } = s,
    metric = f.metric!,
    size = f.cell!,
    timed = sampled(metric),
    living = usesLife(metric);
  const teams = roster(page),
    people = page.participants;
  const name = (team: string) =>
    teams.find(([id]) => team === id)?.[1] ?? "Both teams";
  const change = (patch: Partial<HeatFilter>) =>
    set({ filter: { ...f, ...patch } });
  const [extra, load] = useState<{ page: Page; rows?: Track[] }>();
  const active = useMemo(() => tracks(page, ticks), [page, ticks]);
  useEffect(() => {
    if (!more) return;
    const ac = new AbortController();
    additional(page, rounds, path, read, ac.signal)
      .then((rows) => {
        if (!ac.signal.aborted) load({ page, rows });
      })
      .catch(() => {
        if (!ac.signal.aborted) load({ page });
      });
    return () => {
      ac.abort();
      load(undefined);
    };
  }, [more, page, rounds.join(), path, read]);
  const rows = useMemo(
    () =>
      !more
        ? active
        : extra?.page === page && extra.rows
          ? [...active, ...extra.rows]
          : [],
    [more, active, extra, page],
  );
  const plane = useMemo(
    () =>
      surface(
        map?.name ?? "",
        reference.info,
        reference.layer.aligned,
        rows.flatMap((r) => r.events.flatMap((p) => (p.xy ? [p.xy] : []))),
        page.bounds,
        reference.layer.error,
      ),
    [
      map?.name,
      reference.info,
      reference.layer.aligned,
      reference.layer.error,
      page,
      rows,
    ],
  );
  const ns = useMemo(() => relative(ticks), [ticks]);
  const support = useMemo(() => {
    const r = active.find(
      (r) =>
        r.valid &&
        (!f.team || r.team === f.team || r.team === f.compare) &&
        (!f.pid || r.pid === f.pid) &&
        (!f.side || r.side === f.side) &&
        (!f.agent || r.agent === f.agent),
    );
    if (!r || !ns.length || (f.phase && f.phase !== "Buy" && r.plant == null))
      return [];
    const begin =
      f.phase === "Post-plant"
        ? r.plant!
        : f.includeBuy && (!f.phase || f.phase === "Buy")
          ? (r.buy ?? 0)
          : 0;
    const end =
      f.phase === "Pre-plant" ? r.plant! : f.phase === "Buy" ? 0 : r.duration;
    return r.events
      .filter((p) => p.t >= begin && p.t <= end && begin < end)
      .map((p) => ns[p.index]);
  }, [active, ns, f]);
  const { range, rail } = useInterval(
    "Heatmap",
    support,
    s,
    set,
    "No supported round interval.",
  );
  const lo = range ? ns.indexOf(range[0]) : -1,
    hi = range ? ns.lastIndexOf(range[1]) : -1;
  const [epoch, refresh] = useState(0);
  useEffect(() => {
    if (!mask || mask.pin.until <= Date.now()) return;
    const id = setTimeout(
      () => refresh((n) => n + 1),
      Math.min(2147483647, mask.pin.until - Date.now()),
    );
    return () => clearTimeout(id);
  }, [mask, epoch]);
  const result = useMemo(() => {
    if (!rows.length || (!more && lo < 0)) return;
    const query: HeatFilter = {
      ...f,
      round: more ? 0 : page.roundId,
      range: more ? undefined : [lo, hi],
    };
    try {
      return [
        product(rows, query, plane, mask),
        ...(f.compare
          ? [product(rows, { ...query, team: f.compare, pid: "" }, plane, mask)]
          : []),
      ];
    } catch {
      return null;
    }
  }, [rows, f, more, lo, hi, plane, page, mask, epoch]);
  const fields = useMemo(
    () => result && panels(result, size, s.smooth ? s.radius : 0, s.scale),
    [result, size, s.smooth, s.radius, s.scale],
  );
  const options = useMemo(() => {
    const abilities = new Set<string>(),
      items = new Set<string>();
    for (const r of rows)
      for (const p of r.events) {
        if (p.ability) abilities.add(p.ability);
        if (p.item) items.add(p.item);
        if (p.held) items.add("Operator");
      }
    return { abilities: [...abilities].sort(), items: [...items].sort() };
  }, [rows]);
  function field(
    title: string,
    value: string | number,
    values: (string | number)[],
    onChange: (v: string) => void,
    reason = "",
    all = "",
  ) {
    return (
      <label>
        {title}
        <Picker
          aria-label={title}
          value={value}
          choose={onChange}
          disabled={!!reason}
        >
          {all && <option value="">{all}</option>}
          {values.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </Picker>
        {reason && <small>{reason}</small>}
      </label>
    );
  }
  return (
    <div className="ec-field">
      <div className="ec-columns">
        <div>
          <div className="ec-field-maps">
            {result && fields ? (
              result.map(
                ({ anchors, summary: g, cells, total, withheld }, i) => {
                  const input = fields[i],
                    opportunities =
                      metric === "exposure"
                        ? g.requested
                        : metric === "occupancy"
                          ? g.expected
                          : !living && metric !== "observations"
                            ? g.eligibleActions
                            : undefined;
                  const shown = +total.toFixed(4);
                  return (
                    <Scene
                      key={i}
                      {...{ state: s, set, reference, plane, input }}
                      panel={input.mode + i}
                      title={
                        name(g.team) +
                        " · " +
                        (metric === "deaths"
                          ? "Death Heatmap"
                          : metrics[metric])
                      }
                      describe={(id) => {
                        const p = anchors.find((v) => v.id === id)!,
                          bin = cells.get(p.cell)!;
                        return {
                          identity: (
                            <>
                              <strong>
                                {people.find((v) => v.id === p.pid)?.name ||
                                  "Unknown player"}
                              </strong>
                              {name(p.team)}
                            </>
                          ),
                          statistic: (
                            <>
                              <strong>
                                {+bin.value.toFixed(4)} {units[metric]}
                              </strong>
                              {percent(bin.value / total)} · {bin.count}{" "}
                              {bin.count === 1 ? "sample" : "samples"}
                            </>
                          ),
                          observation: (
                            <>
                              <strong>
                                Round {p.round} · {label(p.time)}
                              </strong>
                              {living &&
                                (p.state === 2
                                  ? "Exact life"
                                  : "Reconstructed life")}
                            </>
                          ),
                          replay: () =>
                            jump({
                              sid: page.matchId,
                              mapId: page.mapId,
                              round: p.round,
                              index: p.index,
                              eventId: p.eventId,
                            }),
                        };
                      }}
                    >
                      <div className="sp-legend">
                        <strong>{input.prepared.label}</strong>
                        <span>
                          {units[metric]} · {shown} · {anchors.length} located{" "}
                          {anchors.length === 1 ? "sample" : "samples"}
                        </span>
                        {opportunities != null ? (
                          <span>
                            {opportunities
                              ? percent(total / opportunities) +
                                " of " +
                                +opportunities.toFixed(4)
                              : "No qualifying opportunities"}{" "}
                            {metric === "exposure"
                              ? "roster seconds including dead and unknown"
                              : metric === "occupancy"
                                ? "roster windows"
                                : "eligible events"}
                          </span>
                        ) : (
                          <span>
                            {g.fresh} reported positions across {g.events}{" "}
                            player records · {g.rounds} rounds
                          </span>
                        )}
                        {(cells.size > 4096 || anchors.length > 512) && (
                          <small>
                            Rendered in batches · all contributions included
                          </small>
                        )}
                        {!anchors.length && (
                          <span>
                            {!g.rounds || g.excluded
                              ? "Evidence unavailable for this selection."
                              : opportunities
                                ? "No located contributions."
                                : "No matching samples."}
                          </span>
                        )}
                        {!!(
                          g.excluded ||
                          g.conflicts ||
                          withheld ||
                          g.gaps
                        ) && (
                          <small>
                            Partial support · unsupported observations excluded.
                          </small>
                        )}
                        {!!total && (
                          <>
                            <div className="sp-ramp" />
                            <span>
                              0 – {percent(input.peak)} · {s.scale} · located
                              weight
                            </span>
                          </>
                        )}
                      </div>
                    </Scene>
                  );
                },
              )
            ) : (
              <p role="status">
                {more && extra?.page !== page
                  ? "Reading permitted rounds…"
                  : "Evidence unavailable for this selection."}
              </p>
            )}
          </div>
          {!more && rail}
          <details>
            <summary>Limitations</summary>Shading represents the distribution of
            located evidence. Unverified walls may allow spread. Each team has
            its own denominator. Select a location or use the arrow keys for
            individual samples. <a href="#analysis/limits">All limitations</a>
          </details>
        </div>
        <Inspector
          label="Heatmap controls"
          tools={
            <MetricChoice
              metric={metric}
              choose={(metric) =>
                change({ metric, ability: metric === "casts" ? f.ability : "" })
              }
            />
          }
        >
          <div className="sp-shortcuts">
            <Picker
              aria-label="Heatmap team"
              value={f.team}
              choose={(team) => change({ team, pid: "", compare: "" })}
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
              choose={(pid) => change({ pid, compare: "" })}
            >
              <option value="">All players</option>
              {people
                .filter((p) => !f.team || p.teamId === f.team)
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
                    team: f.compare ? "" : f.team || teams[0][0],
                    compare: f.compare
                      ? ""
                      : teams.find(
                          ([id]) =>
                            id !== f.team && id !== (f.team || teams[0][0]),
                        )![0],
                    pid: "",
                  })
                }
              >
                Compare teams
              </button>
            )}
            <label>
              <input
                type="checkbox"
                checked={!!plane.atlas && s.smooth}
                disabled={!plane.atlas}
                onChange={() => set({ smooth: !s.smooth })}
              />{" "}
              Smoothing{!plane.atlas && " · artwork required"}
            </label>
            {field(
              "Interval (ms)",
              f.step!,
              intervals,
              (step) => change({ step: +step }),
              timed ? "" : "Sampled metrics only",
            )}
            {field(
              "Life",
              f.layer === "exact"
                ? "Exact life"
                : "Exact + reconstructed alive",
              ["Exact life", "Exact + reconstructed alive"],
              (v) => change({ layer: v === "Exact life" ? "exact" : "living" }),
              living ? "" : "Independent of life",
            )}
            {rounds.length > 1 && (
              <button
                aria-pressed={more}
                onClick={() => set({ more: !more, inspect: undefined })}
              >
                {more ? "Return to round interval" : "All rounds on this map"}
              </button>
            )}
          </div>
          <details
            className="ec-field-options"
            open={s.filtersOpen}
            onToggle={(e) => {
              if (e.currentTarget.open !== s.filtersOpen)
                set({ filtersOpen: e.currentTarget.open });
            }}
          >
            <summary>
              Filters &amp; layers{" "}
              {[f.side, f.phase, f.agent, f.item, f.ability]
                .filter(Boolean)
                .join(" · ")}
            </summary>
            <div className="sp-grid">
              {field(
                "Side",
                f.side,
                ["attacker", "defender"],
                (side) => change({ side }),
                "",
                "Either",
              )}
              {field(
                "Phase",
                f.phase,
                ["Buy", "Pre-plant", "Post-plant"],
                (phase) => change({ phase, includeBuy: phase === "Buy" }),
                "",
                "All",
              )}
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
              {field(
                "Agent",
                f.agent,
                [...new Set(people.flatMap((p) => (p.agent ? [p.agent] : [])))],
                (agent) => change({ agent }),
                people.some((p) => p.agent) ? "" : "No agents recorded",
                "All",
              )}
              {field(
                "Ability",
                f.ability,
                options.abilities,
                (ability) => change({ ability }),
                metric !== "casts"
                  ? "Casts only"
                  : !options.abilities.length
                    ? "No casts recorded"
                    : "",
                "All",
              )}
              {field(
                "Item",
                f.item,
                options.items,
                (item) => change({ item }),
                !options.items.length ? "No items recorded" : "",
                "All",
              )}
              {field("Cell width", size, resolutions, (cell) =>
                change({ cell: +cell }),
              )}
              {field(
                "Scale",
                s.scale,
                ["Raw bands", "Linear", "Square root", "Log"],
                (scale) => set({ scale }),
              )}
              {field(
                "Radius (cells)",
                s.radius,
                [1, 2, 3, 4, 5, 6],
                (radius) => set({ radius: +radius }),
                !s.smooth || !plane.atlas ? "Requires smoothing" : "",
              )}
              <label>
                Opacity · {s.opacity}%
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={s.opacity}
                  onChange={(e) => set({ opacity: +e.target.value })}
                />
              </label>
            </div>
          </details>
        </Inspector>
      </div>
    </div>
  );
}
