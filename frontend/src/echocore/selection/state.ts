import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useDevice } from "../services/device";
import { type Criteria, type Query } from "../../device-scope";
import { get } from "../../api";

import type { Ready } from "../services/preparation";
export type Team = {
  id: string;
  name: string;
  source: string;
  count?: number;
  region?: string;
  brandingRevision?: string;
  image?: import("../selection/Assets").ImageGrant;
  aliases?: string[];
};
export type Directory = {
  nextCursor?: string | null;
  revision?: string;
  rosters?: import("../../device-scope").PublicRoster[];
  teams: Team[];
  presets: Record<string, string[]>;
  features: string[];
};
export type Entry = {
  start?: string;
  rosters?: string[][];
  mapNames?: string[];
  orderedMapIds?: string[];
  mapIds?: string[];
  games?: string[];
  teamIds?: string[];
  id: string;
  date: string;
  names: string[];
  source: string;
  version: string;
  event?: string;
  evidence: string;
  eligibility: string;
  coverage: {
    features: Record<string, string>;
    sourceAvailability: string;
    processing: string;
    synchronization: string;
    vod: string;
    vodIndex: string;
    conflicts?: string[];
  };
  score?: string;
  participants?: string[];
  maps?: {
    score?: string;
    names?: string[];
    participantIds?: string[];
    scores?: (number | null)[];
    id: string;
    name: string;
    patch?: string;
  }[];
};
export type History = {
  matches: Entry[];
  players: { game: string; name: string; agent?: string; status: string }[];
};
type Sample = {
  selected: Entry[];
  summary: string;
  requested: number;
  reason: string;
  exclusions: (Entry & { reasons: Record<string, string> })[];
  unverified: number;
  nextCandidates: Entry[];
  limits: Record<string, number>;
  used: Record<string, number>;
  canExpand: boolean;
};
export type Scope = {
  id: string;
  parent?: string;
  request: {
    teams: string[];
    modules: string[];
    n: number;
    mode: string;
    shared: boolean;
    cohorts?: Record<string, Criteria>;
    relationship?: "opponent" | "direct" | "independent";
    focus?: string;
    revision?: string;
  };
  teams: Record<
    string,
    {
      newestKnown: Entry | null;
      currentVerified: boolean;
      modules: Record<string, Sample>;
    }
  >;
};
export function useSelection(
  route: string,
  binding: string,
  preparing: { current: boolean },
) {
  type Target = { team: string; sid: string; mapId: string; replay?: boolean };
  const gameOpener = useRef<((target: Target) => Promise<boolean>) | undefined>(
    undefined,
  );
  const [catalog, save] = useState<Directory>(),
    [roles, setRoles] = useState<Ready["roles"]>(),
    [scope, setScope] = useState<Scope>(),
    [editor, edit] = useState<string>(),
    [focus, setFocus] = useState("general"),
    [failed, fail] = useState(false),
    [attempt, retry] = useState(0);
  useEffect(() => {
    const ac = new AbortController();
    fail(false);
    const timer = window.setTimeout(() => {
      get<Directory>("/scopes/teams?presets=1", ac.signal)
        .then((d) => save((old) => old ?? d))
        .catch(() => {});
    }, 1200);
    async function directory() {
      const d = await get<Directory>(
        "/selection/directory?limit=100",
        ac.signal,
      );
      while (d.nextCursor) {
        const page = await get<Directory>(
          "/selection/directory?limit=100&cursor=" + d.nextCursor,
          ac.signal,
        );
        if (d.revision !== page.revision) throw Error("Directory changed");
        d.teams.push(...page.teams);
        d.nextCursor = page.nextCursor;
      }
      return d;
    }
    directory()
      .then((d) => {
        clearTimeout(timer);
        d.teams.sort(
          (a, b) =>
            Number(b.source === "VCT Reference") -
            Number(a.source === "VCT Reference"),
        );
        save(d);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => {
      clearTimeout(timer);
      ac.abort();
    };
  }, [attempt]);
  const [activeMatch, activate] = useState<{
    team: string;
    sid: string;
    mapId?: string;
    round?: number;
    eventId?: string;
    index?: number;
  }>();
  const device = useDevice(
    scope,
    catalog?.presets,
    route,
    JSON.stringify(activeMatch),
    catalog?.rosters,
    binding,
  );
  // A later restore, withdrawal or navigation supersedes any pending selection.
  const analysisView = useRef<
    | {
        owner: string;
        game: string;
        tab: number;
        spike: boolean;
        query: import("../intelligence/model").Query;
        utility?: import("../intelligence/Utility").UtilityView;
        operator?: import("../intelligence/Operator").OperatorView;
        outcomes?: import("../intelligence/RoundStrip").RoundSelection;
        performance?: import("../intelligence/RoundStrip").RoundSelection;
      }
    | undefined
  >(undefined);
  useLayoutEffect(() => {
    if (!device.query && !scope) analysisView.current = undefined;
  }, [device.query, scope]);
  const draftGuard = useRef(false);
  const replaceDraft = () =>
    !draftGuard.current ||
    window.confirm(
      "Start a new briefing? The current selection, notes and bookmarks will be discarded.",
    );
  const pending = useRef<AbortController | null>(null);
  const cancelRead = (owner?: AbortSignal) => {
    if (owner && owner !== pending.current?.signal) return;
    pending.current?.abort();
    pending.current = null;
    preparing.current = false;
  };
  useLayoutEffect(() => () => cancelRead(), [route]);
  const beginRead = (start = false) => {
    cancelRead();
    pending.current = new AbortController();
    preparing.current = start;
    return pending.current.signal;
  };
  return {
    gameOpener,
    openGame: (target: Target) =>
      gameOpener.current?.(target) ?? Promise.resolve(false),
    analysisView,
    draftGuard,
    replaceDraft,
    activeMatch,
    activate,
    editor,
    edit,
    focus,
    setFocus,
    beginRead,
    cancelRead,
    device,
    catalog,
    scope,
    roles,
    publishInventory: (from: Scope, to: Scope) =>
      setScope((current) => (current === from ? to : current)),
    setScope: (s: Scope | undefined, q?: Query, prepared?: Ready) => {
      if (route === "lab" && device.reference) return;
      if (!prepared && !replaceDraft()) return;
      cancelRead();
      device.apply(q, prepared?.frame);
      setRoles(prepared?.roles);
      setFocus(q?.focus ?? s?.request.focus ?? "general");
      activate(prepared?.target);
      setScope(s);
    },
    failed,
    reload: () => retry((x) => x + 1),
  };
}
export type Selection = ReturnType<typeof useSelection>;
export function entries(scope: Scope) {
  return Array.from(
    new Map(
      Object.values(scope.teams).flatMap((t) =>
        Object.values(t.modules).flatMap((s) =>
          s.selected.map((m) => [m.id, m] as const),
        ),
      ),
    ).values(),
  );
}
