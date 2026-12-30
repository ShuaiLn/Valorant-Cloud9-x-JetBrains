import { replayTarget } from "../replay/identity";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import type { Workspace } from "../services/device";

import { empty, refresh, bookmark, purge } from "../briefing/draft";
import { validatePage, type Detail, type Page, type Row } from "./merge";
import "./list.css";
import { useRef } from "react";
import { Details } from "../intelligence/Details";
import type { Moment, Query } from "../intelligence/model";
export type Jump = {
  team: string;
  valid: () => boolean;
  leave: () => void;
  resume: () => void;
};
export type Branch = {
  query: Query;
  tab: number;
  moment?: Moment;
  revision: string;
  back?: () => void;
};
export type Inspection = Preview & {
  index: number;
  related: number;
  top: number;
  focus?: number;
  close: () => void;
  parent?: Inspection;
  evidenceTop?: number;
  limits?: boolean;
};
import { ProjectReader } from "./project";
import type { Selection } from "../selection/state";

function useList(
  d: Workspace,
  identity: string,
  focus: string,
  enabled: boolean,
  project?: Selection,
) {
  const [page, set] = useState<Page & { key: string }>();
  const [expanded, expand] = useState("");
  const [retry, again] = useState(0);
  const requesting = useRef(false);
  const [problem, warn] = useState<{ key: string; code: string }>();
  const [pending, wait] = useState("");
  const projectId = project?.scope?.id;
  const [local, assign] = useState<{
    id: string;
    reader?: ProjectReader;
    failed?: string;
  }>();
  const [restart, recreate] = useState(0);
  useEffect(() => {
    if (!projectId) return;
    const reader = new ProjectReader(projectId, (failed) =>
      assign((old) =>
        old?.reader === reader ? { id: projectId, failed } : old,
      ),
    );
    assign({ id: projectId, reader });
    return () => reader.close();
  }, [projectId, restart]);
  const service = local?.id === projectId ? local : undefined;
  const reader = projectId ? service?.reader : undefined;
  const client = projectId ? reader : d.client;
  const authorized = () => (projectId ? !!reader?.valid : d.authorized());
  const scope = JSON.stringify([identity, projectId, d.samples]);
  const key = JSON.stringify([scope, focus]);
  const active = !!client && authorized() && (!!reader || !!d.samples.length);
  const [draft, edit] = useState(() => empty(scope));
  if (draft.scope !== scope) edit(empty(scope));
  const all = expanded === scope;
  const [observations, showFacts] = useState("");
  const factsOpen = observations === scope;
  const current = active && page?.key === key ? page : undefined;
  useEffect(() => {
    if (!active) {
      set(undefined);
      if (
        draft.items.some((x) => x.row || x.comparison || x.counter) ||
        draft.revision
      )
        edit(empty(scope));
      expand("");
      showFacts("");
    }
  }, [active, client]);
  useEffect(() => {
    if (!current?.final || current.next !== null) return;
    const live = new Set(current.rows.map((row) => row.id));
    edit((d) => purge(d, Date.now(), live));
  }, [current]);
  useEffect(() => {
    const until = Math.min(
      ...[...draft.items, ...draft.removed].map(
        (i) => i.evidence?.until ?? Infinity,
      ),
    );
    if (!Number.isFinite(until)) return;
    const timer = setTimeout(
      () => edit((d) => purge(d, Date.now())),
      Math.max(0, until - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [draft.items]);
  const reconcile =
    !!current?.final && !!draft.revision && current.revision !== draft.revision;
  useEffect(() => {
    if (current?.final && !draft.revision) edit((old) => refresh(old, current));
  }, [current, draft.revision]);
  useLayoutEffect(() => {
    requesting.current = false;
    if (!active || !enabled || d.busy || !client) return;
    const abort = new AbortController();
    const signal = abort.signal;
    const more = all || factsOpen || reconcile;
    if (current && (!more || current.next === null)) {
      warn(undefined);
      wait("");
      return;
    }
    requesting.current = true;
    wait(key);
    warn(undefined);
    const timer = window.setTimeout(
      () => {
        abort.abort();
        requesting.current = false;
        wait("");
        warn({ key, code: "timeout" });
      },
      reader ? 75000 : 30000,
    );
    async function load() {
      let result = current;
      if (!result) {
        const page = await client!.call<Page>("findings", { focus }, signal);
        signal.throwIfAborted();
        if (!authorized()) throw Error("expired");
        result = { ...validatePage(page), key };
        set(result);
      }
      const complete = (n: number) =>
        !reconcile &&
        !factsOpen &&
        result?.ranked != null &&
        n >= result.ranked;
      if (!more || result.next === null || complete(result.rows.length)) return;
      const rows = result.rows.slice(),
        seen = new Set(rows.map((r) => r.id));
      let offset: number | null = result.next;
      while (offset !== null) {
        const next: Page = await client!.call<Page>(
          "findings",
          { focus, revision: result.revision, offset },
          signal,
        );
        signal.throwIfAborted();
        if (!authorized()) throw Error("expired");
        validatePage(next, result, offset, seen);
        rows.push(...next.rows);
        offset = next.next;
        // Only a verified prefix may become the next retry cursor.
        if (offset !== null)
          set({ ...result, rows: rows.slice(), next: offset });
        if (offset !== null && complete(rows.length)) return;
      }
      set({ ...result, rows, next: null });
    }
    void load()
      .catch((e) => {
        if (!signal.aborted)
          warn({ key, code: e instanceof Error ? e.message : "invalid" });
      })
      .finally(() => {
        clearTimeout(timer);
        if (!signal.aborted) {
          requesting.current = false;
          wait("");
        }
      });
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [key, active, enabled, client, d.busy, all, factsOpen, retry, reconcile]);
  const error =
    service?.failed ?? (problem?.key === key ? problem.code : undefined);
  const loading =
    enabled &&
    !error &&
    (pending === key || (!!projectId && !reader) || (active && !current));
  const restore = useRef("");
  useLayoutEffect(() => {
    if (!restore.current || loading) return;
    const same = restore.current === key;
    restore.current = "";
    if (same && document.activeElement === document.body)
      document
        .querySelector<HTMLElement>(
          error
            ? "[data-findings-retry]"
            : ".ec-findings .ec-finding-link, .ec-local [aria-selected=true]",
        )
        ?.focus({ preventScroll: true });
  }, [key, loading, error]);
  const ids = draft.items.filter((x) => x.manual).map((x) => x.id);
  const rows = current?.rows ?? [];
  const [detail, inspect] = useState<Inspection>();
  const [branch, navigate] = useState<Branch>();
  const revision = current?.revision;
  const ownership = useRef(scope);
  ownership.current = scope;
  const live = useRef(revision);
  live.current = revision;
  useEffect(() => {
    inspect(undefined);
    navigate(undefined);
  }, [revision]);
  const present = enabled && detail?.revision === revision ? detail : undefined;
  const [selection, commit] = useState<{
    revision: string;
    moment: Moment;
    players: string[];
  }>();
  const highlight = selection?.revision === revision ? selection : undefined;
  useEffect(() => {
    commit(undefined);
  }, [revision]);
  function jump(
    m: Moment | Pick<Moment, "sid" | "mapId" | "round">,
    team: string,
    actors: (string | undefined)[] = [],
  ) {
    const link = replayTarget(m);
    const active = document.activeElement;
    const dialog = active?.closest("dialog");
    const saved = present && {
      ...present,
      top: dialog?.scrollTop ?? 0,
      evidenceTop: dialog?.querySelector(".ec-examples")?.scrollTop,
      focus: Array.from(dialog?.querySelectorAll("button") ?? []).findIndex(
        (b) => b === active,
      ),
    };
    const transition: Jump = {
      team,
      valid: () =>
        ownership.current === scope &&
        live.current === revision &&
        authorized(),
      leave: () => {
        const players = Array.from(
          new Set(
            [...actors, "player" in m ? m.player : undefined].filter(
              (x): x is string => !!x,
            ),
          ),
        );
        if (revision)
          commit(
            link.eventId && "index" in m
              ? { revision, moment: m, players }
              : undefined,
          );
        inspect(undefined);
      },
      resume: () => {
        commit(highlight);
        if (saved && transition.valid()) inspect(saved);
      },
    };
    if (reader && project) reader.visit(project, link, transition);
    else d.visit(link, transition);
  }
  return {
    inspect,
    authorized,
    detail: present,
    jump,
    navigate,
    highlight,
    branch: branch?.revision === revision ? branch : undefined,
    target: project?.activeMatch ?? d.target,
    // A temporary analysis may filter to a compact game with no mounted
    // replay. Restore the checked origin before returning its finding.
    captureOrigin() {
      const position = d.evidence.memory.position;
      const target = d.target;
      const match = project?.activeMatch;
      return () => {
        if (
          ownership.current !== scope ||
          live.current !== revision ||
          !authorized()
        )
          return false;
        if (project) project.activate(match);
        else d.pick(target);
        d.evidence.memory.position = position;
        return true;
      };
    },
    current,
    rows,
    draft,
    edit,
    reconcile,
    ids,
    all,
    focus,
    client,
    scope,
    active,
    loading,
    error,
    retrying: loading && retry > 0,
    retry: () => {
      if (
        !error ||
        loading ||
        requesting.current ||
        (!projectId && !authorized())
      )
        return;
      requesting.current = true;
      if (document.activeElement?.hasAttribute("data-findings-retry"))
        restore.current = key;
      warn(undefined);
      wait(key);
      if (service?.failed) {
        assign(undefined);
        recreate((n) => n + 1);
      }
      again((n) => n + 1);
    },
    factsOpen,
    toggleFacts: () => showFacts(factsOpen ? "" : scope),
    addCounter: (id: string, team: string, text: string, rounds: Moment[]) => {
      const until = reader ? reader.cutoff : d.evidenceCutoff();
      if (
        !current?.final ||
        !revision ||
        revision !== live.current ||
        scope !== ownership.current ||
        !authorized() ||
        until <= Date.now() ||
        !rounds.length
      )
        return;
      edit((d) =>
        d.scope !== scope || d.items.some((x) => x.id === id)
          ? d
          : {
              ...d,
              dirty: true,
              items: [
                ...d.items,
                {
                  id,
                  manual: true,
                  counter: { team, text, rounds },
                  evidence: {
                    scope,
                    revision,
                    until,
                    anchor: rounds[0],
                    qualifier: "Operator preparation hypothesis",
                  },
                },
              ],
            },
      );
    },
    add: (row: Row, hypothesis?: string, anchor?: Moment, qualifier = "") => {
      const until = reader ? reader.cutoff : d.evidenceCutoff();
      if (
        !revision ||
        revision !== live.current ||
        scope !== ownership.current ||
        !authorized() ||
        !current?.final ||
        until <= Date.now()
      )
        return false;
      edit((d) =>
        bookmark(
          d,
          row,
          hypothesis,
          anchor ? { scope, revision, until, anchor, qualifier } : undefined,
        ),
      );
      return true;
    },
    expand: () => expand(all ? "" : scope),
  };
}
export const Context = createContext<ReturnType<typeof useList> | null>(null);
export function FindingProvider({
  d,
  identity,
  focus,
  enabled,
  guard,
  project,
  children,
}: {
  d: Workspace;
  identity: string;
  focus: string;
  enabled: boolean;
  project?: Selection;
  guard?: { current: boolean };
  children: ReactNode;
}) {
  const state = useList(d, identity, focus, enabled, project);
  useEffect(() => {
    if (guard) guard.current = state.draft.dirty;
    // A full document refresh always opens Selection. Keep the in-app draft
    // guard on explicit replacement without trapping browser reload.
  }, [state.draft.dirty, guard]);
  return (
    <Context.Provider value={state}>
      {children}
      {state.detail && (
        <Details key={state.detail.row.id} preview={state.detail} />
      )}
    </Context.Provider>
  );
}
const explanations: Record<string, string> = {
  revision: "The Findings revision is missing or invalid.",
  invalid: "The Findings response could not be verified.",
  stale: "The Findings pages no longer match.",
  timeout: "Findings took too long to load.",
  cancelled: "The Findings request was cancelled.",
  storage: "Findings exceed the local evidence limit. Select fewer matches.",
  expired:
    "Access to this evidence has expired. Check your selection and access.",
  access: "Access to Findings is unavailable.",
  rights: "These sources do not permit Findings.",
  missing: "Required match data is missing.",
  source: "The requested source is unavailable.",
  evidence: "No eligible observations are available for Findings.",
  worker: "The Findings worker stopped.",
};
export function FindingStatus() {
  const state = useContext(Context)!;
  const code = state.error;
  if (state.loading)
    return (
      <p role="status">
        {state.retrying ? "Retrying Findings…" : "Loading Findings…"}
      </p>
    );
  if (!code) return null;
  const denied = [
    "access",
    "rights",
    "expired",
    "401",
    "403",
    "404",
    "409",
    "storage",
    "evidence",
    "source",
    "missing",
  ].includes(code);
  return (
    <p role="alert">
      {explanations[code] ??
        (denied
          ? "Findings access or scope changed."
          : "Findings could not be loaded.")}{" "}
      {denied ? (
        <a href="#selection">Review selection</a>
      ) : (
        <button data-findings-retry="" onClick={state.retry}>
          Try again
        </button>
      )}
    </p>
  );
}
export function FindingList() {
  const state = useContext(Context);
  if (!state) return null;
  const { all, rows, current } = state;
  if (!current)
    return state.error || state.loading ? (
      <section
        className="ec-findings"
        aria-label="Key Tactical Findings"
        aria-busy={state.loading}
      >
        <h3>Key Tactical Findings</h3>
        <FindingStatus />
        {state.loading && <div aria-hidden className="ec-finding-skeleton" />}
      </section>
    ) : null;
  const ranked = rows.filter((r) => r.score !== null);
  const facts = rows.filter((r) => r.score === null);
  const items = all ? ranked : ranked.slice(0, 3);
  const link = (row: Row) => (
    <FindingLink key={row.id} row={row} revision={current.revision} />
  );
  return (
    <>
      <section className="ec-findings" aria-label="Key Tactical Findings">
        <header>
          <h3>Key Tactical Findings</h3>
          {(current.ranked ?? ranked.length) > 3 && (
            <button
              aria-expanded={all}
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true });
                state.expand();
              }}
            >
              {all ? "Show less" : "View all"}
            </button>
          )}
        </header>
        <FindingStatus />
        {!current.final ? (
          <p role="status">
            Selected matches are incomplete. Ranking is on hold.
          </p>
        ) : (
          !items.length && (
            <p>
              No supported tactical findings.{" "}
              <a href="#selection">Review selection</a>
            </p>
          )
        )}
        {items.map(link)}
      </section>
      {(facts.length > 0 ||
        (current.next !== null &&
          (current.population ?? Infinity) > (current.ranked ?? 0))) && (
        <section
          className="ec-linked-findings ec-observations"
          aria-label="Recorded observations"
        >
          <button aria-expanded={state.factsOpen} onClick={state.toggleFacts}>
            Recorded observations
          </button>
          {state.factsOpen && (
            <>
              <p>These observations are outside the priority ranking.</p>
              {facts.map(link)}
              {!facts.length && !state.loading && (
                <p>No additional observations.</p>
              )}
            </>
          )}
        </section>
      )}
    </>
  );
}
// Keep only immutable return coordinates. A Replay visit can unmount
// the entire application subtree that owned the original button.
function restoreRow(
  source: string | null | undefined,
  slot: number,
  sentence: string,
  top: number,
) {
  const restore = () => {
    const node = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".ec-findings, .ec-linked-findings",
      ),
    ).find(
      (s) =>
        s.getAttribute("aria-label") === source && s.getClientRects().length,
    );
    const target =
      node?.querySelectorAll<HTMLElement>(".ec-finding-link")[slot];
    if (
      target?.getClientRects().length &&
      target.textContent?.startsWith(sentence)
    ) {
      if (document.activeElement !== target) {
        target.focus({ preventScroll: true });
      }
      window.scrollTo(0, top);
      if (document.activeElement === target) stop();
    }
  };
  const observer = new MutationObserver(restore);
  observer.observe(document.body, {
    subtree: true,
    childList: true,
  });
  const frame = requestAnimationFrame(restore);
  const stop = () => {
    clearTimeout(timeout);
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("pointerdown", stop);
    window.removeEventListener("keydown", stop);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("hashchange", stop);
  };
  for (const event of ["pointerdown", "keydown", "wheel", "hashchange"])
    window.addEventListener(event, stop);
  const timeout = setTimeout(stop, 15000);
}

