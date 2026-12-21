import { Samples } from "./Coverage";
import { useEffect, useLayoutEffect, useMemo, useState, useRef } from "react";
import { Plus, SlidersHorizontal, CalendarDays } from "lucide-react";
import {
  entries,
  type Selection,
  type Scope,
  type Team,
} from "../selection/state";
import { Device, DeviceSummary } from "../workspace/DeviceEvidence";
import { catalog as agentCatalog } from "../../heat-plane";
import { resolve, type Query } from "../../device-scope";
import { get } from "../../api";
import { Choice, Dialog } from "../design-system/controls";
import {
  Preparation,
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
  focuses,
  fresh,
  keys,
  localRows,
  present,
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
  preview: Record<string, Row[]>;
  warnings: string[];
  empty: boolean;
  draft: Draft;
};
export function SelectionWorkspace({
  selection: x,
  path,
}: {
  selection: Selection;
  path: string;
}) {
  const { device: w, catalog, scope } = x;
  const [d, set] = useState(blank);
  const [panel, show] = useState<Panel>();
  const [target, point] = useState("");
  const [history, store] = useState<Record<string, Row[]>>({});
  const [problem, fail] = useState("");
  const [retry, reload] = useState(0);
  const [proposal, propose] = useState<Proposal>();
  const [busy, wait] = useState("");
  const [progress, updateProgress] = useState(0);
  const preparation = useRef(new Preparation<Ready>());
  const [players, roster] = useState<string[]>([]);
  const attempt = useRef({ draft: d, id: crypto.randomUUID() });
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
  const close = () => show(undefined);
  const open = (id: string, p: Panel) => {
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
    if (w.list) return;
    if (ids.some(device)) {
      close();
      set(blank());
      store({});
      roster([]);
      propose(undefined);
      fail("");
      point("");
      clearAssets();
    }
  }, [w.list]);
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
  useEffect(() => {
    const ac = new AbortController();
    propose(undefined);
    if (!catalog || !d.opponent || !loaded || (!selectionPath && !panel))
      return;
    const timer = setTimeout(async () => {
      try {
        const server = query(d, false),
          local = query(d, true),
          preview: Record<string, Row[]> = {},
          dates: string[] = [],
          warnings: string[] = [];
        let empty = false;
        if (server) {
          const response: Preview = await selectionRead(
            "preview",
            server,
            ac.signal,
          );
          server.revision = response.revision;
          for (const [team, modules] of Object.entries(response.samples)) {
            for (const [name, group] of Object.entries(modules)) {
              if (!group.selected.length) empty = true;
              preview[team] ??= group.selected.flatMap((entry) => {
                const row = history[team].find((r) => r.id === entry.id);
                return row
                  ? [
                      {
                        ...row,
                        maps: row.maps.filter((m) => entry.maps.includes(m.id)),
                      },
                    ]
                  : [];
              });
              if (group.unresolved && !group.selected.length)
                warnings.push(
                  "Coverage unresolved. Try Latest Actual or change requirements.",
                );
              const label = selected(team)?.name + " · " + name;
              dates.push(
                label + " · " + group.selected.map((r) => r.date).join(", "),
              );
              if (group.selected.length < group.requested)
                warnings.push(label + " · Fewer matches than requested.");
              if (group.selected.some((r) => Object.keys(r.missing).length))
                warnings.push(
                  label +
                    " · " +
                    (group.unresolved
                      ? "Coverage unresolved."
                      : "Incomplete coverage."),
                );
              if (
                server.cohorts?.[team].seriesIds?.length &&
                group.selected.length !== group.requested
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
              preview[team] ??= unique.flatMap((id) => {
                const row = history[team].find((r) => r.id === id);
                return row
                  ? [
                      {
                        ...row,
                        maps: row.maps.filter((m) =>
                          members.some((a) => a.sid === id && a.mapId === m.id),
                        ),
                      },
                    ]
                  : [];
              });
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
              if (unique.length < (c.recent ?? c.seriesIds!.length))
                warnings.push(label + " · Fewer matches than requested.");
              if (members.some((a) => a.pending || !w.reports.has(a.sid)))
                warnings.push(
                  label +
                    " · Event coverage unresolved until processed on this device.",
                );
            }
          }
        }
        if (!ac.signal.aborted) {
          propose({ server, local, preview, dates, warnings, empty, draft: d });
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
  const ready = proposal?.draft === d ? proposal : undefined;
  function cancelSearch() {
    x.cancelRead();
    if (busy && ready?.server) {
      // The server retains a cancellation tombstone for this search ID.
      attempt.current = { draft: d, id: crypto.randomUUID() };
      wait("");
      void get("/scopes/" + busy + "/cancel", undefined, {}).catch(() =>
        fail("Cancellation unavailable."),
      );
    }
  }
  useLayoutEffect(() => {
    x.cancelRead();
    preparation.current.purge();
    wait("");
    return () => preparation.current.purge();
  }, [d, path]);
  async function start() {
    if (!ready || busy || ready.empty) return;
    const { server, local } = ready;
    const key = JSON.stringify({
      ...d,
      focus: undefined,
      revision: server?.revision,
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
          x.activeMatch?.round || w.map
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
    const signal = x.beginRead();
    if (attempt.current.draft !== d)
      attempt.current = { draft: d, id: crypto.randomUUID() };
    const id = attempt.current.id;
    const run = preparation.current.begin(
      id,
      () => !signal.aborted,
      updateProgress,
    );
    signal.addEventListener(
      "abort",
      () => {
        if (!run.signal.aborted) preparation.current.cancel();
      },
      { once: true },
    );
    wait(id);
    fail("");
    try {
      const next = server
        ? await selectionRead("resolve", { ...server, search_id: id }, signal)
        : undefined;
      signal.throwIfAborted();
      const serverIds = next
        ? entries(next).map((entry) => "server/" + entry.id)
        : [];
      if (server && (!next || !serverIds.length || next.id !== id))
        throw Error();
      const request = local && { ...local, search_id: id };
      const frame = request
        ? await w.prepare(request, serverIds, run)
        : undefined;
      if (!request) {
        run.resolve([...serverIds, "projection"]);
        serverIds.forEach(run.record);
      }
      const target = next
        ? await stageServer(next, run.signal, !frame)
        : undefined;
      if (!request) run.record("projection");
      else if (next) run.record("serverProjection");
      signal.throwIfAborted();
      if (request && !w.authorized()) throw Error();
      const prepared = {
        server: next,
        local: request,
        roles: teamRoles(d.own, d.opponent),
        frame,
        target,
      };
      run.commit(prepared);
      committed.current = { key, id, focus: d.focus };
      x.setScope(next, request, prepared);
      preparation.current.purge();
      close();
      if (selectionPath)
        location.hash =
          frame || target ? "analysis/replay" : "analysis/overview";
    } catch {
      if (!signal.aborted)
        fail(
          "The selection changed or is unavailable. Refresh before trying again.",
        );
    } finally {
      if (attempt.current.id === id) wait("");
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
      {busy ? (
        <>
          <progress
            aria-label="Preparing analysis"
            max={100}
            value={progress}
          />{" "}
          {progress}%
        </>
      ) : panel === "review" ? (
        "Apply Latest Complete"
      ) : (
        "Start Analysis"
      )}
    </button>
  );
  if (!catalog)
    return (
      <p role="status">
        {x.failed ? "Directory unavailable." : "Loading teams…"}{" "}
        {x.failed && <button onClick={x.reload}>Retry</button>}
      </p>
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
                  {t?.region && <small>{t.region}</small>}
                </span>
              </button>
            );
          })}
          <strong>VS</strong>
        </div>
        <section className="ec-history">
          <div className="ec-selection-line">
            <h2>Match history</h2>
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
              <CalendarDays /> Choose an opponent to browse historical matches
              and maps
            </button>
          ) : (
            <>
              {tabs}
              <div className="ec-selection-line">
                <button id="matches" onClick={() => open(active, "matches")}>
                  <CalendarDays size={18} />
                  {s.series.length
                    ? s.series.length + " selected"
                    : "Recent " + s.recent}{" "}
                  · {s.from || "First record"} – {s.through || "Latest"}
                </button>
                <button id="maps" onClick={() => open(active, "matches")}>
                  Choose matches and maps
                </button>
              </div>
              {!loaded && !problem && <p role="status">Loading history…</p>}
              {(ready?.preview[active] ?? present(rows, s))
                .slice(0, 3)
                .map((r) => (
                  <button
                    className="ec-series"
                    key={r.id}
                    onClick={() => open(active, "matches")}
                  >
                    <small>
                      {r.date}
                      <br />
                      {r.event || r.source}
                    </small>
                    <span>{r.names.join(" vs ")}</span>
                    <span>
                      {r.maps
                        .filter(
                          (m) =>
                            !s.instances[r.id] ||
                            s.instances[r.id].includes(m.id),
                        )
                        .map((g) => (
                          <Mark
                            key={g.id}
                            item={thumbnail(r.source, g)}
                            name={g.name}
                          />
                        ))}
                    </span>
                  </button>
                ))}
            </>
          )}
          {ready?.empty && (
            <p role="status">
              No matching sample. Adjust dates or filters, or select different
              matches.
            </p>
          )}
          {ready && ready.warnings.length > 0 && (
            <details className="ec-warning">
              <summary>{ready.warnings[0]}</summary>
              {ready.warnings.slice(1).map((v, i) => (
                <p key={i}>{v}</p>
              ))}
            </details>
          )}
          {alert}
        </section>
        <div className="ec-selection-line ec-selection-action">
          <div>
            Analysis Focus
            <Choice<Draft["focus"]>
              label="Analysis Focus"
              id="focus"
              value={d.focus}
              options={focuses}
              select={(focus) => {
                set({ ...d, focus });
                x.setFocus(focus);
              }}
            />
          </div>
          {panel !== "review" && action}
        </div>
        {!!busy && <button onClick={cancelSearch}>Cancel search</button>}
        {!scope &&
          !w.query &&
          !ids.length &&
          ["vct:LOUD", "vct:Team Vitality"].every((key) => selected(key)) && (
            <button
              onClick={() => {
                const own = "vct:LOUD",
                  opponent = "vct:Team Vitality";
                set({
                  ...d,
                  own,
                  opponent,
                  direct: false,
                  cohorts: {
                    [own]: { ...fresh(), recent: 5 },
                    [opponent]: { ...fresh(), recent: 5 },
                  },
                });
                point(own);
              }}
            >
              Use sample · LOUD and Team Vitality · Latest five
            </button>
          )}
        {selectionPath && w.list && (
          <>
            <DeviceSummary d={w} />
            {!!w.ids.length && <Device d={w} route="explorer" />}
          </>
        )}
        {scope && (
          <details>
            <summary>Frozen samples</summary>
            <a href="#analysis/overview">View Overview</a>
            {Object.values(scope.teams).some((t) =>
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
            <Samples selection={x} />
          </details>
        )}
      </div>
      {panel && (
        <Dialog
          title={title}
          close={() => {
            if (busy && panel === "review") cancelSearch();
            close();
          }}
          closeLabel={
            panel === "matches" || panel === "filters" ? "Done" : "Close"
          }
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
                  point(id);
                }
                close();
              }}
            />
          ) : panel === "review" ? (
            <>
              <p>
                Proposed dates · incomplete records can be excluded. Unresolved
                observations remain pending.
              </p>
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
                <Matches
                  key={active + String(d.direct)}
                  s={s}
                  d={d}
                  rows={rows}
                  busy={!loaded}
                  blocked={device(d.own) !== device(d.opponent)}
                  switchMode={() => set({ ...d, direct: !d.direct })}
                  change={change}
                />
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
              {!selectionPath && action}
            </>
          )}
        </Dialog>
      )}
    </>
  );
}
