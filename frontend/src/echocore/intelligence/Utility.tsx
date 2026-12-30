import {
  memo,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Crosshair,
  Zap,
  Flag,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";
import { FindingLink } from "../findings/List";
import type { SpatialMap } from "../../heat-plane";
import type { State } from "../spatial/analysis";
import { replayLabel } from "../replay/identity";
import { CastDensity, Tip } from "./CastDensity";
import {
  seconds,
  sequences,
  windowIndexOf,
  type Graph,
  type EventNode,
} from "./sequences";
import { horizons, percentage } from "./followup";
import type { Analysis, Moment } from "./model";
import "./utility.css";

const MapPanel = memo(CastDensity);
export type UtilityView = {
  game: string;
  window: number | null;
  graph?: string;
  event?: string;
  sequence?: string;
  cameras?: State["cameras"];
};
function rate(a: Analysis, i: number) {
  const w = a.windows[i],
    pct = percentage(w.w, w.n);
  const unknown = !a.followup.total
    ? "No casts in this selection."
    : a.followup.partial && w.excluded === a.followup.total
      ? "Kill evidence unavailable."
      : "No eligible complete windows.";
  const text = w.n
    ? "The team secured a kill within " +
      horizons[i] +
      " seconds after " +
      pct +
      " of casts (" +
      w.w +
      "/" +
      w.n +
      ")."
    : unknown;
  return {
    text,
    pct,
    summary: w.n
      ? w.w + "/" + w.n + " · " + pct + (w.w ? "" : " · No linked kills.")
      : unknown,
  };
}
function Bars({
  a,
  active,
  press,
}: {
  a: Analysis;
  active: number | null;
  press: (i: number) => void;
}) {
  const [tip, show] = useState<number>();
  useLayoutEffect(() => {
    show(undefined);
  }, [a]);
  return (
    <section className="uc-chart" aria-label="Team Kill Rate">
      <h3>Team Kill Rate</h3>
      <div role="group" aria-label="Follow-up windows">
        {a.windows.map((w, i) => {
          const { text, pct } = rate(a, i);
          return (
            <button
              key={i}
              aria-label={horizons[i] + "s · " + text}
              aria-pressed={i === active}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") show(i);
              }}
              onPointerLeave={() => show(undefined)}
              onFocus={() => show(i)}
              onBlur={() => show(undefined)}
              onKeyDown={(e) => {
                if (e.key === "Escape") show(undefined);
              }}
              onPointerUp={(e) => {
                if (e.pointerType === "touch") show(i);
              }}
              onClick={() => press(i)}
            >
              <b>{horizons[i]}s</b>
              <span className="uc-track">
                <span style={{ width: (w.n ? (100 * w.w) / w.n : 0) + "%" }} />
              </span>
              <strong>{pct}</strong>
              {i === active ? <Check size={16} aria-hidden /> : <span />}
              {tip === i && <Tip>{text}</Tip>}
            </button>
          );
        })}
      </div>
      <div className="uc-axis" aria-hidden>
        {[0, 25, 50, 75, 100].map((n) => (
          <span key={n}>{n}%</span>
        ))}
      </div>
      <p>
        Percentage of casts followed by a team kill within each time window.
      </p>
    </section>
  );
}
const label = (n: EventNode) =>
  [
    n.actor || "—",
    n.item || "—",
    ...(n.role === "Kill" ? [n.target || "—"] : []),
  ].join(" · ");
const time = (n: EventNode) =>
  n.seconds != null && n.seconds >= 0
    ? seconds(BigInt(Math.round(n.seconds * 1e9)))
    : "—";
const eventKey = (n: EventNode) =>
  JSON.stringify([n.round, n.eventId, n.index]);

