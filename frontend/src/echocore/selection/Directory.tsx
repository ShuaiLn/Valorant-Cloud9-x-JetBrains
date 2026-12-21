import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Team } from "../../Explorer";
import { Switch } from "../design-system/controls";
import { Mark, logo, thumbnail } from "./Assets";
import {
  sorted,
  relationship,
  toggle,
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
          placeholder="Team, source or ID"
        />
      </label>
      {optional && <button onClick={() => choose("")}>Clear Own Team</button>}
      <Windowed
        key={search}
        label="Team directory"
        rows={rows}
        render={(team, i) => (
          <>
            {(!i || rows[i - 1].region !== team.region) && (
              <h3>{team.region || "Region unverified"}</h3>
            )}
            <button
              className="ec-teamrow"
              data-team={team.id}
              disabled={other === team.id}
              onClick={() => choose(team.id)}
            >
              <Mark item={logo(team)} name={team.name} />
              <span>
                {team.name}
                <small>
                  {team.source} · {team.id}
                </small>
              </span>
              <small>{team.count ?? "Unknown"} series</small>
            </button>
          </>
        )}
      />
    </div>
  );
}
export function MatchRows({
  rows,
  s,
  change,
}: {
  rows: Row[];
  s: Sample;
  change: (v: Sample) => void;
}) {
  return (
    <Windowed
      rows={rows}
      label="Historical series"
      render={(r) => (
        <div className="ec-history-row">
          <button
            data-series={r.id}
            aria-pressed={s.series.includes(r.id)}
            onClick={() => change(toggle(s, r.id))}
          >
            <small>
              {r.date} · {r.event || r.source}
            </small>
            {r.names.join(" vs ")} {r.score}
            <small>{r.id}</small>
          </button>
          <div>
            {r.maps.map((g, i) => (
              <button
                key={g.id}
                data-map={g.id}
                aria-label={
                  g.name + " · Map " + (i + 1) + " · " + r.id + " · " + g.id
                }
                aria-pressed={
                  s.series.includes(r.id) &&
                  (!s.instances[r.id] || s.instances[r.id].includes(g.id))
                }
                onClick={() => change(toggle(s, r.id, g.id))}
              >
                <Mark item={thumbnail(r.source, g)} name={g.name} />
                <small>
                  {i + 1} · {g.score || "Score unknown"}
                </small>
              </button>
            ))}
            {!r.maps.length && <small>Maps unresolved</small>}
          </div>
        </div>
      )}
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
export function Matches({
  d,
  s,
  change,
  rows,
  switchMode,
  blocked,
  busy,
}: {
  d: Draft;
  s: Sample;
  change: (v: Sample) => void;
  rows: Row[];
  switchMode: () => void;
  blocked: boolean;
  busy: boolean;
}) {
  const [term, search] = useState("");
  const [custom, set] = useState(![1, 3, 5, 10].includes(s.recent));
  const visible = rows.filter(
    (r) =>
      (!s.from || r.date >= s.from) &&
      (!s.through || r.date <= s.through) &&
      [r.id, r.event, ...r.names, ...r.maps.map((g) => g.name)].some((v) =>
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
      <div className="ec-pick-head">
        <Dates s={s} change={change} />
        {d.own && d.opponent && (
          <div>
            <strong>{relationship(d)}</strong>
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
          </div>
        )}
      </div>
      <label>
        Search matches
        <input
          type="search"
          placeholder="Competition, participant, series ID or map"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="ec-pick-head">
        <span>Recent</span>
        <Switch
          label="Recent series"
          items={["1", "3", "5", "10", "Custom"]}
          selected={s.series.length ? "" : custom ? "Custom" : String(s.recent)}
          name={(v) => v}
          choose={(v) => {
            set(v === "Custom");
            change({
              ...s,
              series: [],
              instances: {},
              recent: v === "Custom" ? s.recent : Number(v),
            });
          }}
        />
        {custom && !s.series.length && (
          <label>
            Custom series count
            <input
              type="number"
              min={1}
              max={500}
              value={s.recent || ""}
              onChange={(e) => change({ ...s, recent: Number(e.target.value) })}
            />
          </label>
        )}
        {!!s.series.length && (
          <button onClick={() => change({ ...s, series: [], instances: {} })}>
            Clear {s.series.length} selected
          </button>
        )}
      </div>
      {busy ? (
        <p role="status">Loading history…</p>
      ) : visible.length ? (
        <MatchRows
          key={term + s.from + s.through + rows.length}
          s={s}
          change={change}
          rows={visible}
        />
      ) : (
        <p>
          {d.direct
            ? "No direct encounters in this search."
            : "No series in this search."}
        </p>
      )}
      {nearest && (
        <button
          onClick={() => {
            search("");
            change({
              ...s,
              from: nearest.date,
              through: nearest.date,
              series: [nearest.id],
              instances: {},
            });
          }}
        >
          Use nearest series and change dates · {nearest.date} ·{" "}
          {nearest.names.join(" vs ")} · {nearest.id}
        </button>
      )}
    </div>
  );
}
