import { memo, useState, useLayoutEffect, useRef, useMemo } from "react";
import {
  label,
  category,
  clusters,
  nearest,
  type Tick,
  type scale,
} from "./index";
import { Face, type People, type Portraits } from "./Inspection";
import { Dialog } from "../design-system/controls";
import type { Position } from "../state/replay";
type Props = {
  wanted: number;
  pause: () => void;
  axis: ReturnType<typeof scale>;
  index: number;
  seek: (n: number) => void;
  people: People;
  icons: Portraits;
  selected?: number;
  linked?: number;
  inspect: (t: Tick) => void;
  filter: string;
  setFilter: (s: string) => void;
  mode: NonNullable<Position["mode"]>;
  range: [number, number];
  change: (r: [number, number]) => void;
};
const percent = (x: number) => 100 * x + "%";
export function describe(t: Tick, people: People) {
  const name = (id: unknown) => people.find((p) => p.id === id)?.name;
  return [label(t), name(t.action.actor), name(t.action.target)]
    .filter(Boolean)
    .join(" · ");
}
const List = memo(function List({
  ticks,
  people,
}: {
  ticks: Tick[];
  people: People;
}) {
  return ticks.map((t) => (
    <option key={t.index} value={t.index}>
      #{t.index + 1} · {t.time} · {describe(t, people)} · {t.ordinal}
    </option>
  ));
});
function Axis({
  axis,
  index,
  wanted,
  seek,
  people,
  compact = false,
}: Pick<Props, "wanted" | "axis" | "index" | "seek" | "people"> & {
  compact?: boolean;
}) {
  const { ticks, ordered, phases } = axis;
  const ref = useRef<HTMLDivElement>(null);
  const [hover, at] = useState<number>();
  const current = ticks[index];
  const preview =
    hover == null
      ? undefined
      : hover === current.fraction
        ? current
        : ticks[nearest(ticks, hover)];
  const pointer = (x: number) => {
    const box = ref.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (x - box.left) / box.width));
  };
  const teams = [...new Set(people.map((p) => p.team))];
  return (
    <div className="ec-axis" ref={ref}>
      {phases.map((p, i) => {
        const end = phases[i + 1]?.start ?? 1;
        const active =
          hover != null &&
          hover >= p.start &&
          (hover < end || i === phases.length - 1);
        const played = Math.min(
          1,
          Math.max(0, (current.fraction - p.start) / (end - p.start || 1)),
        );
        return (
          <div
            className={"ec-segment" + (active ? " active" : "")}
            key={p.start}
            style={{
              left: percent(p.start),
              width: percent(end - p.start),
              background:
                "linear-gradient(to right,var(--ec-red) " +
                percent(played) +
                ",var(--ec-remaining) " +
                percent(played) +
                ")",
            }}
          >
            {active && (
              <span
                className="ec-phase"
                style={p.start > 0.75 ? { right: 0 } : undefined}
              >
                {p.name}
              </span>
            )}
          </div>
        );
      })}
      <i style={{ left: percent(current.fraction) }} />
      <input
        type="range"
        min={0}
        max={ticks.length - 1}
        value={index}
        disabled={!ordered}
        aria-label={compact ? "Compact replay" : "Seek event"}
        aria-valuetext={
          current.time + " · " + (index + 1) + " · " + label(current)
        }
        onFocus={() => at(current.fraction)}
        onBlur={() => at(undefined)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            at(undefined);
            return;
          }
          if (e.metaKey || e.altKey || e.ctrlKey) return;
          const delta =
            e.key === "ArrowRight" || e.key === "ArrowUp"
              ? 1
              : e.key === "ArrowDown" || e.key === "ArrowLeft"
                ? -1
                : 0;
          if (delta && wanted !== index) {
            e.preventDefault();
            seek(wanted + delta);
          }
        }}
        onChange={(ev) => {
          const i = Number(ev.target.value);
          seek(i);
          at(ticks[i].fraction);
        }}
        onPointerDown={(e) => {
          if (!ordered) return;
          e.preventDefault();
          e.currentTarget.focus({ preventScroll: true });
          e.currentTarget.setPointerCapture(e.pointerId);
          const x = pointer(e.clientX);
          at(x);
          seek(nearest(ticks, x));
        }}
        onPointerMove={(e) => {
          const x = pointer(e.clientX);
          at(x);
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            seek(nearest(ticks, x));
        }}
        onPointerLeave={() => at(undefined)}
        onPointerCancel={() => at(undefined)}
        onLostPointerCapture={() => at(undefined)}
      />
      {preview && !compact && (
        <div className="ec-phase-info" role="tooltip">
          {teams.map((team) => {
            const members = people.filter((p) => p.team === team);
            const actor = members.find((p) => p.id === preview.action.actor);
            const target = members.find((p) => p.id === preview.action.target);
            return (
              <div key={team}>
                {team} ·{" "}
                {actor
                  ? actor.name + " · " + label(preview)
                  : target
                    ? target.name + " · Target"
                    : "—"}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
export function Rail(props: Props) {
  const {
    axis,
    index,
    seek,
    people,
    icons,
    selected,
    linked,
    inspect,
    filter,
    setFilter,
    mode,
    range,
    change,
  } = props;
  const { ticks, ordered } = axis;
  const ref = useRef<HTMLDivElement>(null);
  const [width, resize] = useState(0),
    [group, open] = useState<Tick[]>(),
    [sticky, stick] = useState(false);
  const [choice, pick] = useState<number>();
  const [origin, remember] = useState<number>();
  const selectedRef = useRef(selected);
  useLayoutEffect(() => {
    if (selectedRef.current !== selected && origin != null) {
      const el = ref.current?.querySelector<HTMLButtonElement>(
        '[data-tick="' + selected + '"]',
      );
      if (el) el.focus({ preventScroll: true });
      remember(undefined);
    }
    selectedRef.current = selected;
  }, [selected, origin]);
  const items = useMemo(
    () => (filter ? ticks.filter((t) => category(t) === filter) : ticks),
    [ticks, filter],
  );
  const visible = useMemo(
    () =>
      filter
        ? ticks.filter(
            (t) =>
              category(t) === filter ||
              t.index === selected ||
              t.index === linked,
          )
        : ticks,
    [ticks, filter, selected, linked],
  );
  const groups = useMemo(
    () => clusters(visible, width, selected, linked),
    [visible, width, selected, linked],
  );
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => resize(el.clientWidth));
    observer.observe(el);
    const watch = new IntersectionObserver(
      (entries) => stick(entries[0].boundingClientRect.bottom < 0),
      { threshold: 0 },
    );
    watch.observe(el);
    return () => {
      observer.disconnect();
      watch.disconnect();
    };
  }, [mode]);
  if (mode !== "Replay")
    return (
      <div className="ec-range">
        <strong>
          {mode === "Heatmap"
            ? "Statistical observation window"
            : "Movement range"}
        </strong>
        {range.map((n, i) => (
          <label key={i}>
            {i ? "Through" : "From"} · #{n + 1} · {ticks[n].time}
            <input
              type="range"
              min={i ? range[0] : 0}
              max={i ? ticks.length - 1 : range[1]}
              value={n}
              onChange={(e) =>
                change(
                  i
                    ? [range[0], Number(e.target.value)]
                    : [Number(e.target.value), range[1]],
                )
              }
            />
          </label>
        ))}
      </div>
    );
  const choose = (t: Tick) => {
    open(undefined);
    if (items.includes(t)) pick(t.index);
    inspect(t);
  };
  return (
    <>
      <div className="ec-rail" ref={ref}>
        <Axis {...props} />
        {ordered ? (
          <div className="ec-marks">
            {groups.map(({ winner: t, items: list }) => {
              const death = t.role === "Elimination";
              const p = people.find(
                (p) => p.id === (death ? t.action.target : t.action.actor),
              );
              return (
                <button
                  key={t.eventId}
                  data-tick={t.index}
                  style={{ left: percent(t.fraction) }}
                  aria-label={
                    describe(t, people) +
                    " · " +
                    t.time +
                    (list.length > 1 ? " · " + list.length + " events" : "")
                  }
                  title={describe(t, people)}
                  aria-pressed={selected === t.index}
                  onClick={() => {
                    remember(t.index);
                    if (list.length > 1) {
                      props.pause();
                      open(list);
                    } else choose(t);
                  }}
                >
                  <span className={death ? "ec-victim" : ""}>
                    {p ? (
                      <Face person={p} icons={icons} />
                    ) : t.type === "team-won-round" ? (
                      "End"
                    ) : t.role === "Spike" ? (
                      "◆"
                    ) : (
                      "·"
                    )}
                  </span>
                  {list.length > 1 && <b>{list.length}</b>}
                  <small>{t.time.slice(11, 19)}</small>
                </button>
              );
            })}
          </div>
        ) : (
          <p>Clock span unavailable. Inspect individual observations below.</p>
        )}
      </div>
      <div className="ec-list">
        <select
          aria-label="Filter highlights"
          value={filter}
          onChange={(e) => {
            pick(undefined);
            setFilter(e.target.value);
          }}
        >
          <option value="">All events</option>
          {[...new Set(ticks.map(category))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Chronological events"
          value={choice ?? ""}
          onChange={(ev) =>
            pick(ev.target.value === "" ? undefined : Number(ev.target.value))
          }
        >
          <option value="">{items.length} observations · Choose event</option>
          <List ticks={items} people={people} />
        </select>
        <button
          disabled={choice == null}
          onClick={() => choice != null && choose(ticks[choice])}
        >
          Inspect
        </button>
      </div>
      {group && (
        <Dialog title="Events at this marker" close={() => open(undefined)}>
          {group.map((t) => (
            <button key={t.eventId} onClick={() => choose(t)}>
              #{t.index + 1} · {t.time} · {describe(t, people)}
            </button>
          ))}
        </Dialog>
      )}
      {sticky && ordered && location.hash.startsWith("#match/") && (
        <div className="ec-sticky">
          <Axis {...props} compact />
        </div>
      )}
    </>
  );
}