// Ranks depend only on supported edges. Horizontal branch windows share one
// scroll extent. Arrows occupy the measured space between successive ranks.
function Tree({
  graph,
  selected,
  choose,
}: {
  graph: Graph;
  selected?: EventNode;
  choose: (n: EventNode) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [viewport, measure] = useState({ width: 320, scroll: 0 });
  const [height, resize] = useState(96);
  const scrolled = useRef(false);
  const [focus, inspect] = useState<EventNode>();
  useLayoutEffect(() => {
    const el = root.current!;
    if (viewport.scroll) el.scrollLeft = 0;
    if (scrolled.current) el.scrollTop = 0;
    if (height !== 96) resize(96);
  }, [graph]);
  const { nodes, edges } = graph;
  const ranks: number[][] = [],
    levels: number[] = [];
  nodes.forEach((_, i) => {
    const level = edges
      .filter((e) => e.to === i)
      .reduce((v, e) => Math.max(v, levels[e.from] + 1), 0);
    levels.push(level);
    (ranks[level] ??= []).push(i);
  });
  const gap = 68,
    stride = height + gap,
    column = Math.max(135, Math.min(198, viewport.width / 2));
  const width = Math.max(
    viewport.width,
    ...ranks.map((r) => r.length * column),
  );
  const position = nodes.map((_, i) => {
    const rank = ranks[levels[i]];
    return {
      x: width / 2 + (rank.indexOf(i) - (rank.length - 1) / 2) * column,
      y: 12 + levels[i] * stride,
    };
  });
  useLayoutEffect(() => {
    const box = root.current!;
    const update = () => {
      measure((prev) =>
        prev.width === box.clientWidth && prev.scroll === box.scrollLeft
          ? prev
          : { width: box.clientWidth, scroll: box.scrollLeft },
      );
      const h = Math.max(
        96,
        ...Array.from(
          box.querySelectorAll<HTMLElement>(".uc-node"),
          (n) => n.offsetHeight,
        ),
      );
      resize((old) => Math.max(h, old));
    };
    const ro = new ResizeObserver(update);
    ro.observe(box);
    box.querySelectorAll(".uc-node").forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [graph, viewport.scroll]);
  const visible = (i: number) =>
    nodes.length <= 16 ||
    Math.abs(position[i].x - viewport.scroll - viewport.width / 2) <
      viewport.width / 2 + column ||
    levels[i] === 0;
  function navigate(i: number) {
    const el = root.current!;
    el.scrollLeft = position[i].x - el.clientWidth / 2;
    measure({ width: el.clientWidth, scroll: el.scrollLeft });
    choose(nodes[i]);
    requestAnimationFrame(() => {
      const button = el.querySelector<HTMLElement>('[data-node="' + i + '"]');
      if (button) {
        el.scrollTop = position[i].y - 12;
        button.focus({ preventScroll: true });
      }
    });
  }
  const current = focus && nodes.includes(focus) ? focus : selected;
  return (
    <>
      <div
        className="uc-tree"
        tabIndex={0}
        ref={root}
        role="group"
        aria-label="Ordered events"
        onScrollCapture={(e) => {
          scrolled.current = e.currentTarget.scrollTop !== 0;
        }}
        onScroll={(e) =>
          measure({
            width: e.currentTarget.clientWidth,
            scroll: e.currentTarget.scrollLeft,
          })
        }
        onKeyDown={(e) => {
          const j = nodes.indexOf(current!);
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
          e.preventDefault();
          e.stopPropagation();
          navigate(
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? nodes.length - 1
                : Math.max(
                    0,
                    Math.min(
                      nodes.length - 1,
                      j + (e.key === "ArrowDown" ? 1 : -1),
                    ),
                  ),
          );
        }}
      >
        <div
          style={{
            width,
            height: ranks.length * stride - gap + 24,
            position: "relative",
            margin: "auto",
          }}
        >
          <svg width={width} height="100%" aria-hidden>
            {edges.map(({ from, to, delay, kind }, i) => {
              if (!visible(to)) return null;
              const p = position[from],
                q = position[to],
                bottom = p.y + height;
              const shared = edges.filter((e) => e.to === to).length > 1;
              const lane = bottom + (shared ? 44 : 20),
                x = shared ? p.x : q.x;
              const skip = levels[to] - levels[from] > 1;
              const d = skip
                ? "M" +
                  p.x +
                  " " +
                  bottom +
                  " V" +
                  (bottom + 12) +
                  " H5 V" +
                  (q.y - 12) +
                  " H" +
                  q.x +
                  " V" +
                  q.y
                : "M" +
                  p.x +
                  " " +
                  bottom +
                  " V" +
                  lane +
                  " H" +
                  q.x +
                  " V" +
                  q.y;
              return (
                <g key={[from, to, kind].join("/")}>
                  <path
                    d={d}
                    stroke="currentColor"
                    strokeWidth="1.8"
                    fill="none"
                  />
                  <path
                    d={"M" + (q.x - 5) + " " + (q.y - 9) + "l5 8 5 -8Z"}
                    fill="currentColor"
                  />
                  <text x={x + 9} y={bottom + (shared ? 28 : 44)}>
                    {delay}
                  </text>
                </g>
              );
            })}
          </svg>
          {nodes.map((n, i) => {
            if (!visible(i)) return null;
            const { x, y } = position[i],
              Icon =
                n.role === "Kill" ? Crosshair : n.role === "Cast" ? Zap : Flag;
            const arrivals = edges
              .filter((e) => e.to === i)
              .map((e) => "From event " + (e.from + 1) + " after " + e.delay);
            return (
              <button
                key={eventKey(n)}
                data-node={i}
                className="uc-node"
                style={{
                  left: x,
                  top: y,
                  minHeight: height,
                  width: column - 20,
                }}
                aria-label={[
                  "Event " + (i + 1) + " of " + nodes.length,
                  n.role,
                  time(n),
                  label(n),
                  n.agent,
                  ...arrivals,
                ]
                  .filter(Boolean)
                  .join(". ")}
                aria-pressed={selected === n}
                onFocus={() => inspect(n)}
                onBlur={() => inspect(undefined)}
                onClick={() => choose(n)}
              >
                <span>
                  <Icon size={16} aria-hidden /> {time(n)}
                </span>
                <b>{n.actor || "—"}</b>
                {n.item || "—"}
                {n.role === "Kill" && " → " + (n.target || "—")}
              </button>
            );
          })}
        </div>
      </div>
      <small aria-live="polite">
        {current
          ? [current.role, current.agent, label(current)]
              .filter(Boolean)
              .join(" · ")
          : "Use ↑ and ↓ to inspect events. Arrows show timing only."}
      </small>
    </>
  );
}

export function Utility({
  a,
  game = "",
  saved,
  remember,
  map,
  reference,
  select,
  jump,
  revision,
}: {
  a: Analysis;
  game?: string;
  saved?: UtilityView;
  remember?: (v: UtilityView) => void;
  map?: SpatialMap;
  reference?: Parameters<typeof CastDensity>[0]["reference"];
  select: (m?: Moment) => void;
  jump: (m: Moment) => void;
  revision?: string;
}) {
  const cameras = useCallback(
    (cameras: State["cameras"]) => set((v) => ({ ...v, cameras })),
    [],
  );
  const [view, set] = useState<UtilityView>(saved ?? { game, window: null });
  const active = view.window;
  const organized = useMemo(() => sequences(a, null), [a]);
  // Cache compact indexes on demand for this exact immutable projection.
  const indexFor = useMemo(() => {
    const windows = new Map<number, ReturnType<typeof windowIndexOf>>();
    return (n: number) => {
      if (!windows.has(n)) windows.set(n, windowIndexOf(a, n));
      return windows.get(n)!;
    };
  }, [a]);
  const windowData = active === null ? undefined : indexFor(active);
  const { missing, original } = windowData ?? organized;
  const graphs = windowData?.entries ?? organized.graphs;
  const index = Math.max(
      0,
      graphs.findIndex((g) => g.key === view.graph),
    ),
    g = useMemo(
      () =>
        windowData
          ? windowData.entries[index]?.open()
          : organized.graphs[index],
      [organized, windowData, index],
    );
  const selected = g?.nodes.find((n) => eventKey(n) === view.event);
  useLayoutEffect(() => {
    const next = {
      ...view,
      game,
      graph: g?.key,
      event: selected ? eventKey(selected) : undefined,
    };
    if ((view.graph && next.graph !== view.graph) || next.event !== view.event)
      set(next);
    remember?.(next);
  }, [a, view, game]);
  function step(i: number) {
    if (!graphs[i]) return;
    set({ ...view, graph: graphs[i].key, event: undefined });
    select(undefined);
  }
  const title =
    active === null
      ? "Coordinated Sequences"
      : "Team Kills Within " + horizons[active] + " Seconds";
  const counter =
    "Sequence " +
    (g ? index + 1 : 0) +
    " of " +
    graphs.length +
    (g ? " · Round " + g.nodes[0].round : "");
  return (
    <div className="uc">
      <h3>General</h3>
      <dl
        className="ec-cast-counts"
        aria-label="Cast statistics"
        aria-live="polite"
      >
        {["Total Casts", "Pre-Plant", "Post-Plant"].map((label, i) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{[a.followup.total, a.followup.pre, a.followup.post][i]}</dd>
          </div>
        ))}
      </dl>
      {a.followup.partial && (
        <p role="status">
          Partial evidence. Only recorded casts and available links are shown.
        </p>
      )}
      {!a.followup.total && <p>No recorded casts in this selection.</p>}
      {a.followup.total > a.followup.pre + a.followup.post && (
        <p className="ec-cast-note">
          Total includes casts with unknown plant timing.
        </p>
      )}
      <Bars
        a={a}
        active={active}
        press={(i) => {
          // Compute every press from the latest selection, including rapid toggles.

          set((previous) => {
            const sequence =
              previous.window === null
                ? (previous.graph ?? organized.graphs[0]?.key)
                : previous.sequence;
            const restore = previous.window === i;
            return {
              ...previous,
              window: restore ? null : i,
              sequence,
              graph: restore ? sequence : undefined,
              event: undefined,
            };
          });
          select(undefined);
        }}
      />
      <section
        className="uc-detail"
        aria-label="Sequence detail"
        data-original={original}
      >
        <h3>{title}</h3>
        <div className="uc-slider">
          <button
            aria-label="Previous sequence"
            disabled={!index}
            onClick={() => step(index - 1)}
          >
            <ChevronLeft />
          </button>
          <input
            type="range"
            aria-label="Sequence Slider"
            aria-valuetext={counter}
            min={1}
            max={Math.max(1, graphs.length)}
            value={index + 1}
            disabled={graphs.length < 2}
            onKeyDown={(e) => e.stopPropagation()}
            onChange={(e) => step(+e.target.value - 1)}
          />
          <button
            aria-label="Next sequence"
            disabled={index + 1 >= graphs.length}
            onClick={() => step(index + 1)}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="uc-meta" aria-live="polite">
          <b>{counter}</b>
          <span>
            {active !== null ? rate(a, active).summary : a.context.map}
          </span>
        </div>
        {g ? (
          <>
            <div className="uc-match">
              {[a.context.date, a.context.name, a.context.map]
                .filter(Boolean)
                .join(" · ")}
            </div>
            <Tree
              graph={g}
              selected={selected}
              choose={(n) => {
                set({ ...view, event: eventKey(n) });
                select(n);
              }}
            />
            <div className="uc-evidence">
              {selected && (
                <button
                  data-index={selected.index}
                  onClick={() => jump(selected)}
                >
                  {replayLabel(selected)}
                </button>
              )}
            </div>
          </>
        ) : (
          <p role="status">
            {active === null
              ? "No coordinated sequences in this selection."
              : a.windows[active].w
                ? "No verified event links available."
                : rate(a, active).summary}
          </p>
        )}
        {missing > 0 && (
          <small>
            Some sequences are unavailable because event anchors are missing or
            conflicting.
          </small>
        )}
      </section>
      <MapPanel
        reference={reference}
        a={a}
        map={map}
        saved={view.cameras}
        remember={cameras}
      />
      <section
        aria-label="Top 5 Linked Findings"
        className="ec-linked-findings"
      >
        <h3>Top 5 Linked Findings</h3>
        {revision && a.patterns.length ? (
          a.patterns.map((row) => (
            <FindingLink
              key={row.id}
              revision={revision}
              row={row}
              active={{
                sid: a.sid,
                mapId: a.mapId,
                rounds: a.rounds.map((r) => r.round),
              }}
            />
          ))
        ) : (
          <p>
            {revision
              ? "No linked Utility findings for these filters."
              : "Ranked findings unavailable."}
          </p>
        )}
      </section>
    </div>
  );
}
