import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Workspace } from "../services/device";

import { empty, refresh, remove, bookmark, purge } from "../briefing/draft";
import { type Detail, type Page, type Row } from "./merge";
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
  const [error, warn] = useState("");
  const projectId = project?.scope?.id;
  const [local, assign] = useState<{ id: string; reader: ProjectReader }>();
  useEffect(() => {
    if (!projectId) return;
    const reader = new ProjectReader(projectId, () => assign(undefined));
    assign({ id: projectId, reader });
    return () => reader.close();
  }, [projectId, retry]);
  const reader =
    projectId && local?.id === projectId ? local.reader : undefined;
  const client = projectId ? reader : d.client;
  const authorized = () => !!reader || d.authorized();
  const scope = JSON.stringify([identity, d.samples]);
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
    const abort = new AbortController(),
      signal = abort.signal;
    async function load() {
      let result = current;
      if (!result) {
        const data = await client!.call<Page>("findings", { focus }, signal);
        if (signal.aborted || !authorized()) return;
        result = { ...data, key };
        set(result);
      }
      warn("");
      if (all || reconcile) {
        const rows = result.rows.slice();
        let offset = result.next;
        while (offset != null) {
          const next = await client!.call<Page>(
            "findings",
            { focus, revision: result.revision, offset },
            signal,
          );
          if (
            signal.aborted ||
            !authorized() ||
            next.revision !== result.revision
          )
            return;
          rows.push(...next.rows);
          offset = next.next;
        }
        if (result.next !== null) set({ ...result, rows, next: null });
      }
    }
    void load().catch((e) => {
      if (!signal.aborted && e.message !== "cancelled") warn(key);
    });
    return () => abort.abort();
  }, [key, active, enabled, client, d.busy, all, retry, reconcile]);
  const ids = draft.items.filter((x) => x.manual).map((x) => x.id);
  const rows = current?.rows ?? [];
  const [detail, inspect] = useState<Inspection>();
  const [branch, navigate] = useState<Branch>();
  const revision = current?.revision;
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
      valid: () => !!revision && live.current === revision && authorized(),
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
    error: error === key,
    retry: () => again((n) => n + 1),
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
export function FindingList() {
  const state = useContext(Context);
  if (!state) return null;
  const { all, rows, current } = state;
  const items = all ? rows : rows.slice(0, 3);
  if (state.error)
    return (
      <p role="alert">
        Findings could not be loaded.{" "}
        <button onClick={state.retry}>Try again</button>
      </p>
    );
  if (!items.length || !current) return null;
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
        !signal.aborted &&
        data.links.length &&
        origin === document.activeElement
      ) {
        const section = origin.closest(".ec-findings");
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
                  document.querySelectorAll<HTMLElement>(".ec-findings"),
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
