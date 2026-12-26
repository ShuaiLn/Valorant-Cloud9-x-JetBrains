import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import type { Workspace } from "../services/device";

import { empty, refresh, remove, bookmark, purge } from "../briefing/draft";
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
  const current = active && page?.key === key ? page : undefined;
  useEffect(() => {
    if (!active) {
      set(undefined);
      if (draft.items.some((x) => x.row || x.comparison) || draft.revision)
        edit(empty(scope));
      expand("");
    }
  }, [active, client]);
  useEffect(() => {
    if (!current?.final || current.next !== null) return;
    const live = new Set(current.rows.map((row) => row.id));
    edit((d) => purge(d, Date.now(), live));
  }, [current]);
  const reconcile =
    !!current?.final && !!draft.revision && current.revision !== draft.revision;
  useEffect(() => {
    if (current?.final && !draft.revision) edit((old) => refresh(old, current));
  }, [current, draft.revision]);
  useEffect(() => {
    if (!active || !enabled || d.busy || !client) return;
    const abort = new AbortController();
    const signal = abort.signal;
    const more = all || reconcile;
    if (current && (!more || current.next === null)) {
      warn(undefined);
      wait("");
      return;
    }
    wait(key);
    warn(undefined);
    const timer = window.setTimeout(
      () => {
        abort.abort();
        wait("");
        warn({ key, code: "timeout" });
      },
      reader ? 120000 : 30000,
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
      if (!more || result.next === null) return;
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
        if (!signal.aborted) wait("");
      });
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [key, active, enabled, client, d.busy, all, retry, reconcile]);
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
  function jump(m: Moment, team: string, actors: (string | undefined)[] = []) {
    const { sid, mapId, round, index, eventId } = m;
    const link = { sid, mapId, round, index, eventId };
    const active = document.activeElement;
    const dialog = active?.closest("dialog");
    const saved = present && {
      ...present,
      top: dialog?.scrollTop ?? 0,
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
          new Set([...actors, m.player].filter((x): x is string => !!x)),
        );
        if (revision) commit({ revision, moment: m, players });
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
      if (!error || loading) return;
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
    add: (row: Row, hypothesis?: string) =>
      edit((d) => bookmark(d, row, hypothesis)),
    toggle: (row: Row) =>
      edit((d) => {
        const item = d.items.find((x) => x.id === row.id);
        return item?.manual ? remove(d, item) : bookmark(d, row);
      }),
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
    if (!state.draft.dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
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
  const items = all ? rows : rows.slice(0, 3);
  if (!items.length || !current)
    return state.error || state.loading ? <FindingStatus /> : null;
  return (
    <section className="ec-findings" aria-label={"Key Tactical Findings"}>
      <header>
        <h3>Key Tactical Findings</h3>
        {rows.length > 3 && (
          <button aria-expanded={all} onClick={state.expand}>
            {all ? "Show less" : "View all"}
          </button>
        )}
      </header>
      <FindingStatus />
      <div className="ec-score-label">Reference score</div>
      {items.map((row) => (
        <FindingLink key={row.id} row={row} revision={current.revision} />
      ))}
    </section>
  );
}
export function FindingLink({ row, revision }: { row: Row; revision: string }) {
  const state = useContext(Context)!;
  const [error, warn] = useState(false);
  const [busy, wait] = useState(false);
  const [request] = useState(() => ({ abort: new AbortController() }));
  useEffect(() => () => request.abort.abort(), [revision]);
  async function open() {
    if (busy) return;
    request.abort = new AbortController();
    const { signal } = request.abort;
    const origin = document.activeElement as HTMLElement;
    const top = scrollY;
    const parent = state.detail;
    wait(true);
    warn(false);
    try {
      const data = await state.client!.call<Detail>(
        "findings",
        { revision, id: row.id, focus: state.focus },
        signal,
      );
      if (
        !state.authorized() ||
        data.revision !== revision ||
        !data.links.length
      )
        throw Error("invalid");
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
          index: 0,
          related: 0,
          top: 0,
          parent,
          close: () => {
            state.inspect(parent);
            if (!parent) {
              const restore = () => {
                const node = Array.from(
                  document.querySelectorAll<HTMLElement>(
                    ".ec-findings, .ec-linked-findings",
                  ),
                ).find(
                  (s) =>
                    s.getAttribute("aria-label") === source &&
                    s.getClientRects().length,
                );
                const target = origin.isConnected
                  ? origin
                  : node?.querySelectorAll<HTMLElement>(".ec-finding-link")[
                      slot
                    ];
                if (
                  target?.getClientRects().length &&
                  target.textContent?.startsWith(row.sentence)
                ) {
                  if (document.activeElement !== target) {
                    target.focus({ preventScroll: true });
                    window.scrollTo(0, top);
                  }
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
              for (const event of [
                "pointerdown",
                "keydown",
                "wheel",
                "hashchange",
              ])
                window.addEventListener(event, stop);
              const timeout = setTimeout(stop, 15000);
            }
          },
        });
      }
    } catch {
      if (!signal.aborted) warn(true);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <button
        type="button"
        role="link"
        aria-busy={busy}
        className="ec-finding-link"
        onClick={open}
      >
        <span>{row.sentence}</span>
        <strong>{row.score}</strong>
      </button>
      {error && (
        <p role="alert">The evidence has changed. Reopen the selection.</p>
      )}
    </>
  );
}
export type Preview = { row: Row; data: Detail; revision: string };
