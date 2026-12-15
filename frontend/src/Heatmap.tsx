import { useEffect, useMemo, useRef, useState } from "react";
import { CELL, STEP, type HeatFilter, type Page } from "./device-tactics";
import { norm, type Game } from "./device-scope";
import type { Workspace } from "./Device";
import { Table } from "./Shell";
import type { Link } from "./Death";

type Atlas = {
  displayName: string;
  uuid: string;
  displayIcon: string;
  mapUrl: string;
  xMultiplier: number;
  yMultiplier: number;
  xScalarToAdd: number;
  yScalarToAdd: number;
  callouts: { location: { x: number; y: number } }[];
};
type Basis = {
  uuid: string;
  version: string;
  patch: string;
  floor: string;
  units: boolean;
  controls: [number, number, number, number][];
  holdouts: [number, number, number, number][];
};
type Catalog = {
  version: string;
  maps: Atlas[];
  roles: Record<string, string>;
};
let cached: Promise<Catalog> | undefined;
let requests = 0;
export function catalog() {
  const read = async (path: string, cap: number) => {
    if (++requests > 20) throw Error("quota");
    const res = await fetch("https://valorant-api.com/v1/" + path, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok || !res.body) throw Error();
    const reader = res.body.getReader(),
      decoder = new TextDecoder();
    let size = 0,
      text = "";
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if ((size += value.length) > cap) throw Error();
        text += decoder.decode(value, { stream: true });
      }
    } finally {
      await reader.cancel();
    }
    return JSON.parse(text + decoder.decode()).data;
  };
  return (cached ??= (async () => {
    const version = (await read("version", 16384)).version;
    const [maps, agents] = await Promise.all([
      read("maps", 524288),
      read("agents", 1048576).catch(() => []),
    ]);
    if (!version || !Array.isArray(maps)) throw Error();
    const roles: Record<string, string> = {};
    for (const a of agents)
      if (a.role?.displayName) roles[norm(a.displayName)] = a.role.displayName;
    return { version, maps, roles };
  })().catch((e) => {
    cached = undefined;
    throw e;
  }));
}
// Same signed affine convention and tolerance as backend.calibration.atlas.
// Catalog callouts test the catalog plane only. GRID needs independent evidence.
export function project(a: Atlas, x: number, y: number) {
  const u = a.xMultiplier * y + a.xScalarToAdd,
    v = a.yMultiplier * x + a.yScalarToAdd;
  if (!(
    a.xMultiplier > 0 &&
    a.yMultiplier < 0 &&
    u >= 0 &&
    u <= 1 &&
    v >= 0 &&
    v <= 1
  ))
    return;
  return [u, v];
}
export function calibration(
  a: Atlas | undefined,
  version: string,
  patch: string,
  b?: Basis,
) {
  if (
    !a?.uuid ||
    !a.mapUrl ||
    !version ||
    !Array.isArray(a.callouts) ||
    !a.callouts.some(
      (c) => c.location && project(a, c.location.x, c.location.y),
    )
  )
    return "Unavailable";
  if (
    !b ||
    !b.floor ||
    !b.units ||
    b.version !== version ||
    b.uuid !== a.uuid ||
    !patch ||
    patch !== version.split(".").slice(0, 2).join(".") ||
    patch !== b.patch ||
    b.controls.length < 3 ||
    !b.holdouts.length
  )
    return "Provisional";
  const points = [...b.controls, ...b.holdouts];
  const [[x, y], [u, v]] = b.controls;
  if (
    !b.controls.some(
      ([a, b]) => Math.abs((a - x) * (v - y) - (b - y) * (u - x)) > 1e-10,
    ) ||
    new Set(points.map((p) => p.slice(0, 2).join(","))).size !== points.length
  )
    return "Provisional";
  return points.every(([x, y, u, v]) => {
    const p = project(a, x, y);
    return (
      p &&
      Math.hypot(p[0] - u, p[1] - v) <= 1e-6 &&
      Math.hypot(
        (v - a.yScalarToAdd) / a.yMultiplier - x,
        (u - a.xScalarToAdd) / a.xMultiplier - y,
      ) *
        Math.max(a.xMultiplier, -a.yMultiplier) <=
        1e-6
    );
  })
    ? "Verified"
    : "Provisional";
}
const fmt = (n: number) => n.toFixed(2);
type Group = Page["groups"][number];
type View = { z: number; x: number; y: number };
const initial = { z: 1, x: 0, y: 0 };
function color(share: number, peak: number) {
  const f = peak > 0 ? Math.sqrt(share / peak) : 0;
  return "hsl(" + (214 - 205 * f) + " 84% " + (45 + 12 * f) + "%)";
}
function Density({
  group,
  all,
  smooth,
  view,
  move,
  inspect,
  atlas,
}: {
  group: Group;
  all: Page["groups"];
  smooth: boolean;
  view: View;
  move: (v: View) => void;
  inspect: (i: number) => void;
  atlas?: Atlas;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    drag = useRef<{ x: number; y: number; view: View } | null>(null);
  const [hover, hint] = useState("");
  const { peak, boxes } = useMemo(() => {
    const cells = all.flatMap((g) => g.density),
      peak = Math.max(0, ...cells.map((p) => p[2]));
    const left = Math.min(...cells.map((p) => p[0])),
      top = Math.max(...cells.map((p) => p[1])) + CELL;
    const width = Math.max(...cells.map((p) => p[0])) - left + CELL,
      height = top - Math.min(...cells.map((p) => p[1]));
    const scale = 920 / Math.max(width, height);
    const boxes = group.density.map(([x, y, s]) => {
      const p = atlas && project(atlas, x + CELL, y),
        q = atlas && project(atlas, x, y + CELL);
      const [l, t, w, h] =
        p && q
          ? [
              p[0] * 1000,
              p[1] * 1000,
              (q[0] - p[0]) * 1000,
              (q[1] - p[1]) * 1000,
            ]
          : [
              (1000 - width * scale) / 2 + (x - left) * scale,
              (1000 - height * scale) / 2 + (top - y - CELL) * scale,
              scale * CELL,
              scale * CELL,
            ];
      return { l, t, w, h, x, y, s };
    });
    return { peak, boxes };
  }, [group, all, atlas]);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, 1000, 1000);
    ctx.setTransform(
      view.z,
      0,
      0,
      view.z,
      500 * (1 - view.z) + view.x,
      500 * (1 - view.z) + view.y,
    );
    for (const { l, t, w, h, s } of boxes) {
      if (smooth) {
        const radius = Math.min(w, h) / 2;
        const gradient = ctx.createRadialGradient(
          l + w / 2,
          t + h / 2,
          0,
          l + w / 2,
          t + h / 2,
          radius,
        );
        gradient.addColorStop(0, color(s, peak));
        gradient.addColorStop(0.55, color(s, peak));
        gradient.addColorStop(1, "transparent");
        ctx.fillStyle = gradient;
      } else ctx.fillStyle = color(s, peak);
      ctx.fillRect(l, t, Math.max(0.1, w - 0.8), Math.max(0.1, h - 0.8));
    }
  }, [boxes, peak, view, smooth]);
  if (!boxes.length) return <p>No supported density for these filters.</p>;
  return (
    <figure className="density">
      <canvas
        ref={canvas}
        width="1000"
        height="1000"
        role="img"
        tabIndex={0}
        aria-label="XY density. Arrow keys pan. Use the evidence table for keyboard inspection."
        style={{
          backgroundImage: atlas
            ? 'url("' + atlas.displayIcon + '")'
            : undefined,
          backgroundSize: view.z * 100 + "%",
          backgroundPosition:
            "calc(50% + " + view.x / 10 + "%) calc(50% + " + view.y / 10 + "%)",
        }}
        onKeyDown={(e) => {
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            move({
              ...view,
              x:
                view.x +
                (e.key === "ArrowLeft" ? 50 : e.key === "ArrowRight" ? -50 : 0),
              y:
                view.y +
                (e.key === "ArrowUp" ? 50 : e.key === "ArrowDown" ? -50 : 0),
            });
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, view };
        }}
        onPointerCancel={() => (drag.current = null)}
        onPointerMove={(e) => {
          const bounds = e.currentTarget.getBoundingClientRect(),
            d = drag.current;
          if (d) {
            move({
              ...view,
              x: d.view.x + ((e.clientX - d.x) * 1000) / bounds.width,
              y: d.view.y + ((e.clientY - d.y) * 1000) / bounds.height,
            });
            return;
          }
          const x =
              (((e.clientX - bounds.left) * 1000) / bounds.width -
                500 -
                view.x) /
                view.z +
              500,
            y =
              (((e.clientY - bounds.top) * 1000) / bounds.height -
                500 -
                view.y) /
                view.z +
              500;
          const cell = boxes.find(
            (b) => x >= b.l && x < b.l + b.w && y >= b.t && y < b.t + b.h,
          );
          hint(
            cell
              ? cell.x + ", " + cell.y + " · " + fmt(100 * cell.s) + "%"
              : "",
          );
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d || Math.hypot(d.x - e.clientX, d.y - e.clientY) > 5) return;
          const bounds = e.currentTarget.getBoundingClientRect();
          const x =
              (((e.clientX - bounds.left) * 1000) / bounds.width -
                500 -
                view.x) /
                view.z +
              500,
            y =
              (((e.clientY - bounds.top) * 1000) / bounds.height -
                500 -
                view.y) /
                view.z +
              500;
          const i = boxes.findIndex(
            (b) => x >= b.l && x < b.l + b.w && y >= b.t && y < b.t + b.h,
          );
          if (i >= 0) inspect(i);
        }}
      />
      <figcaption>
        {hover || "Select a cell for its first recorded event."}
      </figcaption>
      <div
        className="scale"
        style={{
          background:
            "linear-gradient(to right," +
            Array.from({ length: 11 }, (_, i) => color(i / 10, 1)).join(",") +
            ")",
        }}
      />
      <small>
        Low · 0% to {fmt(peak * 100)}% of this sample · High · square-root scale
      </small>
    </figure>
  );
}
export function Heatmap({
  sid,
  map,
  d,
  team,
  player,
  round,
}: {
  sid: string;
  map: Game;
  d: Workspace;
  team: string;
  player?: string;
  round: number;
}) {
  const [filter, set] = useState<HeatFilter>({
    team,
    compare: "",
    pid: player ?? "",
    agent: d.filters?.agent ?? "",
    side: "",
    phase: "",
    round: 0,
    ability: d.filters?.ability ?? "",
    item: d.filters?.equipment ?? "",
    all: false,
    layer: "living",
  });
  const [offset, page] = useState(0),
    [selected, select] = useState(-1),
    [data, save] = useState<Page>(),
    [message, tell] = useState(""),
    [view, move] = useState(initial),
    [smooth, soften] = useState(false);
  const [reference, load] = useState<Catalog>(),
    [failed, fail] = useState(false),
    [enabled, enable] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const parent = root.current?.closest("details");
    if (!parent) return;
    const toggle = () => {
      if (parent.open) enable(true);
    };
    toggle();
    parent.addEventListener("toggle", toggle);
    return () => parent.removeEventListener("toggle", toggle);
  }, []);
  useEffect(() => {
    if (!enabled) return;
    let valid = true;
    catalog()
      .then((c) => {
        if (valid) load(c);
      })
      .catch(() => fail(true));
    return () => {
      valid = false;
    };
  }, [enabled]);
  useEffect(() => {
    if (!enabled || !d.client) return;
    const ac = new AbortController();
    tell("Reading indexed observations…");
    d.client
      .call<Page>(
        "tactics",
        { sid, mapId: map.mapId, filter, offset },
        ac.signal,
      )
      .then((r) => {
        if (!ac.signal.aborted) {
          save(r);
          tell("");
        }
      })
      .catch(() => {
        if (!ac.signal.aborted) {
          save(undefined);
          tell(
            "Evidence unavailable. Narrow the sample or renew device access.",
          );
        }
      });
    return () => ac.abort();
  }, [filter, offset, enabled, d.client, sid, map.mapId, d.assignments]);
  const change = (p: Partial<HeatFilter>) => {
    set({ ...filter, ...p });
    page(0);
    select(-1);
    move(initial);
  };
  const maps = [...d.reports].flatMap(([id, games]) =>
    games.filter(
      (g) =>
        d.ready.some((a) => a.sid === id && a.mapId === g.mapId) &&
        g.name === map.name &&
        g.patch === map.patch,
    ),
  );
  const people = maps.flatMap((m) => m.participants);
  const teams = new Map(
    people
      .filter(
        (p) =>
          filter.all || map.participants.some((v) => v.teamId === p.teamId),
      )
      .map((p) => [p.teamId, p.team]),
  );
  const field = (
    label: string,
    k: "agent" | "side" | "phase" | "ability" | "item",
    values: string[],
  ) => (
    <label>
      {label}
      <select
        value={filter[k]}
        onChange={(e) => change({ [k]: e.target.value })}
      >
        <option value="">All</option>
        {[...new Set([...values, filter[k]])].filter(Boolean).map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
  const candidates = reference?.maps.filter(
    (m) => norm(m.displayName) === norm(map.name),
  );
  const atlas = candidates?.length === 1 ? candidates[0] : undefined;
  const icon =
    atlas?.displayIcon &&
    atlas.uuid &&
    new RegExp(
      "^https://media[.]valorant-api[.]com/maps/[a-f0-9-]+/displayicon[.]png$",
      "i",
    ).test(atlas.displayIcon) &&
    atlas.displayIcon
      .toLowerCase()
      .includes("/" + atlas.uuid.toLowerCase() + "/") &&
    !failed
      ? atlas.displayIcon
      : "";
  const state = calibration(
    atlas,
    reference?.version ?? "",
    map.quality?.patchVerified ? map.patch : "",
  );
  const overlay =
    state === "Verified" &&
    icon &&
    data?.groups.every((g) =>
      g.density.every(
        ([x, y]) =>
          project(atlas!, x, y) && project(atlas!, x + CELL, y + CELL),
      ),
    )
      ? atlas
      : undefined;
  const jump = (r: Link) => (
    <button onClick={() => d.visit(r)}>
      {r.sid} · Round {r.round} · event {(r.index ?? 0) + 1}
    </button>
  );
  const pages = Math.max(
    1,
    ...(data?.groups.map((g) =>
      Math.ceil(Math.max(g.sampleCount, g.markCount, g.cellCount) / 20),
    ) ?? []),
  );
  return (
    <section ref={root} aria-label="Position heatmap">
      <h3>
        {map.name} · {map.patch || "Unverified patch"} · {CELL} × {CELL} source
        units
      </h3>
      <div className="fields">
        {(["team", "compare"] as const).map((k) => (
          <label key={k}>
            {k === "team" ? "Team heatmap" : "Compare with"}
            <select
              value={filter[k]}
              onChange={(e) =>
                change({
                  [k]: e.target.value,
                  pid: "",
                  ...(k === "team" ? { compare: "" } : {}),
                })
              }
            >
              {k === "compare" && <option value="">No comparison</option>}
              {[...teams]
                .filter(([id]) => k === "team" || id !== filter.team)
                .map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
            </select>
          </label>
        ))}
        <label>
          Historical participant
          <select
            value={filter.pid}
            onChange={(e) => change({ pid: e.target.value, compare: "" })}
          >
            <option value="">All team members</option>
            {[
              ...new Map(
                people
                  .filter((p) => p.teamId === filter.team)
                  .map((p) => [p.id, p.name]),
              ),
            ].map(([id, name]) => (
              <option value={id} key={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {field(
          "Agent",
          "agent",
          people.map((p) => p.agent),
        )}
        {field("Round side", "side", ["attacker", "defender"])}
        <label>
          Round filter
          <select
            value={filter.round}
            onChange={(e) => change({ round: Number(e.target.value) })}
          >
            <option value={0}>All eligible rounds</option>
            {map.rounds.map((n) => (
              <option value={n} key={n}>
                {n}
                {n === round ? " · focused" : ""}
              </option>
            ))}
          </select>
        </label>
        {field("Round phase", "phase", ["Pre-plant", "Post-plant"])}
        {field("Recorded ability", "ability", data?.ability ?? [])}
        {field("Recorded equipment", "item", data?.item ?? [])}
        <label>
          Evidence layer
          <select
            value={filter.layer}
            onChange={(e) => change({ layer: e.target.value })}
          >
            <option value="living">Exposure · exact and bounded alive</option>
            <option value="exact">Exposure · exact alive only</option>
            <option value="observations">
              Reported XY · all living states
            </option>
          </select>
        </label>
      </div>
      <label className="check">
        <input
          type="checkbox"
          checked={filter.all}
          disabled={!map.quality?.patchVerified || !map.patch}
          onChange={(e) =>
            change({
              all: e.target.checked,
              ...(!e.target.checked
                ? { team, compare: "", pid: player ?? "" }
                : {}),
            })
          }
        />
        Combine indexed {map.name} series with confirmed patch {map.patch}
      </label>
      <p>
        {filter.all
          ? "Only compatible indexed series from this selection."
          : "Focused series only."}{" "}
        {data?.sources.length ?? 0} source series. Use the selected series and
        map controls above to change patch. Equipment matches recorded inventory
        or attributed use. Possession alone cannot establish use. A cast
        location cannot prove landing.
      </p>
      <p>
        <strong>Calibration · {state}</strong>{" "}
        {overlay
          ? "Verified historical plane."
          : "Raw XY · X right, Y up. No verified historical floor or independent paired landmarks."}
      </p>
      {icon && !overlay && (
        <details>
          <summary>
            Separate tactical reference · Valorant-API {reference?.version}
          </summary>
          <p>
            Current catalog only · {atlas?.uuid}. +Y right, −X down. Layout
            compatibility is unverified. No historical points are placed on this
            image.
          </p>
          <img
            className="atlas"
            src={icon}
            alt={map.name + " catalog minimap"}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => fail(true)}
          />
        </details>
      )}
      {!icon && (
        <small>Map artwork unavailable. Raw evidence remains available.</small>
      )}
      <div className="record">
        <button onClick={() => move({ ...view, z: Math.min(8, view.z * 1.5) })}>
          Zoom in
        </button>
        <button onClick={() => move({ ...view, z: Math.max(1, view.z / 1.5) })}>
          Zoom out
        </button>
        <button onClick={() => move(initial)}>Reset view</button>
        <label className="check">
          <input
            type="checkbox"
            checked={smooth}
            onChange={(e) => soften(e.target.checked)}
          />
          Smooth within cells
        </label>
      </div>
      <p>
        {smooth
          ? "Smoothed estimate · radial fade clipped to each occupied cell. No spread into neighboring cells."
          : "Unsmoothed recorded cell totals."}{" "}
        Blank areas have no displayed evidence. Cell boundaries do not establish
        walkability or paths. Drag or use arrow keys to pan.
      </p>
      <p role="status">{message}</p>
      {data && !message && (
        <>
          <div className={data.groups.length > 1 ? "pair" : ""}>
            {data.groups.map((g) => (
              <article key={g.team}>
                <h3>
                  {teams.get(g.team)} · {g.series} contributing series ·{" "}
                  {g.rounds} eligible rounds
                </h3>
                <p>
                  {g.events} player-event opportunities · {g.fresh} explicit XY
                  · {g.alive} exact alive · {g.bounded} bounded alive · {g.dead}{" "}
                  dead · {g.unknown} unverified alive. {g.conflicts} conflicting
                  timestamps. Repeated source coordinates may be stale.
                </p>
                <p>
                  {g.sampleCount} filtered observations · {g.count}{" "}
                  contributions · {g.cellCount} occupied cells · {g.excluded}{" "}
                  excluded player-rounds.
                </p>
                {filter.layer === "observations" ? (
                  <p>
                    Share of distinct observed timestamps per player, including
                    dead and unknown states. No exposure assigned.
                  </p>
                ) : (
                  <p>
                    Estimated exposure {fmt(g.observed)} s from{" "}
                    {fmt(g.requested)} s eligible player-time (
                    {g.requested
                      ? fmt((g.observed * 100) / g.requested) + "%"
                      : "unavailable"}
                    ). Alive-supported windows {fmt(g.aliveSeconds)} s.
                    Continuous time alive unknown. One sample nearest each{" "}
                    {STEP} ms midpoint per player. Bounded alive readings are at
                    most three seconds old. Missing windows stay empty.
                  </p>
                )}
                <Density
                  group={g}
                  all={data.groups}
                  smooth={smooth}
                  view={view}
                  move={move}
                  atlas={overlay}
                  inspect={(i) => {
                    select(i);
                    page(20 * Math.floor(i / 20));
                  }}
                />
                {g.cellCount > g.density.length && (
                  <p>
                    Showing {g.density.length} highest-density cells. Full table
                    below.
                  </p>
                )}
                <Table
                  label="Cell evidence"
                  columns={[
                    "XY origin",
                    "Samples",
                    "Seconds",
                    "Share",
                    "First source",
                  ]}
                >
                  {g.cells.map((r, i) => (
                    <tr key={i} aria-selected={offset + i === selected}>
                      <td>
                        {r.x}, {r.y}
                      </td>
                      <td>{r.count}</td>
                      <td>
                        {filter.layer === "observations" ? "—" : fmt(r.seconds)}
                      </td>
                      <td>{fmt(100 * r.share)}%</td>
                      <td>{jump(r)}</td>
                    </tr>
                  ))}
                </Table>
                <details>
                  <summary>Ordered position samples · {g.sampleCount}</summary>
                  <Table
                    label="Observed position samples"
                    columns={["Player", "Time", "XY", "State", "Source"]}
                  >
                    {g.samples.map((r, i) => (
                      <tr key={i}>
                        <td>{people.find((p) => p.id === r.pid)?.name}</td>
                        <td>{r.time}</td>
                        <td>
                          {r.x}, {r.y}
                        </td>
                        <td>{r.state}</td>
                        <td>{jump(r)}</td>
                      </tr>
                    ))}
                  </Table>
                </details>
                <details>
                  <summary>
                    Recorded actions and possession · {g.markCount}
                  </summary>
                  <Table
                    label="Recorded actions"
                    columns={["Evidence", "Time", "XY", "Source"]}
                  >
                    {g.marks.map((r, i) => (
                      <tr key={i}>
                        <td>{r.label}</td>
                        <td>{r.time}</td>
                        <td>{r.xy}</td>
                        <td>{jump(r)}</td>
                      </tr>
                    ))}
                  </Table>
                </details>
              </article>
            ))}
          </div>
          <div className="record">
            <button disabled={!offset} onClick={() => page(offset - 20)}>
              Previous evidence
            </button>{" "}
            Page {1 + offset / 20} of {pages}{" "}
            <button
              disabled={1 + offset / 20 >= pages}
              onClick={() => page(offset + 20)}
            >
              Next evidence
            </button>
          </div>
        </>
      )}
    </section>
  );
}
