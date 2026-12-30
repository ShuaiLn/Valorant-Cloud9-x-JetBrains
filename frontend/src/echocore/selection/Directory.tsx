import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Team } from "../selection/state";
import { Switch } from "../design-system/controls";
import { Mark, logo, thumbnail } from "./Assets";
import {
  sorted,
  resultRow,
  toggle,
  shortcut,
  unavailable,
  type Draft,
  type Row,
  type Sample,
} from "./model";

// Measure wrapped rows instead of clipping long names or assuming a line count.
function Windowed<T>({
  rows,
  render,
  label,
}: {
  rows: T[];
  render: (r: T, i: number) => ReactNode;
  label: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const heights = useRef(new Map<number, number>());
  const [top, scroll] = useState(0);
  const [, refresh] = useState(0);
  const offsets = [0];
  rows.forEach((_, i) =>
    offsets.push(offsets[i] + (heights.current.get(i) ?? 90)),
  );
  const first = Math.max(0, offsets.findIndex((v) => v >= top) - 5),
    end = Math.min(rows.length, first + 26);
  useLayoutEffect(() => {
    const observer = new ResizeObserver((entries) => {
      let changed = false;
      for (const entry of entries) {
        const i = Number((entry.target as HTMLElement).dataset.row),
          h = (entry.target as HTMLElement).offsetHeight;
        if (h && h !== heights.current.get(i)) {
          heights.current.set(i, h);
          changed = true;
        }
      }
      if (changed) refresh((x) => x + 1);
    });
    root.current
      ?.querySelectorAll("[data-row]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  });
  return (
    <div
      ref={root}
      className="ec-window"
      role="list"
      aria-label={label}
      onScroll={(e) => scroll(e.currentTarget.scrollTop)}
    >
      <div aria-hidden style={{ height: offsets[first] }} />
      {rows.slice(first, end).map((r, i) => (
        <div
          role="listitem"
          aria-posinset={first + i + 1}
          aria-setsize={rows.length}
          key={first + i}
          data-row={first + i}
        >
          {render(r, first + i)}
        </div>
      ))}
      <div aria-hidden style={{ height: offsets.at(-1)! - offsets[end] }} />
      {!rows.length && <p>No matches. Try a different search.</p>}
    </div>
  );
}
export function Teams({
  teams,
  other,
  choose,
  optional,
}: {
  teams: Team[];
  other: string;
  choose: (id: string) => void;
  optional: boolean;
}) {
  const [search, set] = useState("");
  const rows = sorted(teams, search);
  return (
    <div className="ec-picker">
      <label>
        Search teams
        <input
          type="search"
          autoComplete="off"
          value={search}
          onChange={(e) => set(e.target.value)}
          placeholder="Team, region or alias"
        />
      </label>
      {optional && <button onClick={() => choose("")}>Clear Own Team</button>}
      <Windowed
        key={search}
        label="Team directory"
        rows={rows}
        render={(team, i) => (
          <>
            {team.region && (!i || rows[i - 1].region !== team.region) && (
              <h3>{team.region}</h3>
            )}
            <button
              className="ec-teamrow"
              data-row-index={i}
              disabled={other === team.id}
              onClick={() => choose(team.id)}
            >
              <Mark item={logo(team)} name={team.name} />
              <span>
                {team.name}
                {rows.some((t) => t !== team && t.name === team.name) && (
                  <small>
                    {team.source.includes("on device")
                      ? "On this device"
                      : "Shared history"}
                  </small>
                )}
              </span>
              {team.count != null && <small>{team.count} series</small>}
            </button>
          </>
        )}
      />
    </div>
  );
}
export type HistoryAccess = {
  device: boolean;
  authorized: boolean;
  localProject: boolean;
  indexed?: string;
};
function Capabilities({ row, access }: { row: Row; access: HistoryAccess }) {
  const allowed =
    !unavailable(row) &&
    (access.device
      ? access.authorized
      : access.localProject && row.source === "GRID Starter");
  const status = row.coverage?.features.positions;
  const readiness =
    access.device && row.id === access.indexed
      ? "Indexed on device"
      : status === "Available"
        ? "Positions recorded"
        : status === "Missing"
          ? "No positions"
          : row.source === "VCT Reference"
            ? "Summary only"
            : "Positions unverified";
  return (
    <small className="ec-match-capabilities">
      <span>
        {row.source} · {readiness}
      </span>
      <span>Replay and Heatmap · {allowed ? "Permitted" : "Unavailable"}</span>
      <span>
        What-If ·{" "}
        {allowed && access.device
          ? "Permitted on eligible frames"
          : "Unavailable"}
      </span>
    </small>
  );
}
export function MatchRows({
  access,
  rows,
  s,
  change,
}: {
  access?: HistoryAccess;
  rows: Row[];
  s: Sample;
  change: (v: Sample) => void;
}) {
  return (
    <Windowed
      rows={rows}
      label="Historical series"
      render={(r) => {
        const reason = unavailable(r);
        const checked = s.series.includes(r.id);
        return (
          <div className="ec-history-row">
            <button
              disabled={!!reason}
              aria-pressed={checked}
              onClick={() => change(toggle(s, r.id))}
            >
              <small>
                {r.date} · {r.event || r.source}
              </small>
              <span>
                {r.names.join(" vs ")} {r.score}
              </span>
              {reason && <small>{reason}</small>}
            </button>
            <div>
              {r.maps.map((g, i) => {
                const result = resultRow(g, r.names);
                const duplicate = r.maps.some(
                  (other, j) => i !== j && other.name === g.name,
                );
                return (
                  <button
                    key={g.id || i}
                    disabled={!!reason}
                    aria-label={
                      result.label + " · Game " + (i + 1) + " · " + r.date
                    }
                    aria-pressed={
                      checked &&
                      (!s.instances[r.id] || s.instances[r.id].includes(g.id))
                    }
                    onClick={() => change(toggle(s, r.id, g.id, r.maps))}
                  >
                    <Mark item={thumbnail(r.source, g)} name="" />
                    {result.title || "Map unknown"}
                    {duplicate && " · Game " + (i + 1)}
                    {result.score && (
                      <small>
                        {result.names.join(" " + result.score + " ")}
                      </small>
                    )}
                  </button>
                );
              })}
            </div>
            {access && <Capabilities row={r} access={access} />}
          </div>
        );
      }}
    />
  );
}
export function Dates({
  s,
  change,
}: {
  s: Sample;
  change: (v: Sample) => void;
}) {
  return (
    <div className="ec-dates">
      {(["from", "through"] as const).map((key) => (
        <label key={key}>
          {key === "from" ? "From" : "Through"} · UTC
          <input
            type="text"
            placeholder="YYYY-MM-DD"
            maxLength={10}
            autoComplete="off"
            value={s[key]}
            onChange={(e) => change({ ...s, [key]: e.target.value })}
          />
        </label>
      ))}
    </div>
  );
}
export type Browsing = {
  term?: string;
  mode?: string;
  count?: string;
  checkedOnly?: boolean;
};
export function Matches({
  browsing,
  edit,
  apply,
  done,
  access,
  inline,
  d,
  s,
  change,
  rows,
  switchMode,
  blocked,
  busy,
}: {
  access: HistoryAccess;
  browsing: Browsing;
  edit: (p: Browsing) => void;
  apply: (sample: Sample) => void;
  done?: () => void;
  inline?: boolean;
  d: Draft;
  s: Sample;
  change: (v: Sample) => void;
  rows: Row[];
  switchMode: () => void;
  blocked: boolean;
  busy: boolean;
}) {
  const { term = "", mode = "", count = "", checkedOnly = false } = browsing;
  const custom = mode === "Custom";
  const search = (term: string) => edit({ term });
  const filter = (checkedOnly: boolean) => edit({ checkedOnly });
  const [issue, warn] = useState("");
  function recent(n: number, shortcutMode = false) {
    const chosen = shortcut(s, visible, n);
    if (!chosen) {
      warn(
        "Choose 1 to 500 series within an available result set. Unavailable matches cannot be skipped automatically.",
      );
      return;
    }
    warn("");
    if (shortcutMode) {
      edit({ mode: String(n) });
      apply(chosen);
    } else change(chosen);
  }
  const visible = rows.filter(
    (r) =>
      (!checkedOnly || s.series.includes(r.id)) &&
      (!s.from || r.date >= s.from) &&
      (!s.through || r.date <= s.through) &&
      [r.date, r.event, ...r.names, ...r.maps.map((g) => g.name)].some((v) =>
        v?.toLowerCase().includes(term.trim().toLowerCase()),
      ),
  );
  const nearest =
    /^\d{4}-\d\d-\d\d$/.test(s.from) && !visible.length && rows.length
      ? [...rows].sort(
          (a, b) =>
            Math.abs(Date.parse(a.date) - Date.parse(s.from)) -
            Math.abs(Date.parse(b.date) - Date.parse(s.from)),
        )[0]
      : undefined;
  return (
    <div className="ec-picker">
      <div className="ec-search-line">
        {!inline && <Dates s={s} change={change} />}
        {d.own && d.opponent && (
          <div>
            <button
              role="switch"
              aria-checked={d.direct}
              disabled={blocked}
              onClick={switchMode}
            >
              {d.direct
                ? "Use independent histories"
                : "Find direct encounters"}
            </button>
            {blocked && (
              <small>Direct encounters require a shared source.</small>
            )}
          </div>
        )}
        <label>
          Search matches
          <input
            type="search"
            placeholder="Competition, participant or map"
            value={term}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="ec-pick-head">
        <div className="ec-shortcuts">
          <span>Recent</span>
          <Switch
            label="Recent series"
            items={["1", "3", "5", "10", "Custom"]}
            selected={mode}
            name={(v) => v}
            choose={(v) => {
              if (v === "Custom") edit({ mode: v });
              else recent(Number(v), true);
            }}
          />
        </div>
        {custom && (
          <div>
            <label>
              Custom series count{" "}
              <input
                type="number"
                min={1}
                max={500}
                value={count}
                onChange={(e) => edit({ count: e.target.value })}
              />
            </label>
            <button onClick={() => recent(Number(count))}>Apply count</button>
          </div>
        )}
        <div>
          <button
            aria-pressed={checkedOnly}
            disabled={!s.series.length && !checkedOnly}
            onClick={() => filter(!checkedOnly)}
          >
            {s.series.length} selected
          </button>
          <button
            disabled={!s.series.length}
            onClick={() => {
              filter(false);
              warn("");
              edit({ mode: "" });
              change({
                ...s,
                series: [],
                instances: {},
                foreground: undefined,
              });
            }}
          >
            Clear
          </button>
          {done && inline && (custom || mode === "Manual") && (
            <button
              className="primary"
              onClick={done}
              disabled={!s.series.length}
            >
              Done
            </button>
          )}
        </div>
      </div>
      {issue && <p role="alert">{issue}</p>}
      {busy ? (
        <div aria-busy="true" className="ec-history-skeleton">
          <p role="status">Loading history…</p>
          <div />
          <div />
        </div>
      ) : visible.length ? (
        <MatchRows
          access={access}
          key={term + s.from + s.through + rows.length + String(checkedOnly)}
          s={s}
          change={(next) => {
            if (!custom) edit({ mode: "Manual" });
            change(next);
          }}
          rows={visible}
        />
      ) : (
        <p>
          {d.direct
            ? "No direct encounters in this search."
            : "No series in this search."}
          <button
            onClick={() => {
              search("");
              filter(false);
              warn("");
              change({ ...s, from: "", through: "", filters: {} });
            }}
          >
            Reset filters
          </button>
        </p>
      )}
      {nearest && !checkedOnly && !unavailable(nearest) && (
        <button
          onClick={() => {
            search("");
            change({
              ...s,
              from: nearest.date,
              through: nearest.date,
              series: [nearest.id],
              foreground: undefined,
              instances: {},
            });
          }}
        >
          Use nearest series and change dates · {nearest.date} ·{" "}
          {nearest.names.join(" vs ")}
        </button>
      )}
    </div>
  );
}
