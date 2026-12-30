import type { Browsing } from "./Directory";
import { flushSync } from "react-dom";
import { useEffect, useLayoutEffect, useMemo, useState, useRef } from "react";
import { Plus, SlidersHorizontal } from "lucide-react";
import {
  entries,
  type Selection,
  type Scope,
  type Team,
} from "../selection/state";
import { Focus } from "./Focus";
import { catalog as agentCatalog } from "../../heat-plane";
import { resolve, type Query } from "../../device-scope";
import { get } from "../../api";
import { Dialog } from "../design-system/controls";
import {
  Preparation,
  preparationFailure,
  preparationSignal,
  type PreparationStage,
  stageServer,
  teamRoles,
  type Ready,
} from "../services/preparation";
import {
  historyRows,
  selectionRead,
  type Preview,
} from "../services/transport";
import { Matches, Teams } from "./Directory";
import { Filters } from "./Filters";
import {
  asset,
  logo,
  thumbnail,
  Mark,
  clearAssets,
  retainDirectory,
} from "./Assets";
import {
  blank,
  device,
  fresh,
  keys,
  localRows,
  explicitDraft,
  nextHistory,
  preferredGame,
  query,
  restored,
  sourceId,
  type Draft,
  type Row,
  type Sample,
} from "./model";
import "./selection.css";

