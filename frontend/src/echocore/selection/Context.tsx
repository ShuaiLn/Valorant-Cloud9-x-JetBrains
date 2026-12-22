import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog } from "../design-system/controls";
import { useLayoutEffect, useState, useRef } from "react";
import type { Selection, Team } from "../selection/state";
import { orderedTeams, stageServer } from "../services/preparation";
import { Mark, logo } from "./Assets";
import { device, sourceId, localRows, resultRow, type Row } from "./model";

export function MatchContext({
  selection: x,
  locked,
}: {
  selection: Selection;
  locked: boolean;
}) {
  const { scope, device: d } = x;
  const [compact, compress] = useState(false);
  const [chosen, choose] = useState("");
  const [failed, fail] = useState(false);
  const [open, show] = useState(false);
  const [pending, request] = useState(false);
  const scoreboard = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = scoreboard.current;
    if (!node) return;
    const root = document.documentElement;
    const measure = () =>
      root.style.setProperty(
        "--score-height",
        Math.ceil(node.getBoundingClientRect().height) + "px",
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--score-height");
    };
  }, [scope?.id, d.query?.search_id]);
  const [saved, remember] = useState<Record<string, string>>({});
  const ids = orderedTeams(
    [...(scope?.request.teams ?? []), ...(d.query?.teams ?? [])],
    x.roles,
  );
  const direct =
    (scope?.request.relationship ?? d.query?.relationship) === "direct";
  const teams = [...(x.catalog?.teams ?? []), ...d.options];
  const name = (id: string) => teams.find((t) => t.id === id);
  const matches = (id: string): Row[] => {
    if (device(id) && d.list) {
      const members = d.ready.filter((a) => a.team === sourceId(id));
      const local = localRows(d.list, id);
      return [...new Set(members.map((a) => a.sid))].flatMap((sid) => {
        const r = local.find((v) => v.id === sid);
        return r
          ? [
              {
                ...r,
                maps: r.maps.filter((g) =>
                  members.some((a) => a.sid === sid && a.mapId === g.id),
                ),
              },
            ]
          : [];
      });
    }
    const group = scope?.teams[id];
    return group
      ? Object.values(group.modules).flatMap((m) =>
          m.selected.map((e) => ({ ...e, maps: e.maps ?? [] })),
        )
      : [];
  };
  const mapId =
    d.map?.mapId ?? (d.target.sid === d.sid ? d.target.mapId : undefined);
  const activeDevice = d.ready.find(
    (a) => a.sid === d.sid && (!mapId || a.mapId === mapId),
  );
  const linked =
    activeDevice &&
    d.query?.teams.find((t) => sourceId(t) === activeDevice.team);
  const active =
    chosen &&
    ids.includes(chosen) &&
    (!device(chosen) ||
      d.ready.some(
        (a) =>
          a.team === sourceId(chosen) &&
          a.sid === d.sid &&
          (!mapId || a.mapId === mapId),
      ))
      ? chosen
      : (linked ?? ids.find((k) => matches(k).length) ?? ids[0]);
  const current = matches(active ?? "");
  const candidates = current.flatMap<{ r: Row; m?: Row["maps"][number] }>(
    (r) =>
      r.maps.length ? r.maps.map((m) => ({ r, m })) : [{ r, m: undefined }],
  );
  const rows = [
    ...new Map(
      candidates.map((item) => [JSON.stringify([item.r.id, item.m?.id]), item]),
    ).values(),
  ];
  const index = rows.findIndex(({ r, m }) =>
    device(active)
      ? d.sid === r.id && (!mapId || mapId === m?.id)
      : x.activeMatch?.team === active
        ? r.id === x.activeMatch.sid &&
          (!x.activeMatch.mapId || x.activeMatch.mapId === m?.id)
        : saved[active] === JSON.stringify([r.id, m?.id]),
  );
  const item = rows[Math.max(0, index)];
  const r = item?.r,
    m = item?.m;
  const { names, score, title } = resultRow(
    m ?? { id: "", name: "", score: r?.score },
    r?.names,
  );
  const revision = JSON.stringify([scope?.id, d.query?.search_id]);
  useLayoutEffect(() => {
    choose("");
    show(false);
    fail(false);
    remember({});
  }, [revision]);
  useLayoutEffect(() => {
    compress(false);
    const y = scrollY;
    const move = () => {
      if (scrollY > y + 8) compress(true);
    };
    const timer = setTimeout(() => compress(true), 5000);
    addEventListener("scroll", move);
    return () => {
      clearTimeout(timer);
      removeEventListener("scroll", move);
    };
  }, [revision, r?.id, m?.id]);
  const select = async (id: string, row?: Row, game?: Row["maps"][number]) => {
    if (!row) {
      const source = matches(id);
      row =
        source.find((r) =>
          r.maps.some((m) => saved[id] === JSON.stringify([r.id, m.id])),
        ) ?? source[0];
      game =
        row?.maps.find((m) => saved[id] === JSON.stringify([row!.id, m.id])) ??
        row?.maps[0];
    }
    if (!row || locked || d.busy) return;
    fail(false);
    if (device(id)) {
      if (game && d.result) {
        if (!(await d.switchMap(row.id, game.id))) return;
      } else d.pick({ sid: row.id, mapId: game?.id });
      remember({ ...saved, [id]: JSON.stringify([row.id, game?.id]) });
      x.activate(undefined);
      choose(id);
    } else {
      const requested = { team: id, sid: row.id, mapId: game?.id };
      const signal = x.beginRead();
      if (
        scope &&
        row.source === "GRID Starter" &&
        row.coverage?.features.positions === "Available"
      ) {
        document.dispatchEvent(new Event("echocore-pause"));
        try {
          const target = await stageServer(scope, signal, true, requested);
          if (signal.aborted || !target) return;
          x.activate(target);
        } catch {
          if (!signal.aborted) fail(true);
          return;
        }
      } else x.activate(requested);
      choose(id);
      remember({ ...saved, [id]: JSON.stringify([row.id, game?.id]) });
    }
  };
  if (!r) return null;
  const position = Math.max(0, index);
  const disabled = locked || !!d.busy || pending;
  const change = async (team: string, item?: (typeof rows)[number]) => {
    if (disabled) return;
    show(false);
    request(true);
    try {
      await select(team, item?.r, item?.m);
    } finally {
      request(false);
    }
  };
  const series = new Map<string, typeof rows>();
  for (const item of rows) {
    const group = series.get(item.r.id) ?? [];
    group.push(item);
    series.set(item.r.id, group);
  }
  const duplicates = new Set<string>();
  const seen = new Set<string>();
  for (const group of series.values()) {
    const key = JSON.stringify(group[0].r.names);
    if (seen.has(key)) duplicates.add(key);
    seen.add(key);
  }
  const mark = (
    label: string,
    i: number,
    row: Row = r,
    game: Row["maps"][number] | undefined = m,
  ) => {
    const key = game?.participantIds?.[i] ?? row.participants?.[i];
    const available = teams.find(
      (t) => t.source === row.source && t.id === key,
    );
    const t: Team = available ?? {
      id: key ?? "",
      name: label,
      source: row.source,
    };
    return <Mark item={logo(t, row.date)} name={label} />;
  };
  const other = !direct && ids.find((id) => id !== active);
  const second = other ? name(other) : undefined;
  const activeLabel = [names.join(" vs "), score, title]
    .filter(Boolean)
    .join(" · ");
  return (
    <div
      className="ec-score"
      data-glass="control"
      ref={scoreboard}
      aria-busy={pending}
    >
      <button
        aria-label="Previous match or map"
        disabled={disabled || position === 0}
        onClick={() => change(active, rows[position - 1])}
      >
        <ChevronLeft />
      </button>
      <button
        className="ec-match-open"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={"Active historical match and map · " + activeLabel}
        title={activeLabel}
        disabled={disabled}
        onClick={() => show(true)}
      >
        <span className="ec-score-row">
          {names.map((n, i) => (
            <span key={i}>
              {mark(n, i)}
              {!compact && <span>{n}</span>}
            </span>
          ))}
          {score && <b>{score}</b>}
        </span>
        {title && <small>{title}</small>}
      </button>
      {second && (
        <button
          aria-label={"Switch to " + second.name}
          title={"Switch to " + second.name}
          className="ec-switch-team"
          disabled={disabled || !matches(second.id).length}
          onClick={() => change(second.id)}
        >
          <Mark item={logo(second)} name={second.name} />
        </button>
      )}
      <button
        aria-label="Next match or map"
        disabled={disabled || position === rows.length - 1}
        onClick={() => change(active, rows[position + 1])}
      >
        <ChevronRight />
      </button>
      {failed && <span role="alert">Map unavailable. Try again.</span>}
      {open && (
        <Dialog title="Matches and maps" close={() => show(false)}>
          <div className="ec-score-list">
            {[...series.values()].map((group) => {
              const row = group[0].r;
              const repeated = duplicates.has(JSON.stringify(row.names));
              return (
                <section key={row.id}>
                  <h3>
                    {row.names.map((n, i) => (
                      <span key={i}>
                        {i > 0 ? " vs " : ""}
                        {mark(n, i, row, group[0].m)}
                        {n}
                      </span>
                    ))}{" "}
                    {repeated && <small>{row.date}</small>}
                  </h3>
                  {group.map((item, i) => {
                    const game = item.m;
                    const result = resultRow(
                      game ?? { id: "", name: "", score: row.score },
                      row.names,
                    );
                    const repeat =
                      game &&
                      group.filter((x) => x.m?.name === game.name).length > 1;
                    return (
                      <button
                        key={i}
                        aria-current={
                          item === rows[position] ? "true" : undefined
                        }
                        onClick={() =>
                          item === rows[position]
                            ? show(false)
                            : change(active, item)
                        }
                      >
                        {repeat && <span>{i + 1} · </span>}
                        {result.label}
                        {item === rows[position] && (
                          <span aria-hidden="true"> ✓</span>
                        )}
                      </button>
                    );
                  })}
                </section>
              );
            })}
          </div>
          <button
            onClick={() => {
              show(false);
              x.edit(active);
            }}
          >
            Edit selection
          </button>
        </Dialog>
      )}
    </div>
  );
}