function dismissFinding(
  inspect: (next?: Inspection) => void,
  parent: Inspection | undefined,
  source: string | null | undefined,
  slot: number,
  sentence: string,
  top: number,
) {
  return () => {
    inspect(parent);
    if (!parent) restoreRow(source, slot, sentence, top);
  };
}

export function FindingLink({
  row,
  revision,
  scoreLabel,
  saved,
  active,
}: {
  active?: { sid: string; mapId: string; rounds: number[] };
  scoreLabel?: boolean;
  row: Row;
  revision: string;
  saved?: import("../briefing/draft").Entry["evidence"];
}) {
  const state = useContext(Context)!;
  const [error, warn] = useState(false);
  const [denied, deny] = useState(false);
  const [busy, wait] = useState(false);
  const request = useRef<AbortController | undefined>(undefined);
  useEffect(() => {
    deny(false);
    warn(false);
    return () => {
      request.current?.abort();
      request.current = undefined;
    };
  }, [revision]);
  async function open(event: React.MouseEvent<HTMLButtonElement>) {
    event.currentTarget.focus({ preventScroll: true });
    if (busy) return;
    request.current = new AbortController();
    const { signal } = request.current;
    const origin = document.activeElement as HTMLElement;
    const top = scrollY;
    const dialog = origin.closest("dialog");
    const parent = state.detail && {
      ...state.detail,
      top: dialog?.scrollTop ?? 0,
      evidenceTop: dialog?.querySelector(".ec-examples")?.scrollTop,
      focus: Array.from(dialog?.querySelectorAll("button") ?? []).findIndex(
        (b) => b === origin,
      ),
    };
    wait(true);
    warn(false);
    try {
      if (saved && (state.scope !== saved.scope || Date.now() >= saved.until))
        throw Error("expired");
      const data = await state.client!.call<Detail>(
        "findings",
        { revision, id: row.id, focus: state.focus },
        signal,
      );
      if (
        !state.authorized() ||
        data.revision !== revision ||
        !data.links.length ||
        !data.support[0]?.moments[0] ||
        data.links.some((link, i) => {
          const anchor = data.support[i]?.moments[0];
          return (
            !anchor ||
            !replayTarget(anchor).eventId ||
            link.eventId !== anchor.eventId ||
            link.index !== anchor.index ||
            link.sid !== anchor.sid ||
            link.mapId !== anchor.mapId ||
            link.round !== anchor.round
          );
        })
      )
        throw Error("invalid");
      let index = 0,
        related = 0;
      if (saved || active) {
        // A briefing may point at a contrary observation or a later event in a sequence.
        // Resolve it against the current revision even when only the focus changed.
        const target = saved?.anchor;
        for (;;) {
          const list = [...data.support, ...data.contrary];
          const slot = target
            ? list.findIndex((ex) =>
                ex.moments.some(
                  (m) =>
                    m.sid === target.sid &&
                    m.mapId === target.mapId &&
                    m.round === target.round &&
                    m.eventId === target.eventId &&
                    m.index === target.index &&
                    m.tick === target.tick,
                ),
              )
            : data.support.findIndex(
                (ex) =>
                  ex.sid === active!.sid &&
                  ex.mapId === active!.mapId &&
                  active!.rounds.includes(ex.round),
              );
          if (slot >= 0) {
            index =
              slot < data.support.length
                ? slot
                : data.support.length - slot - 1;
            if (target)
              related = list[slot].moments.findIndex(
                (m) => m.eventId === target.eventId && m.index === target.index,
              );
            break;
          }
          if (
            data.more === null ||
            !state.authorized() ||
            (saved && Date.now() >= saved.until)
          )
            throw Error("stale");
          const page = await state.client!.call<Detail>(
            "findings",
            { revision, id: row.id, focus: state.focus, offset: data.more },
            signal,
          );
          if (
            page.revision !== revision ||
            (page.more !== null && page.more <= data.more)
          )
            throw Error("stale");
          data.more = page.more;
          data.support.push(...page.support);
          data.contrary.push(...page.contrary);
          data.links.push(...page.links);
        }
        if (!state.authorized() || (saved && Date.now() >= saved.until))
          throw Error("expired");
      }
      if (
        !signal.aborted &&
        data.links.length &&
        origin === document.activeElement
      ) {
        const section = origin.closest(".ec-findings, .ec-linked-findings");
        const slot = Array.from(
          section?.querySelectorAll(".ec-finding-link") ?? [],
        ).indexOf(origin);
        const source = section?.getAttribute("aria-label");
        if (!parent && !history.state?.finding)
          history.pushState({ ...history.state, finding: true }, "");
        state.inspect({
          row,
          data,
          revision,
          index,
          related,
          top: 0,
          parent,
          close: dismissFinding(
            state.inspect,
            parent,
            source,
            slot,
            row.sentence,
            top,
          ),
        });
      }
    } catch (e) {
      if (!signal.aborted) {
        warn(true);
        if (
          e instanceof Error &&
          [
            "invalid",
            "expired",
            "stale",
            "rights",
            "access",
            "403",
            "401",
          ].includes(e.message)
        )
          deny(true);
      }
    } finally {
      if (request.current?.signal === signal) request.current = undefined;
      wait(false);
    }
  }
  return (
    <>
      <button
        type="button"
        role="link"
        disabled={denied}
        aria-busy={busy}
        className="ec-finding-link"
        onClick={open}
      >
        <span>{row.sentence}</span>
        {row.score !== null && (
          <strong>
            {scoreLabel && "Score "}
            {row.score}/100
          </strong>
        )}
      </button>
      {error && (
        <p role="alert">The evidence has changed. Reopen the selection.</p>
      )}
    </>
  );
}
export type Preview = { row: Row; data: Detail; revision: string };