type Panel = "own" | "opponent" | "matches" | "filters" | "review";
type Proposal = {
  server?: Query;
  local?: Query;
  dates: string[];
  empty: boolean;
  draft: Draft;
};
export function SelectionWorkspace({
  selection: x,
  localProject = false,
  path,
}: {
  selection: Selection;
  localProject?: boolean;
  path: string;
}) {
  const { device: w, catalog, scope } = x;
  const [d, set] = useState(blank);
  const snapshot = useRef<
    { draft: Draft; team: string; views: Record<string, Browsing> } | undefined
  >(undefined);
  const [panel, show] = useState<Panel>();
  const [views, setViews] = useState<Record<string, Browsing>>({});
  const [target, point] = useState("");
  const [history, store] = useState<Record<string, Row[]>>({});
  const [problem, fail] = useState("");

  const [failure, setFailure] =
    useState<ReturnType<typeof preparationFailure>>();
  const [retry, reload] = useState(0);
  const [proposal, propose] = useState<Proposal>();
  const [busy, wait] = useState("");
  const [progress, updateProgress] = useState(0);
  const [activity, describe] = useState<PreparationStage>("resolve");
  const preparation = useRef(new Preparation<Ready>());
  const [players, roster] = useState<string[]>([]);
  const attempt = useRef({ key: "", id: crypto.randomUUID() });
  const activeRead = useRef<
    { signal: AbortSignal; server: boolean } | undefined
  >(undefined);
  const committed = useRef<
    { key: string; id: string; focus: string } | undefined
  >(undefined);
  const teams = useMemo<Team[]>(
    () => [...w.options, ...(catalog?.teams ?? [])],
    [catalog, w.options],
  );
  const ids = keys(d),
    active = ids.includes(target) ? target : d.opponent || d.own;
  const selected = (id: string) => teams.find((t) => t.id === id);
  const sample = (id: string) =>
    d.direct ? d.common : (d.cohorts[id] ?? fresh());
  const s = sample(active);
  const change = (v: Sample) =>
    set(
      d.direct
        ? { ...d, common: v }
        : { ...d, cohorts: { ...d.cohorts, [active]: v } },
    );
  const current = history[active] ?? [];
  const rows = d.direct
    ? current.filter((r) =>
        r.participants?.includes(active === d.own ? d.opponent : d.own),
      )
    : current;
  const close = () => {
    snapshot.current = undefined;
    show(undefined);
  };
  const cancel = () => {
    if (snapshot.current) {
      set(snapshot.current.draft);
      setViews(snapshot.current.views);
      point(snapshot.current.team);
      fail("");
    }
    close();
  };
  const open = (id: string, p: Panel) => {
    snapshot.current = id ? { draft: d, team: active, views } : undefined;
    point(id);
    show(id ? p : "opponent");
  };
  const selectionPath = path === "explorer" || path.startsWith("selection/");
  useLayoutEffect(() => {
    if (scope || w.query)
      set((old) => {
        if (
          attempt.current.id === scope?.id ||
          attempt.current.id === w.query?.search_id
        )
          return old;
        return restored(scope, w.query, x.roles);
      });
  }, [scope, w.query]);
  useLayoutEffect(() => {
    close();
    if (path === "selection/filters") open(active, "filters");
    if (path === "selection/matches" || path === "selection/maps")
      open(active, "matches");
  }, [path]);
  useLayoutEffect(() => {
    if (x.editor) {
      open(x.editor, "matches");
      x.edit(undefined);
    }
  }, [x.editor]);
  useLayoutEffect(() => {
    if (w.list || w.confirmed) return;
    if (ids.some(device)) {
      close();
      set(blank());
      setViews({});
      store({});
      roster([]);
      propose(undefined);
      fail("");
      point("");
      clearAssets();
    }
  }, [w.list, w.confirmed]);
  useEffect(() => () => clearAssets(), []);
  useEffect(() => {
    retainDirectory(teams);
    for (const series of w.list?.series ?? [])
      for (const game of series.maps)
        asset(
          thumbnail("GRID Starter · on device", {
            id: game.mapId,
            name: game.name,
            patch: game.patch,
          }),
        );
  }, [teams, w.list?.series]);
  const directory = w.list?.series;
  useEffect(() => {
    const ac = new AbortController();
    fail("");
    store({});
    roster([]);
    void Promise.all(
      ids.map(async (id) => {
        const results = device(id)
          ? w.list
            ? localRows(w.list, id)
            : []
          : await historyRows(id, ac.signal);
        results.forEach((r) =>
          r.maps.forEach((m) => asset(thumbnail(r.source, m))),
        );
        return [id, results] as const;
      }),
    )
      .then((result) => {
        if (!ac.signal.aborted) store(Object.fromEntries(result));
      })
      .catch(() => {
        if (!ac.signal.aborted)
          fail("History unavailable or changed. Reload the directory.");
      });
    return () => ac.abort();
  }, [d.own, d.opponent, directory, retry]);
  useEffect(() => {
    roster([]);
    if (panel !== "filters" || !active) return;
    const sid = s.series[0] ?? rows[0]?.id;
    if (!sid) return;
    if (device(active)) {
      const p = w.list?.series
        .filter((r) =>
          s.series.length ? s.series.includes(r.id) : r.id === sid,
        )
        .flatMap((r) =>
          r.maps.flatMap((m) =>
            m.participants
              .filter((p) => p.teamId === sourceId(active))
              .map((p) => p.name),
          ),
        );
      roster([...new Set(p)]);
      return;
    }
    const ac = new AbortController();
    void get<{ players: { name: string }[] }>("/scouting/matches", ac.signal, {
      team: active,
      series: sid,
    })
      .then((v) => roster([...new Set(v.players.map((p) => p.name))]))
      .catch(() => {});
    return () => ac.abort();
  }, [active, panel, history, s.series[0]]);
  const loaded = ids.every((id) => !!history[id]);
  const checked = explicitDraft(d, history);
  const viewKey = d.direct ? "direct" : active;
  const recentCommit = useRef<{ team: string; sample: Sample } | undefined>(
    undefined,
  );
  function advance() {
    if (!loaded || problem || (ids.some(device) && !w.authorized())) return;
    const other = nextHistory(d, active, history);
    if (!other) return;
    if (panel === "matches")
      snapshot.current = { draft: d, team: other, views };
    point(other);
  }
  // Consume exactly the shortcut commit. History loads, restoration and manual
  // navigation never schedule a later switch.
  useLayoutEffect(() => {
    const commit = recentCommit.current;
    recentCommit.current = undefined;
    if (commit?.team === active && commit.sample === s) advance();
  });
  function done() {
    if (panel === "matches") advance();
    close();
  }
  const access = {
    device: device(active),
    authorized: w.authorized(),
    localProject,
    indexed: w.result?.index.sid,
  };
  useEffect(() => {
    const ac = new AbortController();
    propose(undefined);
    if (loaded) fail("");
    if (!catalog || !checked || (!selectionPath && !panel)) return;
    const timer = setTimeout(async () => {
      try {
        const server = query(d, false),
          local = query(d, true),
          dates: string[] = [];
        let empty = false;
        if (server) {
          const response: Preview = await selectionRead(
            "preview",
            server,
            ac.signal,
          );
          server.revision = response.revision;
          if (
            server.teams.some(
              (team) =>
                !response.samples[team] ||
                !Object.keys(response.samples[team]).length,
            )
          )
            empty = true;
          for (const [team, modules] of Object.entries(response.samples)) {
            for (const [name, group] of Object.entries(modules)) {
              if (!group.selected.length) empty = true;
              const label = selected(team)?.name + " · " + name;
              dates.push(
                label + " · " + group.selected.map((r) => r.date).join(", "),
              );
              if (
                server.cohorts?.[team].seriesIds?.length &&
                (group.selected.length !== group.requested ||
                  group.selected.length !==
                    server.cohorts[team].seriesIds.length ||
                  group.selected.some(
                    (entry, i) =>
                      entry.id !== server.cohorts![team].seriesIds![i],
                  ))
              )
                empty = true;
            }
          }
        }
        if (local && w.list) {
          const roles = Object.values(local.cohorts!).some(
            (c) => c.filters.role,
          )
            ? (await agentCatalog()).roles
            : {};
          const result = resolve(
            w.list,
            local,
            catalog.presets,
            w.reports,
            undefined,
            roles,
          );
          for (const team of local.teams) {
            const c = local.cohorts![team];
            for (const name of c.modules!) {
              const members = result.samples.filter(
                (a) => a.team === sourceId(team) && a.module === name,
              );
              const unique = [...new Set(members.map((a) => a.sid))];
              const label = selected(team)?.name + " · " + name;
              dates.push(
                label +
                  " · " +
                  unique
                    .map((id) => history[team].find((r) => r.id === id)?.date)
                    .join(", "),
              );
              if (
                !unique.length ||
                (c.seriesIds && unique.length !== c.seriesIds.length)
              )
                empty = true;
            }
          }
        }
        if (!ac.signal.aborted) {
          propose({ server, local, dates, empty, draft: d });
          fail("");
        }
      } catch {
        if (!ac.signal.aborted)
          fail(
            "Check exact matches, available filters, dates and sample sizes (1–500). No series was substituted.",
          );
      }
    }, 180);
    return () => {
      ac.abort();
      clearTimeout(timer);
    };
  }, [d, history, catalog, w.reports, retry, selectionPath || !!panel]);
  const ready =
    checked &&
    proposal?.draft === d &&
    ((w.list && !w.loading && access.authorized) || !ids.some(device))
      ? proposal
      : undefined;
  function cancelSearch() {
    const read = activeRead.current;
    if (!read) return;
    activeRead.current = undefined;
    x.cancelRead(read.signal);
    if (busy && read.server) {
      // The server retains a cancellation tombstone for this search ID.
      attempt.current = { key: "", id: crypto.randomUUID() };
      void get("/scopes/" + busy + "/cancel", undefined, {}).catch(() =>
        fail("Cancellation unavailable."),
      );
    }
    wait("");
  }
  // A directory refresh or an equivalent restored draft does not supersede a run.
  const draftKey = JSON.stringify(d);
  const requestKey = JSON.stringify([draftKey, ready?.server?.revision]);
  const deviceAvailable = !ids.some(device) || !!w.list;
  useLayoutEffect(() => {
    wait("");
    setFailure(undefined);
    return () => {
      if (activeRead.current) x.cancelRead(activeRead.current.signal);
      activeRead.current = undefined;
      preparation.current.purge();
    };
  }, [draftKey, path, deviceAvailable]);
  async function start() {
    if (!ready || activeRead.current || busy || w.busy || ready.empty) return;
    const { server, local } = ready;
    const preferred = preferredGame(s, active);
    const localTarget = device(active) ? preferred : undefined;
    const serverTarget = !device(active) ? preferred : undefined;
    const key = JSON.stringify({
      ...d,
      focus: undefined,
      revision: catalog?.revision,
    });
    const previous = committed.current;
    if (
      previous?.key === key &&
      previous.focus !== d.focus &&
      (!server || previous.id === scope?.id) &&
      (!local || (previous.id === w.query?.search_id && w.authorized()))
    ) {
      x.setFocus(d.focus);
      previous.focus = d.focus;
      close();
      if (selectionPath)
        location.hash =
          x.activeMatch?.round || (!x.activeMatch && w.map)
            ? "analysis/replay"
            : "analysis/overview";
      return;
    }
    if (
      panel !== "review" &&
      (server?.mode === "Latest Complete" || local?.mode === "Latest Complete")
    ) {
      show("review");
      return;
    }
    if (!x.replaceDraft()) return;
    setFailure(undefined);
    const signal = x.beginRead(true);
    activeRead.current = { signal, server: !!server };
    if (attempt.current.key !== requestKey)
      attempt.current = { key: requestKey, id: crypto.randomUUID() };
    const id = attempt.current.id;
    let stage: PreparationStage = "resolve";
    describe(stage);
    let percent = 0;
    const run = preparation.current.begin(
      id,
      () => !signal.aborted,
      (n) => {
        percent = n;
        updateProgress(n);
      },
      (value) => {
        if (activeRead.current?.signal !== signal) return;
        stage = value;
        describe(value);
      },
    );
    signal.addEventListener(
      "abort",
      () => {
        if (!run.signal.aborted) run.cancel();
      },
      { once: true },
    );
    wait(id);
    fail("");
    try {
      const next = server
        ? await selectionRead(
            "resolve",
            { ...server, search_id: id },
            preparationSignal(signal),
          )
        : undefined;
      signal.throwIfAborted();
      if (
        server &&
        (!next ||
          next.id !== id ||
          JSON.stringify(next.request.teams) !== JSON.stringify(server.teams))
      )
        throw Error("Scope changed");
      const serverIds = next
        ? entries(next).map((entry) => "server/" + entry.id)
        : [];
      if (server && !serverIds.length) throw Error("No eligible membership");
      const request = local && { ...local, search_id: id };
      if (request) run.stage("device.scope");
      const frame = request
        ? await w.prepare(request, serverIds, run, localTarget)
        : undefined;
      if (!request) {
        run.resolve([...serverIds, "projection"]);
        serverIds.forEach(run.record);
      }
      const target = next
        ? await stageServer(
            next,
            run.signal,
            !frame || !!serverTarget,
            undefined,
            run.stage,
            serverTarget,
          )
        : undefined;
      if (!request) run.record("projection");
      else if (next) run.record("serverProjection");
      signal.throwIfAborted();
      run.stage("commit");
      if (request && !w.authorized()) throw Error("expired");
      const prepared = {
        server: next,
        local: request,
        roles: teamRoles(d.own, d.opponent),
        frame,
        target,
      };
      run.commit(prepared);
      committed.current = { key, id, focus: d.focus };
      // Publish membership before the browser can deliver the hash change.
      flushSync(() => x.setScope(next, request, prepared));
      preparation.current.purge();
      close();
      if (selectionPath)
        location.hash =
          target?.round || (!target && frame)
            ? "analysis/replay"
            : "analysis/overview";
    } catch (error) {
      if (activeRead.current?.signal === signal) {
        preparation.current.cancel();
        const issue = preparationFailure(
          signal.aborted ? Error("interrupted") : error,
          stage,
        );
        console.warn("EchoCore preparation failed", {
          request: id.slice(0, 8),
          stage,
          category: issue.category,
          status: issue.status,
          percent,
          mode: local ? (server ? "mixed" : "device") : "server",
        });
        setFailure(issue);
      }
    } finally {
      if (activeRead.current?.signal === signal) {
        x.cancelRead(signal);
        activeRead.current = undefined;
        wait("");
      }
    }
  }
  const tabs = ids.length === 2 && !d.direct && (
    <div className="ec-choices">
      {ids.map((k) => (
        <button key={k} aria-pressed={active === k} onClick={() => point(k)}>
          {selected(k)?.name}
        </button>
      ))}
    </div>
  );
  const alert = problem && (
    <p role="alert">
      {problem}{" "}
      <button
        onClick={() => {
          fail("");
          reload((v) => v + 1);
        }}
      >
        Refresh
      </button>
    </p>
  );
  const action = (
    <button
      className="primary"
      disabled={!!busy || !ready || ready.empty || !!w.busy}
      onClick={start}
    >
      {panel === "review" ? "Apply Latest Complete" : "Start Analysis"}
    </button>
  );
  const modal = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = modal.current;
    if (!busy || !el) return;
    el.showModal();
    return () => el.close();
  }, [busy]);
  const preparing = busy && (
    <dialog
      className="ec-preparing"
      ref={modal}
      aria-label="Preparing analysis"
      onCancel={(e) => {
        e.preventDefault();
        cancelSearch();
      }}
    >
      <div className="ec-meter">
        <progress aria-label="Preparing analysis" max={100} value={progress} />
        <output>{progress}%</output>
        <span role="status">
          {
            {
              resolve: "Checking selection…",
              "device.grant": "Checking access…",
              "device.scope": "Preparing match list…",
              "device.open": "Loading match data…",
              "device.cache": "Checking saved match…",
              "device.decode": "Indexing rounds…",
              "device.store": "Saving verified match…",
              "device.replay": "Preparing replay…",
              "server.overview": "Checking team results…",
              "server.quality": "Checking map coverage…",
              "server.replay": "Preparing replay…",
              commit: "Opening Analysis…",
            }[activity]
          }
        </span>
        <button
          aria-label="Cancel preparation"
          aria-keyshortcuts="Escape"
          onClick={cancelSearch}
        >
          Cancel
        </button>
      </div>
    </dialog>
  );
  if (!catalog)
    return (
      <p role="status">
        {x.failed ? "Directory unavailable." : "Loading teams…"}{" "}
        {x.failed && <button onClick={x.reload}>Retry</button>}
      </p>
    );
  const matches = (
    <Matches
      key={active + String(d.direct)}
      browsing={views[viewKey] ?? {}}
      edit={(patch) =>
        setViews((old) => ({
          ...old,
          [viewKey]: { ...old[viewKey], ...patch },
        }))
      }
      apply={(sample) => {
        recentCommit.current = { team: active, sample };
        change(sample);
      }}
      done={ids.length === 2 && !d.direct ? advance : undefined}
      s={s}
      d={d}
      rows={rows}
      busy={!loaded && !problem}
      access={access}
      inline={panel !== "matches"}
      blocked={
        device(d.own) !== device(d.opponent) ||
        selected(d.own)?.source !== selected(d.opponent)?.source
      }
      switchMode={() => set({ ...d, direct: !d.direct })}
      change={change}
    />
  );
  const title =
    panel === "filters"
      ? "Advanced Filters"
      : panel === "review"
        ? "Review Latest Complete"
        : panel === "matches"
          ? "Match history"
          : panel === "own"
            ? "Own Team"
            : "Opponent";
  return (
    <>
      {preparing}
      {failure && !busy && (
        <Dialog
          title="Analysis couldn’t start"
          close={() => setFailure(undefined)}
        >
          <p role="alert">{failure.message}</p>
          <button onClick={() => setFailure(undefined)}>
            Back to Selection
          </button>
          {failure.category === "stale" ? (
            <button
              className="primary"
              onClick={() => {
                setFailure(undefined);
                attempt.current = { key: "", id: crypto.randomUUID() };
                reload((v) => v + 1);
              }}
            >
              Refresh history
            </button>
          ) : (
            <button
              className="primary"
              disabled={!ready || ready.empty || !!w.busy}
              onClick={start}
            >
              Retry
            </button>
          )}
        </Dialog>
      )}
      <div hidden={!selectionPath} className="ec-selection">
        {x.failed && (
          <p role="alert">
            Server teams unavailable. <button onClick={x.reload}>Retry</button>
          </p>
        )}
        <div className="ec-duel">
          {(["own", "opponent"] as const).map((key) => {
            const t = selected(d[key]);
            return (
              <button
                key={key}
                data-glass="control"
                className={"ec-target " + key}
                aria-haspopup="dialog"
                onClick={() => show(key)}
              >
                {t ? <Mark item={logo(t)} name={t.name} /> : <Plus />}
                <span>
                  <small>
                    {key === "own"
                      ? "Own Team · Optional"
                      : "Opponent · Required"}
                  </small>
                  {t?.name ?? "Select team"}
                  {t && (
                    <small>
                      {[
                        t.region,
                        t.source,
                        t.count != null && t.count + " series",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  )}
                </span>
              </button>
            );
          })}
          <strong>VS</strong>
        </div>
        <section className="ec-history">
          <div className="ec-selection-line">
            <h2>Match history</h2>
            {!!ids.length && (
              <button id="maps" onClick={() => open(active, "matches")}>
                Edit matches and maps
              </button>
            )}
            <button id="filters" onClick={() => open(active, "filters")}>
              <SlidersHorizontal size={17} /> Advanced Filters
            </button>
          </div>
          {!ids.length ? (
            <button
              id="matches"
              className="ec-start"
              onClick={() => show("opponent")}
            >
              Choose an opponent to browse historical matches and maps
            </button>
          ) : (
            <>
              {panel !== "matches" && panel !== "filters" && (
                <>
                  {tabs}
                  {matches}
                  {!checked && loaded && (
                    <small role="status">
                      {!d.opponent
                        ? "Choose an opponent."
                        : "Select at least one available match for each team."}
                    </small>
                  )}
                </>
              )}
            </>
          )}
          {ready?.empty && (
            <p role="status">
              No matching sample. Adjust dates or filters, or select different
              matches.
            </p>
          )}
          {alert}
        </section>
        <div className="ec-selection-line ec-selection-action">
          <div>
            Analysis Focus
            {selectionPath && (
              <Focus
                value={d.focus}
                select={(focus) => {
                  set({ ...d, focus });
                  x.setFocus(focus);
                }}
              />
            )}
          </div>
          {panel !== "review" && action}
        </div>
        {scope &&
          Object.values(scope.teams).some((t) =>
            Object.values(t.modules).some((m) => m.canExpand),
          ) && (
            <button
              onClick={async () => {
                try {
                  x.setScope(
                    await get<Scope>(
                      "/scopes/" +
                        scope.id +
                        "/expand?search_id=" +
                        crypto.randomUUID(),
                      x.beginRead(),
                      {},
                    ),
                    w.query,
                  );
                } catch {
                  fail("Search expansion unavailable.");
                }
              }}
            >
              Expand Search
            </button>
          )}
      </div>
      {panel && !busy && !failure && (
        <Dialog
          title={title}
          close={cancel}
          closeLabel={panel === "matches" || panel === "filters" ? "" : "Close"}
        >
          {panel === "own" || panel === "opponent" ? (
            <Teams
              teams={teams}
              other={panel === "own" ? d.opponent : d.own}
              optional={panel === "own"}
              choose={(id) => {
                if (d[panel] !== id) {
                  set({
                    ...d,
                    [panel]: id,
                    direct: false,
                    common: fresh(),
                    cohorts: Object.fromEntries(
                      [panel === "own" ? d.opponent : d.own, id]
                        .filter(Boolean)
                        .map((k) => [k, k === id ? fresh() : d.cohorts[k]]),
                    ),
                  });
                  setViews((old) => ({
                    [panel === "own" ? d.opponent : d.own]:
                      old[panel === "own" ? d.opponent : d.own] ?? {},
                  }));
                  point(id);
                }
                close();
              }}
            />
          ) : panel === "review" ? (
            <>
              <p>Proposed dates · incomplete records can be excluded.</p>
              {ready?.dates.map((v, i) => (
                <p key={i}>{v}</p>
              ))}
              {action}
              {alert}
            </>
          ) : (
            <>
              {tabs}
              {panel === "matches" ? (
                matches
              ) : (
                <Filters
                  key={active}
                  d={d}
                  set={set}
                  s={s}
                  change={change}
                  rows={rows}
                  catalog={catalog}
                  people={players}
                  privateSource={device(active)}
                />
              )}
              {alert}
              <div className="ec-editor-actions">
                <button onClick={cancel}>Cancel</button>
                <button className="primary" onClick={done}>
                  Done
                </button>
                {!selectionPath && action}
              </div>
            </>
          )}
        </Dialog>
      )}
    </>
  );
}
