import { useMemo } from "react";
import type { Tick } from "../replay";
import type { Page } from "../replay/model";
import { AgentIcon } from "../replay/Board";
import { ink } from "../replay/Marks";
import { norm } from "../../device-scope";
import type { SpatialMap } from "../../heat-plane";
import { Inspector } from "../replay/Inspector";
import { routes, formation } from "./analysis";
import { surface } from "./plane";
import type { Input, Mark } from "./render";
import { Scene, type Common } from "./Scene";
import { useInterval, relative, label } from "./Interval";

export function hull(points: Mark[]) {
  const sorted = [
    ...new Map(points.map((p) => [p.xy.join(), p])).values(),
  ].sort((a, b) => a.xy[0] - b.xy[0] || a.xy[1] - b.xy[1]);
  if (points.length === 2) return points;
  function half(rows: Mark[]) {
    const out: Mark[] = [];
    for (const m of rows) {
      while (out.length >= 2) {
        const a = out.at(-2)!.xy,
          b = out.at(-1)!.xy,
          c = m.xy;
        if ((b[0] - a[0]) * (c[1] - a[1]) > (b[1] - a[1]) * (c[0] - a[0]))
          break;
        out.pop();
      }
      out.push(m);
    }
    return out.slice(0, -1);
  }
  const result = half(sorted).concat(half(sorted.reverse()));
  return result.length >= 3 ? result : [];
}
export function roster(page: Page) {
  return [
    ...new Map(
      page.participants
        .filter((p) => p.teamId)
        .map((p) => [
          p.teamId!,
          p.team ||
            "Team " + (page.participants[0].teamId === p.teamId ? 1 : 2),
        ]),
    ).entries(),
  ];
}
export function Movement({
  page,
  ticks,
  state: s,
  set,
  reference,
  map,
  jump,
  activeTeam,
}: Common & {
  activeTeam?: string;
  map?: SpatialMap;
  page: Page;
  ticks: Tick[];
  jump: (i: number) => void;
}) {
  const people = page.participants,
    teams = roster(page),
    first = teams.find(([id]) => id === activeTeam)?.[0] ?? teams[0]?.[0],
    active = s.team ?? first,
    selected = s.teams ?? (first ? [first] : []);
  const form = s.formation,
    mode = form ? "Formation" : "Routes";
  const ns = useMemo(() => relative(ticks), [ticks]);
  const track = useMemo(
    () =>
      routes(
        ticks,
        people.map((p) => p.id),
        [0, ticks.length - 1],
        !form && s.exact,
      ),
    [ticks, people, form, s.exact],
  );
  const plane = useMemo(
    () =>
      surface(
        map?.name ?? "",
        reference.info,
        reference.layer.aligned,
        track.points.map((p) => p.xy),
        page.bounds,
        reference.layer.error,
      ),
    [
      track,
      page,
      map?.name,
      reference.info,
      reference.layer.aligned,
      reference.layer.error,
    ],
  );
  const person = (id: string) => people.find((p) => p.id === id)!;
  const side = (pid: string) => person(pid).teamId;
  const ids = people
    .filter((p) => !active || p.teamId === active)
    .map((p) => p.id);
  const picks = s.pids.filter((pid) => ids.includes(pid));
  const frames = useMemo(() => {
    const out = new Map<number, typeof track.points>();
    for (const p of track.points) {
      if (!(ns[p.i] >= 0)) continue;
      const at = out.get(p.i) ?? [];
      at.push(p);
      out.set(p.i, at);
    }
    return out;
  }, [track, ns]);
  const valid = new Map<number, number>();
  for (const [i, list] of frames) {
    if (
      form
        ? selected.length &&
          selected.every(
            (id) => list.filter((p) => side(p.pid) === id).length >= 2,
          )
        : list.some((p) => (picks.length ? picks : ids).includes(p.pid))
    ) {
      if (!valid.has(ns[i])) valid.set(ns[i], i);
    }
  }
  const { range, rail } = useInterval(
    mode,
    [...valid.keys()],
    s,
    set,
    !ns.length
      ? "Round start unavailable."
      : form
        ? selected.length
          ? "No common instant with two supported players per team."
          : "Choose a team."
        : "No supported observations.",
  );
  const [lo, hi, time] = range ?? [0, -1, -1],
    index = valid.get(time) ?? -1;
  const frame = frames.get(index) ?? [];
  const data = useMemo(() => {
    const visible = (p: (typeof track.points)[number]) =>
      picks.includes(p.pid) && ns[p.i] >= lo && ns[p.i] <= hi;
    function mark(p: (typeof track.points)[number]) {
      const alternate = side(p.pid) === teams[1]?.[0];
      return {
        ...p,
        id: JSON.stringify([p.pid, p.i]),
        tick: ticks[p.i].tickNs,
        alternate,
        ink: form
          ? alternate
            ? "#f585ab"
            : "#36c2ff"
          : ink(people.indexOf(person(p.pid))),
      };
    }
    const groups = selected.map((id) => {
      const result = formation(
        frame.filter((p) => side(p.pid) === id),
        index,
      );
      const members = people.filter((p) => p.teamId === id);
      const shape = hull(result.group.map(mark));
      return { id, shape, ...result, members };
    });
    const marks = (
      form ? groups.flatMap((g) => g.group) : track.points.filter(visible)
    ).map(mark);
    const input: Input = form
      ? {
          mode: "Formation",
          positions: marks,
          tick: ticks[index]?.tickNs ?? "",
          outlines: groups.map((g) => g.shape),
        }
      : {
          mode: "Routes",
          endpoints: marks,
          links: track.links
            .filter(([a, b]) => visible(a) && visible(b))
            .map(([a, b]) => [mark(a), mark(b)]),
        };
    return { input, groups, marks };
  }, [
    track,
    form,
    picks.join(),
    selected.join(),
    lo,
    hi,
    index,
    ns,
    people,
    plane,
  ]);
  return (
    <div className="ec-columns ec-movement">
      <div>
        <Scene
          {...{ reference, state: s, set, plane }}
          panel={mode}
          input={data.input}
          title={form ? "Formation" : "Historical Routes"}
          describe={(id) => {
            const m = data.marks.find((p) => p.id === id)!;
            const player = person(m.pid);
            const group = form
              ? data.groups.find((g) => g.id === player.teamId)
              : undefined;
            return {
              identity: (
                <>
                  <strong>{player.name}</strong>
                  {player.team}
                </>
              ),
              observation: (
                <>
                  <strong>
                    Round {page.roundId} · {label(ns[m.i])}
                  </strong>
                  {m.state === 2 ? "Exact life" : "Reconstructed life"}
                </>
              ),
              statistic: group ? (
                <>
                  <strong>
                    {group.group.length} of {group.members.length} together
                  </strong>
                  {group.mean !== null && (
                    <>Mean spacing {+group.mean.toFixed(2)} source units</>
                  )}
                </>
              ) : (
                <>
                  <strong>Route samples</strong>
                  {data.marks.filter((p) => p.pid === m.pid).length} in range
                </>
              ),
              replay: () => jump(m.i),
            };
          }}
        >
          {!form && !picks.length ? (
            <p>Choose players to show their routes.</p>
          ) : (
            !data.marks.length && <p>No eligible positions in this interval.</p>
          )}
        </Scene>
        {rail}
        <details>
          <summary>Limitations</summary>Lines join consecutive observations
          only. Gaps, missing positions and life changes interrupt links. The
          path between samples and wider coverage are unknown. Outlines describe
          one simultaneous sample.{" "}
          <a href="#analysis/limits">All limitations</a>
        </details>
      </div>
      <Inspector
        label="Spatial analysis"
        tools={
          <div className="ec-line">
            {["Historical Routes", "Formation"].map((text, i) => (
              <button
                key={text}
                aria-pressed={form === !!i}
                onClick={() => set({ formation: !!i, inspect: undefined })}
              >
                {text}
              </button>
            ))}
          </div>
        }
      >
        {form ? (
          <>
            {!selected.length && <p>Choose a team.</p>}
            {teams.map(([id, name], i) => {
              const g = data.groups.find((x) => x.id === id);
              return (
                <div className="sp-team" key={id}>
                  <button
                    aria-pressed={!!g}
                    onClick={() =>
                      set({
                        teams: g
                          ? selected.filter((v) => v !== id)
                          : [...selected, id],
                      })
                    }
                  >
                    {i ? "■" : "●"} {name}
                  </button>
                  {g &&
                    (g.mean === null ? (
                      <p>No simultaneous pair available.</p>
                    ) : (
                      <p>
                        {g.group.length} of {g.members.length} observed together
                        at {label(time)} ·{" "}
                        {g.group.length === 2
                          ? "pair"
                          : g.shape.length
                            ? "outer boundary of " + g.shape.length + " players"
                            : "aligned or overlapping positions"}
                        . Mean spacing {+g.mean.toFixed(2)} source units.
                        Nearest pair {person(g.pairs[0].a.pid).name} and{" "}
                        {person(g.pairs[0].b.pid).name},{" "}
                        {+g.pairs[0].gap.toFixed(2)} units apart.{" "}
                        {g.members.length > g.group.length &&
                          "Missing " +
                            g.members
                              .filter(
                                (p) => !g.group.some((m) => m.pid === p.id),
                              )
                              .map((p) => p.name)
                              .join(", ") +
                            ". "}
                        Relative concentration and wider coverage unknown.
                      </p>
                    ))}
                </div>
              );
            })}
          </>
        ) : (
          <>
            <div className="sp-row">
              <select
                aria-label="Movement team"
                value={active}
                onChange={(e) => set({ team: e.target.value })}
              >
                {teams.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
                <option value="">Both teams</option>
              </select>
              <label>
                <input
                  type="checkbox"
                  checked={s.exact}
                  onChange={() => set({ exact: !s.exact })}
                />{" "}
                Exact life only
              </label>
            </div>
            {people.map((p, i) => {
              if (!ids.includes(p.id)) return null;
              const checked = s.pids.includes(p.id),
                enabled = track.points.some(
                  (m) => m.pid === p.id && ns[m.i] >= 0,
                );
              return (
                <button
                  className="sp-person"
                  key={p.id}
                  aria-pressed={checked}
                  disabled={!enabled}
                  onClick={() =>
                    set({
                      pids: checked
                        ? s.pids.filter((v) => v !== p.id)
                        : [...s.pids, p.id],
                    })
                  }
                >
                  <span style={{ color: ink(i) }}>
                    {side(p.id) === teams[1]?.[0] ? "■" : "●"}
                  </span>
                  <svg
                    aria-hidden
                    width="36"
                    height="36"
                    viewBox="-18 -18 36 36"
                  >
                    <AgentIcon
                      name={p.agent || "?"}
                      url={reference.data?.portraits?.[norm(p.agent)]}
                    />
                  </svg>
                  <span>
                    {p.name}
                    <small>
                      {p.agent || "Unknown agent"} · {p.team}
                      {!enabled && " · No supported position"}
                    </small>
                  </span>
                </button>
              );
            })}
          </>
        )}
      </Inspector>
    </div>
  );
}
