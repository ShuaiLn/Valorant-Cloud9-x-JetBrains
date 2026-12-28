import { useState, useLayoutEffect, useRef } from "react";

export const destinations = {
  explorer: ["Selection", "Team Selection"],
  "selection/matches": ["Selection", "Match Selection"],
  "selection/maps": ["Selection", "Map Selection"],
  "selection/filters": ["Selection", "Advanced Filters"],
  "selection/focus": ["Selection", "Analysis Focus"],
  overview: ["Analysis", "Analysis"],
  match: ["Analysis", "Match history"],
  "match/match-replay": ["Analysis", "Interactive Replay"],
  "match/major-events": ["Analysis", "Major Events"],
  "match/kill-moments": ["Analysis", "Kill Moments"],
  "match/death-analysis": ["Analysis", "Death Analysis"],
  tactical: ["Analysis", "Spatial"],
  "tactical/heatmaps": ["Analysis", "Heatmap"],
  "tactical/utility-analysis": ["Analysis", "Utility Analysis"],
  "tactical/operator-profiler": ["Analysis", "Operator Profiler"],
  findings: ["Analysis", "Key Tactical Findings"],
  team: ["Analysis", "Team Intelligence"],
  opponent: ["Analysis", "Opponent Intelligence"],
  player: ["Analysis", "Player Intelligence"],
  agents: ["Analysis", "Agent Composition"],
  economy: ["Analysis", "Economy Analysis"],
  vod: ["Analysis", "Video & Highlights"],
  lab: ["Analysis", "Contextual What-If"],
  limits: ["Analysis", "Limitations"],
  reports: ["Coach Briefing", "Coach Briefing"],
  settings: ["Settings", "Appearance"],
  "settings/reports": ["Settings", "AI Intelligence & Reports"],
  analysis: ["Settings", "Analysis Manager"],
  data: ["Settings", "Data"],
  "settings/history": ["Settings", "Research History"],
  "settings/legal": ["Settings", "Legal & Data Usage"],
} as const;
export type Route = keyof typeof destinations;
export const paths = Object.keys(destinations) as Route[];
export type Area = (typeof destinations)[Route][0];
export const order: Area[] = [
  "Selection",
  "Analysis",
  "Coach Briefing",
  "Settings",
];
const canonical: Partial<Record<Route, string>> = {
  explorer: "selection",
  reports: "briefing",
  data: "settings/data",
  analysis: "settings/jobs",
  overview: "analysis/overview",
  match: "analysis/history",
  "match/match-replay": "analysis/replay",
  tactical: "analysis/spatial",
  "tactical/heatmaps": "analysis/heatmap",
};
export function fragment(route: Route) {
  return (
    canonical[route] ??
    (destinations[route][0] === "Analysis"
      ? "analysis/" + route.split("/").at(-1)
      : route)
  );
}
const aliases = new Map(paths.map((path) => [fragment(path), path]));
export function resolveFragment(hash: string): Route {
  const value = hash.replace(/^#/, "");
  return (
    paths.find((r) => r === value) ??
    aliases.get(value) ??
    (value.startsWith("settings/")
      ? "settings"
      : value.startsWith("analysis/")
        ? "overview"
        : "explorer")
  );
}
export function entry(full: boolean, series: number): Route {
  return full
    ? "match/match-replay"
    : series === 1
      ? "match/major-events"
      : series
        ? "overview"
        : "explorer";
}
const targets = new Map<Route, string>([
  ["selection/matches", "#matches"],
  ["selection/maps", "#maps"],
  ["selection/filters", "#filters"],
  ["selection/focus", "#focus"],
]);
export function needsWorkspace(path: Route) {
  const area = destinations[path][0];
  return area === "Analysis" || area === "Coach Briefing";
}

export function useNavigation() {
  const workspace = useRef(false);
  const preparing = useRef(false);
  const [frame, move] = useState(() => ({
    path: "explorer" as Route,
    id: 0,
  }));
  const positions = useRef(
    new Map<number, { top: number; scope: string; origin?: HTMLElement }>(),
  );
  const current = useRef("");
  const locked = useRef(false);
  useLayoutEffect(() => {
    let next = 0;
    let last: Route = "explorer";
    const original = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const known = new Map<number, string>();
    const instance = crypto.randomUUID();
    const change = (event?: HashChangeEvent) => {
      // The participant shell is mounted only after authentication.
      const requested = event ? resolveFragment(location.hash) : "explorer";
      if (preparing.current && needsWorkspace(requested)) {
        history.replaceState(history.state, "", "#" + fragment(last));
        return;
      }
      const prior = history.state;
      const owned = prior?.document === instance && known.has(prior.ec);
      const stale =
        prior?.ec != null &&
        (!owned || known.get(prior.ec) !== current.current);
      const path =
        needsWorkspace(requested) && (!workspace.current || stale)
          ? "explorer"
          : requested;
      if (locked.current && path !== "lab") {
        history.replaceState(
          history.state,
          "",
          location.pathname + location.search + "#" + fragment("lab"),
        );
        document.getElementById("exit-what-if")?.focus();
        return;
      }
      const id = owned && !stale ? prior.ec : ++next;
      known.set(id, current.current);
      if (known.size > 64) known.delete(known.keys().next().value!);
      history.replaceState(
        {
          ec: id,
          document: instance,
          ...(owned && !stale && prior.finding ? { finding: true } : {}),
        },
        "",
        location.pathname + location.search + "#" + fragment(path),
      );
      last = path;
      move({ id, path });
    };
    change();
    window.addEventListener("hashchange", change);
    return () => {
      window.removeEventListener("hashchange", change);
      history.scrollRestoration = original;
    };
  }, []);
  useLayoutEffect(() => {
    for (const [id, frame] of positions.current)
      if (frame.scope !== current.current) positions.current.delete(id);
  });
  const heading = useRef<HTMLHeadingElement>(null);
  const path = frame.path;
  function focus() {
    const selector = targets.get(path);
    const el = selector && document.querySelector<HTMLElement>(selector);
    if (el) {
      const details = el.closest("details");
      if (details) details.open = true;
      el.focus();
      el.scrollIntoView({ block: "center" });
    } else heading.current?.focus({ preventScroll: true });
  }
  useLayoutEffect(() => {
    document.title = destinations[path][1] + " · EchoCore";
    const old = positions.current.get(frame.id);
    const top = old?.scope === current.current ? old.top : 0;
    window.scrollTo(0, top);
    if (
      old?.scope === current.current &&
      old.origin?.isConnected &&
      old.origin.getClientRects().length
    ) {
      old.origin.focus({ preventScroll: true });
    } else focus();
    const capture = (event: MouseEvent) => {
      const node =
        event.target instanceof Element
          ? event.target.closest("a[href^='#']")
          : null;
      if (node instanceof HTMLElement && !node.closest("dialog"))
        positions.current.set(frame.id, {
          scope: current.current,
          top: scrollY,
          origin: node,
        });
    };
    document.addEventListener("click", capture, true);
    const save = () => {
      positions.current.set(frame.id, { scope: current.current, top: scrollY });
      if (positions.current.size > 64)
        positions.current.delete(positions.current.keys().next().value!);
    };
    window.addEventListener("scroll", save);
    return () => {
      window.removeEventListener("scroll", save);
      document.removeEventListener("click", capture, true);
    };
  }, [frame]);
  return {
    path,
    heading,
    focus,
    current,
    locked,
    workspace,
    preparing,
    toSelection: () => {
      history.replaceState(history.state, "", "#" + fragment("explorer"));
      move((old) => ({ ...old, path: "explorer" }));
    },
    area: destinations[path][0],
    title: destinations[path][1],
  };
}
