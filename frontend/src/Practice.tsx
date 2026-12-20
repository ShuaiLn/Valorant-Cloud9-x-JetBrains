import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { get } from "./api";

import { initialCart, pct, pp, type Study, type Swing } from "./practice-data";
import "./practice.css";

export const initial = {
  ref: -1,
  highlight: "",
  group: -1,
  source: "",
  route: 1,
  cart: initialCart,
  offset: 0,
  deadline: 5,
  charges: 1,
  x: 10,
  y: 10,
};
export type Draft = typeof initial;
type Context = {
  local: boolean;
  draft: Draft;
  change: (d: Partial<Draft>) => void;
};
export const Practice = createContext<Context>({
  local: false,
  draft: initial,
  change: () => {},
});
export function PracticeProvider({
  children,
  local,
}: {
  children: ReactNode;
  local: boolean;
}) {
  const [draft, set] = useState(initial);
  return (
    <Practice.Provider
      value={{
        local,
        draft,
        change: (d) => set((prev) => ({ ...prev, ...d })),
      }}
    >
      {children}
    </Practice.Provider>
  );
}

// Only an authenticated loopback participant can read the local index. No browser persistence.
export function useStudy<T>(request: object | null) {
  const { local } = useContext(Practice);
  const key = local && request ? JSON.stringify(request) : "";
  const [state, set] = useState<{ key: string; body: T | null }>();
  useEffect(() => {
    if (!key) {
      set(undefined);
      return;
    }
    const c = new AbortController();
    let timer = 0;
    const clear = () => {
      c.abort();
      set({ key, body: null });
    };
    window.addEventListener("pagehide", clear);
    const started = Date.now();
    get<{ ttl: number; body: T }>("/practice", c.signal, JSON.parse(key))
      .then((v) => {
        if (c.signal.aborted) return;
        const ttl = v.ttl * 1000 - (Date.now() - started) - 1000;
        if (ttl <= 0) {
          clear();
          return;
        }
        set({ key, body: v.body });
        timer = window.setTimeout(clear, ttl);
      })
      .catch(() => {
        if (!c.signal.aborted) clear();
      });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", clear);
      c.abort();
    };
  }, [key]);
  return state?.key === key ? state.body : undefined;
}

export function ModelNote() {
  return (
    <p className="note">
      <strong>Experimental AI · 76.48% round outcome test accuracy.</strong>{" "}
      Frozen logistic model, 135,849 nonterminal states across 221 series.
      Chronological test of 26,842 states from 43 series. This measures round
      outcomes only. Individual changes have no accuracy rating or causal
      interpretation. First team perspective, pre-event score margin, living
      players and loadout differences, before/after indicator. Coverage excludes
      incomplete pairs and terminal events. No independent domain review.
    </p>
  );
}
export function Change({ event }: { event: Swing }) {
  return (
    <span>
      {pct(event.before)} → {pct(event.after)} ·{" "}
      <strong>{pp(event.delta)}</strong>
    </span>
  );
}
export function ReplaySwing({
  device = false,
  series,
  game,
  round,
  current,
  kills,
  jump,
}: {
  device?: boolean;
  series: string;
  game: string;
  round: number;
  current?: string;
  kills?: { eventId: string; index: number }[];
  jump: (i: number) => void;
}) {
  const { draft } = useContext(Practice);
  // A device match stays in the browser. A Lab deep link can re-open only
  // its original study reference, then match identities in memory.
  const source = useStudy<Study>(
    device && draft.ref >= 0 ? { view: "round", ref: draft.ref } : null,
  )?.row;
  const server = useStudy<{ events: Swing[]; team: string }>(
    !device && series && game ? { view: "replay", series, game, ref: round } : null,
  );
  const data = device
    ? source?.sid === series && source.game === game && source.number === round
      ? { events: source.events, team: source.teams[0].team }
      : null
    : server;
  if (!data)
    return (
      <p className="note">
        Round Swing unavailable for this replay.{" "}
        <a href="#lab">Review coverage</a>
      </p>
    );
  const selected = data.events.find((e) => e.id === current);
  return (
    <section className="practical" aria-label="Round Swing timeline">
      <h4>Experimental Round Swing · {data.team}</h4>
      {selected ? (
        <Change event={selected} />
      ) : (
        <span>No paired estimate at this event.</span>
      )}
      <div className="record">
        {data.events.map((e, i) => {
          const link = kills?.find((k) => k.eventId === e.id);
          return (
            <button
              type="button"
              key={e.id}
              aria-pressed={e.id === current}
              disabled={!link}
              onClick={() => link && jump(link.index)}
            >
              Event {i + 1} · {pp(e.delta)}
            </button>
          );
        })}
      </div>
      <ModelNote />
    </section>
  );
}
