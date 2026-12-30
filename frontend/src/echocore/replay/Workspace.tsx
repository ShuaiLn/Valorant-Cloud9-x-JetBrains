import { atTime } from "../spatial/Interval";
import { Match } from "./Marks";
import { Editor } from "../simulation/Editor";
import { useContext } from "react";
import { Context, FindingList } from "../findings/List";
import { Picker } from "../design-system/Picker";
import { resolveFragment } from "../navigation/routes";
import { Movement } from "../spatial/Movement";
import { Field } from "../spatial/Field";
import { spatialState, type State } from "../spatial/analysis";
import { useState, useMemo, useLayoutEffect, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  SkipBack,
  SkipForward,
  StepBack,
  StepForward,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";
import { get } from "../../api";
import { usePlane } from "../spatial/Atlas";
import { deviceMap } from "../../heat-plane";
import { roundFrame } from "../../spatial";
import { ReplayBoard, initialCamera } from "../replay/Board";
import { ReplaySwing } from "./Swing";
import { useReplayMemory, type Position } from "../state/replay";
import { Switch, Dialog } from "../design-system/controls";
import { type Props, type Focused } from "./model";
import { useClock } from "./clock";
import { type Tick } from "./index";
import { Rail, describe } from "./Rail";
import { Lanes, contributions } from "./Lanes";
import { Facts, Trade, useCase } from "./Inspection";
import { usePin } from "./pin";
import { VideoRoom } from "./Footage";
import { mapped } from "./publisher";
import "../spatial/spatial.css";
import "./workspace.css";

const modes = ["Replay", "Spatial", "Heatmap"] as const;
export function Workspace(props: Props) {
  const {
    game,
    scopeId,
    filters,
    mapId,
    round,
    rounds,
    choose,
    participant,
    initial,
    read = get,
    visit,
  } = props;
  const memory = useReplayMemory();
  const key = JSON.stringify([scopeId, filters, mapId, round, game?.revision]);
  const [saved] = useState(() =>
    memory?.position?.key === key ? memory.position : undefined,
  );
  const c = useClock(props, read, saved);
  const {
    row,
    page,
    axis,
    history,
    index,
    last,
    delta,
    playing,
    play,
    speed,
    rate,
    seek,
    query,
    root,
  } = c;
  const findings = useContext(Context);
  const findingPoint = findings?.highlight;
  const participants =
    initial &&
    findingPoint &&
    findingPoint.moment.sid === initial.sid &&
    findingPoint.moment.mapId === initial.mapId &&
    findingPoint.moment.round === initial.round &&
    findingPoint.moment.eventId === initial.eventId
      ? findingPoint.players
      : undefined;
  const [player, focus] = useState(
    saved?.player ?? participants?.[0] ?? participant ?? "",
  );
  const [camera, update] = useState(
    saved?.camera ?? { ...initialCamera, names: false },
  );
  const [mode, selectMode] = useState<(typeof modes)[number]>(
    saved?.mode ??
      (resolveFragment(location.hash) === "tactical/heatmaps"
        ? "Heatmap"
        : resolveFragment(location.hash) === "tactical"
          ? "Spatial"
          : "Replay"),
  );
  useLayoutEffect(() => {
    const followIntent = () => {
      const next = resolveFragment(location.hash);
      if (
        next === "tactical" ||
        next === "tactical/heatmaps" ||
        next.startsWith("match/")
      ) {
        selectMode(
          next === "tactical"
            ? "Spatial"
            : next === "tactical/heatmaps"
              ? "Heatmap"
              : "Replay",
        );
        setFilter(
          ["match/kill-moments", "match/death-analysis"].includes(next)
            ? "Elimination"
            : "",
        );
      }
    };
    window.addEventListener("hashchange", followIntent);
    return () => window.removeEventListener("hashchange", followIntent);
  }, []);
  const [analysis, configure] = useState(
    saved?.spatial ?? {
      ...spatialState,
      filter: {
        ...spatialState.filter,
        pid: participants?.[0] ?? participant ?? "",
      },
    },
  );
  const set = (patch: Partial<State>) =>
    configure((old) => ({ ...old, ...patch }));
  const movement = analysis.formation ? "formation" : "routes";
  const viewKey = mode === "Spatial" ? movement : mode;
  const previousView = useRef(viewKey);
  useLayoutEffect(() => {
    if (previousView.current !== viewKey) {
      previousView.current = viewKey;
      set({ inspect: undefined });
      focus("");
      inspect(undefined);
    }
  }, [viewKey]);
  const [filter, setFilter] = useState(
    saved?.filter ??
      (resolveFragment(location.hash) === "match/kill-moments" ||
      resolveFragment(location.hash) === "match/death-analysis"
        ? "Elimination"
        : ""),
  );
  const [anchor, pick] = useState<Focused | undefined>(saved?.anchor);
  const [drawer, show] = useState(saved?.drawer ?? false);
  const [pending, queue] = useState<Focused>();
  const [selection, highlight] = useState<number | undefined>(
    saved?.selected ?? initial?.index,
  );
  const origin = useRef<HTMLElement | null>(null);
  const [preview, inspect] = useState<Tick>();
  const [patterns, remember] = useState(saved?.patterns);
  const source =
    scopeId === "device" ? "GRID Starter · on device" : "GRID Starter";
  const target = scopeId === "device" && game ? deviceMap(game) : game;
  const spatial =
    page &&
    target &&
    (page.sourceVersions?.[0] !== source ||
      page.sourceVersions[1] !== target.revision)
      ? { ...target, revision: "" }
      : target;
  const reference = usePlane(spatial, saved?.overlayKey);
  const frame = useMemo(() => {
    if (page?.frame) return page.frame;
    const local = page && roundFrame(page.events);
    return local && page?.events.length !== page?.total
      ? { ...local, insets: [] }
      : (local ?? undefined);
  }, [page]);
  const q = query + "&matchId=" + encodeURIComponent(filters.matchId);
  const kill = preview?.role === "Elimination" ? preview : undefined;
  const evidence = useCase(page ? anchor : undefined, q, read, axis?.ticks);
  const previewEvidence = useCase(
    page && kill !== anchor && kill?.eventId !== anchor?.eventId
      ? kill
      : undefined,
    q,
    read,
    axis?.ticks,
  );
  useLayoutEffect(() => {
    if (!pending) return;
    if (c.failure || c.wanted !== pending.index) {
      queue(undefined);
      return;
    }
    if (row?.eventId !== pending.eventId) return;
    if (
      row.role === "Elimination" &&
      pending.index !== evidence.data?.converted?.index
    ) {
      pick(pending);
      show(true);
      remember(undefined);
    }
    if (
      row.role !== "Elimination" &&
      pending.index !== evidence.data?.converted?.index
    ) {
      pick(undefined);
      show(false);
      remember(undefined);
    }
    focus("");
    highlight(pending.index);
    queue(undefined);
  }, [pending, row, c.wanted, c.failure]);
  useLayoutEffect(() => {
    if (!c.failure) return;
    if (memory) memory.position = undefined;
    focus("");
    show(false);
    pick(undefined);
    inspect(undefined);
    highlight(undefined);
    remember(undefined);
    watch(false);
  }, [c.failure, memory]);
  const [video, watch] = useState(false);
  useLayoutEffect(() => {
    if (video || preview || mode !== "Replay") play(false);
  }, [video, preview, mode, play]);
  const pin = useRef<HTMLDivElement>(null);
  const [draft, edit] = useState<{
    key: string;
    id: string;
    revision: number;
    top: number;
    point?: [number, number];
  }>();
  const originalPlayer = useRef("");
  const button = useRef<HTMLButtonElement>(null);
  const binding = JSON.stringify([
    key,
    page?.mask,
    page?.sourceVersions,
    findings?.current?.revision,
    row?.eventId,
    row?.time,
    row?.tickNs,
    row?.ordinal,
    index,
    player,
    camera,
    anchor,
    drawer,
  ]);
  const active =
    draft?.key === binding && (!findings || findings.authorized())
      ? draft
      : undefined;
  useLayoutEffect(() => {
    if (!active || !findings) return;
    const timer = setInterval(() => {
      if (!findings.authorized()) edit(undefined);
    }, 1000);
    return () => clearInterval(timer);
  }, [!!active, findings?.authorized]);
  function exit() {
    const top = active?.top;
    edit(undefined);
    requestAnimationFrame(() => {
      button.current?.focus({ preventScroll: true });
      if (top != null) window.scrollTo(0, top);
    });
  }
  useLayoutEffect(() => {
    if (!active || !pin.current) {
      if (draft) edit(undefined);
      return;
    }
    const locked: HTMLElement[] = [];
    const align = () =>
      pin.current?.style.setProperty(
        "--edit-top",
        (document.querySelector(".ec-score")?.getBoundingClientRect().bottom ??
          0) +
          6 +
          "px",
      );
    align();
    window.addEventListener("resize", align);
    for (
      let node: HTMLElement | null = pin.current;
      node && node !== document.body;
      node = node.parentElement
    ) {
      for (const sibling of Array.from(node.parentElement?.children ?? [])) {
        if (
          sibling !== node &&
          sibling instanceof HTMLElement &&
          !sibling.inert
        ) {
          // Keep Settings reachable without allowing notification navigation out of the edit.
          const targets = sibling.classList.contains("ec-tools")
            ? sibling.querySelectorAll<HTMLElement>(
                "button:not([data-edit-settings])",
              )
            : [sibling];
          for (const target of targets) {
            if (target.inert) continue;
            locked.push(target);
            target.inert = true;
          }
        }
      }
    }
    const url = location.href,
      state = window.history.state;
    function block(e: Event) {
      e.stopImmediatePropagation();
      window.history.replaceState(state, "", url);
    }
    window.addEventListener("hashchange", block, true);
    window.addEventListener("popstate", block, true);
    pin.current
      .querySelector<HTMLElement>(".ec-experiment summary")
      ?.focus({ preventScroll: true });
    pin.current.scrollIntoView({ block: "start" });
    return () => {
      window.removeEventListener("resize", align);
      locked.forEach((n) => (n.inert = false));
      window.removeEventListener("hashchange", block, true);
      window.removeEventListener("popstate", block, true);
    };
  }, [!!active]);
  usePin(
    pin,
    !!axis,
    !!active || !!player || drawer || mode !== "Replay" || !!video,
  );
  useLayoutEffect(() => {
    if (
      !saved &&
      initial?.eventId &&
      row?.eventId === initial.eventId &&
      page?.kills?.some(
        (k) => k.eventId === initial.eventId && k.index === initial.index,
      )
    ) {
      pick({ index: initial.index!, eventId: initial.eventId });
      show(true);
    }
  }, [!!page]);
  useLayoutEffect(() => {
    if (memory && row && page)
      memory.position = {
        key,
        mask: page.mask,
        index,
        camera,
        spatial: analysis,
        overlayKey: reference.layer.selection,
        eventId: row.eventId,
        tickNs: row.tickNs,
        speed,
        player,
        anchor,
        patterns,
        drawer,
        mode,
        filter,
        selected: selection,
      };
  }, [
    key,
    memory,
    row,
    index,
    camera,
    speed,
    analysis,
    reference.layer.selection,
    player,
    anchor,
    patterns,
    drawer,
    mode,
    filter,
    selection,
  ]);
  useLayoutEffect(() => {
    if (player && pin.current) {
      const lane = pin.current.querySelector<HTMLElement>(".ec-lanes");
      if (lane) lane.scrollTop = 0;
    }
  }, [player]);
  const pos = rounds.indexOf(round);
  if (c.failure)
    return (
      <p role="alert">
        Replay read interrupted.{" "}
        <button onClick={c.reload}>Retry window</button>
      </p>
    );
  if (page && !page.total)
    return (
      <section aria-label="Historical replay">
        <h3>Round {round}</h3>
        <p>{page.reason}</p>
        <button disabled={pos <= 0} onClick={() => choose(rounds[pos - 1])}>
          Previous round
        </button>
        <button
          disabled={pos >= rounds.length - 1}
          onClick={() => choose(rounds[pos + 1])}
        >
          Next round
        </button>
      </section>
    );
  if (!page || !axis || !row)
    return <p role="status">Loading replay window…</p>;
  const { ticks } = axis;
  const people = page.participants;
  const startEdit = (id: string) => {
    if (active)
      edit({ ...active, id, point: undefined, revision: active.revision + 1 });
  };
  const pos0 = active ? row.lanes[active.id]?.position?.[0] : null;
  const icons = reference.data?.portraits;
  const select = (id: string) => {
    seek(index);
    if (id) origin.current = document.activeElement as HTMLElement;
    else origin.current?.focus({ preventScroll: true });
    focus(id);
  };
  const open = (t: Tick) => {
    inspect(t);
  };
  const accept = (t: Tick) => {
    inspect(undefined);
    selectMode("Replay");
    seek(t.index);
    queue({ eventId: t.eventId, index: t.index });
  };
  const toggle = () =>
    index === last ? seek(0) : delta?.stop ? seek(index + 1) : play(!playing);
  const actions = [
    ["First event", SkipBack, 0],
    ["Previous event", StepBack, c.wanted - 1],
    ["Next event", StepForward, c.wanted + 1],
    ["Last event", SkipForward, last],
  ] as const;
  const previous = page.kills?.filter((k) => k.index < index).at(-1);
  const next = page.kills?.find((k) => k.index > index);
  const linked = evidence.data?.converted;
  const jump = (n: number) => {
    highlight(n);
    selectMode("Replay");
    seek(n);
  };
  return (
    <section
      className="ec-replay"
      data-editing={!!active}
      aria-label="Historical replay"
      data-index={index}
      tabIndex={0}
      aria-keyshortcuts={
        mode === "Replay" && !active
          ? "Space ArrowRight ArrowLeft Home End"
          : undefined
      }
      onKeyDown={(e) => {
        if (active) return;
        if (
          e.key === "Escape" &&
          player &&
          !preview &&
          !document.querySelector("dialog[open]")
        )
          select("");
        if (
          video ||
          mode !== "Replay" ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          (e.target as Element).closest(
            "select,input,textarea,button,a,summary,dialog,[role=button],svg",
          )
        )
          return;
        if (e.key === " ") {
          if (!e.repeat) toggle();
        } else if (e.key === "ArrowRight") seek(c.wanted + 1);
        else if (e.key === "ArrowLeft") seek(c.wanted - 1);
        else if (e.key === "Home") seek(0);
        else if (e.key === "End") seek(last);
        else return;
        e.preventDefault();
      }}
    >
      <div className="ec-pin" ref={pin}>
        <div className="ec-pinned">
          {initial && initial.index == null && !active && selection == null && (
            <p role="status">
              Round only · no event time available from this link.
            </p>
          )}
          {active ? (
            <header className="ec-line ec-historical">
              <strong>
                Historical Reference · {game?.name} · Round {round} ·{" "}
                {atTime(ticks, index)}
              </strong>
              <details>
                <summary title="Edits are hypothetical. Outcomes may differ.">
                  Experimental
                </summary>
                <p>Edits are hypothetical. Outcomes may differ.</p>
              </details>
            </header>
          ) : (
            <header className="ec-line">
              <div className="ec-round" data-glass="control">
                <button
                  title="Previous round"
                  aria-label="Previous round"
                  disabled={pos <= 0}
                  onClick={() => choose(rounds[pos - 1])}
                >
                  <ChevronLeft />
                </button>
                <Picker
                  aria-label="Replay round"
                  value={round}
                  choose={(picked, position) => choose(+picked)}
                >
                  {rounds.map((n) => (
                    <option key={n} value={n}>
                      Round {n}
                    </option>
                  ))}
                </Picker>
                <button
                  title="Next round"
                  aria-label="Next round"
                  disabled={pos === rounds.length - 1}
                  onClick={() => choose(rounds[pos + 1])}
                >
                  <ChevronRight />
                </button>
              </div>
              {mode === "Replay" &&
                !playing &&
                !c.busy &&
                (!findings || findings.authorized()) &&
                !row.paused &&
                row.order !== "Conflicting" &&
                row.eventId &&
                people.length > 0 &&
                index < last &&
                row.type !== "team-won-round" && (
                  <button
                    ref={button}
                    data-glass="control"
                    onClick={() => {
                      originalPlayer.current =
                        people.find((p) => p.id === player)?.id ??
                        people.find((p) => p.id === row.action.actor)?.id ??
                        people[0].id;
                      edit({
                        key: binding,
                        id:
                          people.find((p) => p.id === player)?.id ??
                          people.find((p) => p.id === row.action.actor)?.id ??
                          people[0].id,
                        top: scrollY,
                        revision: 0,
                      });
                    }}
                  >
                    What-If
                  </button>
                )}
              <Switch
                items={modes}
                selected={mode}
                label="Tactical mode"
                name={(m) => m}
                choose={(m) => {
                  seek(index);
                  selectMode(m);
                }}
              />
            </header>
          )}
          {mode === "Heatmap" ? (
            <Field
              {...{ page, ticks, set, reference, read, rounds }}
              state={analysis}
              map={spatial}
              path={root + "/replay/windows?" + query}
              jump={(r) => {
                if (visit)
                  visit({
                    ...r,
                    eventId:
                      r.round === round ? ticks[r.index!]?.eventId : r.eventId,
                  });
                else if (r.round === round) jump(r.index!);
                else choose(r.round);
              }}
            />
          ) : mode === "Spatial" ? (
            <Movement
              activeTeam={props.activeTeam ?? filters.team}
              {...{
                page,
                ticks,
                set,
                reference,
                jump: (i: number) =>
                  visit
                    ? visit({
                        sid: page.matchId,
                        mapId,
                        round,
                        index: i,
                        eventId: ticks[i].eventId,
                      })
                    : jump(i),
              }}
              state={analysis}
              map={spatial}
            />
          ) : (
            <div className="ec-columns">
              <div
                className="ec-plane"
                data-index={index}
                onClick={(e) => {
                  if (
                    !active &&
                    !(e.target as Element).closest(
                      "button,select,details,.player-badge",
                    )
                  )
                    select("");
                }}
              >
                <Match.Provider
                  value={{
                    sid: page.matchId,
                    map: mapId,
                    device: scopeId === "device",
                  }}
                >
                  <ReplayBoard
                    branches={
                      !active && mode === "Replay"
                        ? contributions(player, evidence).map((x) => x.title)
                        : []
                    }
                    map={spatial}
                    {...{
                      row,
                      reference,
                      history,
                      frame,
                      camera,
                      update: active ? () => {} : update,
                      select: active ? startEdit : select,
                    }}
                    participants={people}
                    bounds={
                      page.bounds ??
                      (page.total === page.events.length ? frame?.full : null)
                    }
                    linked={
                      initial?.eventId === row.eventId
                        ? participants
                        : undefined
                    }
                    selected={active?.id ?? player}
                    scenario={
                      active
                        ? {
                            point: active.point,
                            move: (point) => edit({ ...active, point }),
                          }
                        : undefined
                    }
                  />
                </Match.Provider>
              </div>
              {active ? (
                <Editor
                  key={active.revision}
                  {...{ row, people, read, exit, ticks, index, binding }}
                  player={active.id}
                  select={startEdit}
                  position={active.point}
                  reset={() =>
                    edit({
                      ...active,
                      id: originalPlayer.current,
                      revision: active.revision + 1,
                      point: undefined,
                    })
                  }
                  allowed={() => !findings || findings.authorized()}
                  patch={game?.quality?.patchVerified ? (game.patch ?? "") : ""}
                  offset={
                    active.point && Array.isArray(pos0)
                      ? Math.hypot(
                          active.point[0] - pos0[0],
                          active.point[1] - pos0[1],
                        )
                      : undefined
                  }
                  path={
                    root +
                    "/observations?" +
                    query +
                    "&eventId=" +
                    encodeURIComponent(row.eventId) +
                    "&playerId=" +
                    encodeURIComponent(active.id)
                  }
                />
              ) : (
                <Lanes
                  {...{
                    people,
                    row,
                    icons,
                    player,
                    select,
                    ticks,
                    index,
                    read,
                    evidence,
                    jump,
                  }}
                  path={
                    root +
                    "/observations?" +
                    query +
                    "&eventId=" +
                    encodeURIComponent(row.eventId) +
                    "&playerId=" +
                    encodeURIComponent(player)
                  }
                />
              )}
            </div>
          )}
          {!active && mode === "Replay" && (
            <section
              className="ec-timeline"
              data-index={index}
              aria-label="Timeline & Highlights"
            >
              <header className="ec-line">
                {mode === "Replay" && (
                  <button
                    className="ec-youtube"
                    onClick={() => {
                      play(false);
                      watch(true);
                    }}
                  >
                    YouTube
                  </button>
                )}
                <h3>Timeline &amp; Highlights</h3>
                <div className="ec-controls" data-glass="control">
                  <button
                    className="ec-play"
                    aria-label={
                      playing ? "Pause" : index === last ? "Restart" : "Play"
                    }
                    disabled={c.busy}
                    onClick={toggle}
                  >
                    {playing ? (
                      <Pause />
                    ) : index === last ? (
                      <RotateCcw />
                    ) : (
                      <Play />
                    )}
                  </button>
                  {actions.map(([title, Icon, n]) => (
                    <button
                      key={title}
                      title={title}
                      aria-label={title}
                      disabled={n < 0 || n > last || c.wanted === n}
                      onClick={() => seek(n)}
                    >
                      <Icon />
                    </button>
                  ))}
                  <Picker
                    aria-label="Playback speed"
                    value={speed}
                    choose={(picked, position) => rate(+picked)}
                  >
                    {[0.25, 0.5, 1, 2, 4, 8].map((n) => (
                      <option key={n} value={n}>
                        {n}×
                      </option>
                    ))}
                  </Picker>
                </div>

                {mode === "Replay" && (
                  <output className="ec-recorded" aria-label="Recorded event">
                    {c.busy ? (
                      "Loading observation…"
                    ) : (
                      <>
                        {atTime(ticks, index)} ·{" "}
                        {describe(ticks[index], people)}
                      </>
                    )}
                  </output>
                )}
              </header>
              <Rail
                wanted={c.wanted}
                seek={seek}
                pause={() => play(false)}
                select={accept}
                {...{
                  axis,
                  index,
                  people,
                  icons,
                  filter,
                  setFilter,
                  mode,
                }}
                inspect={open}
                selected={selection ?? anchor?.index}
                linked={linked?.index}
              />
              {mode === "Replay" && (
                <>
                  {anchor && drawer && (
                    <Trade
                      {...{ evidence, people, icons, read, index, jump }}
                      query={q}
                      resume={patterns}
                      close={() => {
                        show(false);
                      }}
                      visit={
                        visit &&
                        ((link, p) => {
                          remember(p);
                          if (memory?.position)
                            memory.position = {
                              ...memory.position,
                              patterns: p,
                            };
                          visit(link);
                        })
                      }
                    />
                  )}
                  {!!page.kills?.length && (
                    <div className="ec-kills">
                      <button
                        disabled={!previous}
                        onClick={() =>
                          previous && accept(ticks[previous.index])
                        }
                      >
                        Previous elimination
                      </button>
                      <Picker
                        aria-label="Kill moment"
                        value={anchor?.eventId ?? ""}
                        choose={(picked, position) => {
                          const k = page.kills?.find(
                            (v) => v.eventId === picked,
                          );
                          if (k) accept(ticks[k.index]);
                          else {
                            pick(undefined);
                            highlight(undefined);
                            show(false);
                          }
                        }}
                      >
                        <option value="">Choose an elimination</option>
                        {page.kills.map((k) => (
                          <option key={k.eventId} value={k.eventId}>
                            {describe(ticks[k.index], people)}
                          </option>
                        ))}
                      </Picker>
                      <button
                        disabled={!next}
                        onClick={() => next && accept(ticks[next.index])}
                      >
                        Next elimination
                      </button>
                      {anchor && (
                        <button onClick={() => open(ticks[anchor.index])}>
                          Inspect death
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </section>
          )}
        </div>
      </div>
      {video && (
        <Dialog
          title="YouTube"
          closeLabel="Return to analytics"
          close={() => watch(false)}
        >
          <VideoRoom
            origin={scopeId === "device" ? null : filters.matchId}
            resolve={(v, ch) =>
              mapped(
                v,
                ch,
                ticks,
                filters.matchId,
                mapId,
                round,
                page.sourceVersions[1],
              )
            }
            inspect={(point) => {
              watch(false);
              accept(point);
              open(point);
            }}
          />
        </Dialog>
      )}
      <FindingList />
      {mode === "Replay" && (
        <ReplaySwing
          device={scopeId === "device"}
          series={filters.matchId}
          game={mapId}
          round={round}
          current={row.eventId}
          kills={page.kills}
          jump={jump}
        />
      )}
      {preview && (
        <Dialog
          title={
            preview.role === "Elimination"
              ? "Kill Moment & Death Analysis"
              : "Event inspection"
          }
          close={() => inspect(undefined)}
        >
          <button className="primary" onClick={() => accept(preview)}>
            Show in replay
          </button>{" "}
          {preview.role === "Elimination" ? (
            <Facts
              evidence={
                preview.eventId === anchor?.eventId ? evidence : previewEvidence
              }
              {...{ people, icons }}
            />
          ) : (
            <>
              <h3>{describe(preview, people)}</h3>
              <p>
                {atTime(ticks, preview.index)} · {preview.order} order
              </p>
              {preview.action.damage != null && (
                <p>
                  Recorded damage · {preview.action.damage} ·{" "}
                  {preview.action.source ?? "Source unknown"}
                </p>
              )}
            </>
          )}
        </Dialog>
      )}
    </section>
  );
}
