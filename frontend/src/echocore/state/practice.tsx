import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { get } from "../../api";

import { initialCart } from "../../practice-data";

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
