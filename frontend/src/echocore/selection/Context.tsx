import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog } from "../design-system/controls";
import { useLayoutEffect, useMemo, useState, useRef } from "react";
import type { Selection, Team } from "../selection/state";
import { orderedTeams, stageServer } from "../services/preparation";
import { Mark, logo } from "./Assets";
import { device, sourceId, localRows, resultRow, type Row } from "./model";
import { inventory, readInventory, type Inventory } from "./inventory";
import "./header.css";

export function MatchContext({
  selection: x,
  locked,
}: {
  selection: Selection;
  locked: boolean;
}) {
  const { scope, device: d } = x;
  type Choice = { team: string; r: Row; m?: Row["maps"][number] };
  const [failed, fail] = useState<Choice>();
  const intent = useRef(0);
  const [open, show] = useState(false);
  const [pending, request] = useState(false);
  const [browse, setBrowse] = useState("");
  const [attempt, retry] = useState(0);
  const [checking, check] = useState(false);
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
  const matches = useMemo(() => {
    const lists = new Map<string, Inventory[]>();
    function build(id: string): Inventory[] {
      if (device(id) && d.list) {
        const members = d.samples.filter((a) => a.team === sourceId(id));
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
      return scope ? inventory(scope, id) : [];
    }
    return (id: string) => {
      if (!lists.has(id)) lists.set(id, build(id));
      return lists.get(id)!;
    };
  }, [scope, d.list, d.samples]);
  const mapId =
    d.map?.mapId ?? (d.target.sid === d.sid ? d.target.mapId : undefined);
  const deviceMatches = d.samples.filter(
    (a) => a.sid === d.sid && (!mapId || a.mapId === mapId),
  );
  const activeDevice =
    deviceMatches.find((a) => a.team === d.target.team) ?? deviceMatches[0];
  const linked =
    activeDevice &&
    d.query?.teams.find((t) => sourceId(t) === activeDevice.team);
  const active =
    x.activeMatch?.team ??
    linked ??
    ids.find((k) => matches(k).length) ??
    ids[0] ??
    "";
  const current = matches(active ?? "");
  type Item = { r: Inventory; m?: Row["maps"][number]; reason?: string };
  function options(team: string) {
    return matches(team).flatMap<Item>((r) =>
      r.maps.length
        ? r.maps.map((m) => ({
            r,
            m,
            reason:
              device(team) &&
              !d.ready.some(
                (a) =>
                  a.team === sourceId(team) &&
                  a.sid === r.id &&
                  a.mapId === m.id,
              )
                ? "Unavailable for this analysis"
                : undefined,
          }))
        : [
            {
              r,
              reason: r.conflict
                ? "Conflicting game records"
                : r.missing?.length
                  ? "Map details unavailable"
                  : undefined,
            },
          ],
    );
  }
  const rows = options(active);
  const index = rows.findIndex(({ r, m }) =>
    device(active)
      ? d.sid === r.id && (!mapId || mapId === m?.id)
      : x.activeMatch?.team === active
        ? r.id === x.activeMatch.sid && x.activeMatch.mapId === m?.id
        : false,
  );
  const explicit = device(active)
    ? !!d.target.sid
    : x.activeMatch?.team === active;
  const item =
    index >= 0
      ? rows[index]
      : explicit
        ? undefined
        : rows.find((r) => !r.reason);
  const r =
      item?.r ??
      (x.activeMatch?.team === active && !x.activeMatch.mapId
        ? current.find((row) => row.id === x.activeMatch!.sid)
        : undefined),
    m = item?.m;
  const { names, score, title } = resultRow(
    m ?? { id: "", name: "", score: r?.score },
    r?.names,
  );
  const revision = JSON.stringify([scope?.id, d.query?.search_id]);
  const viewing = browse || active;
  const incomplete = matches(viewing).some(
    (row) => !row.conflict && row.missing?.length,
  );
  const canRead = !device(viewing) && !!scope?.request.revision && incomplete;
  useLayoutEffect(() => {
    check(false);
    if (!open || !scope || !canRead) return;
    const controller = new AbortController();
    check(true);
    void readInventory(scope, viewing, controller.signal, x.publishInventory)
      .catch(() => {
        /* Preserve verified games and expose retry on missing rows. */
      })
      .finally(() => {
        if (!controller.signal.aborted) check(false);
      });
    return () => controller.abort();
  }, [open, revision, viewing, canRead, attempt]);
  useLayoutEffect(() => {
    setBrowse("");
    show(false);
    fail(undefined);
    request(false);
    remember({});
    return () => {
      intent.current++;
    };
  }, [revision]);
  const disabled = locked || (!!d.busy && d.busy !== "switch");
  const change = async (team: string, item?: Item) => {
    if (disabled || item?.reason) return;
    if (!item) {
      const options = matches(team);
      const selected = options
        .flatMap((r) => r.maps.map((m) => ({ r, m })))
        .find(
          ({ r, m }) =>
            saved[team] === JSON.stringify([r.id, m.id]) ||
            (!saved[team] &&
              device(team) &&
              d.target.sid === r.id &&
              d.target.mapId === m.id),
        );
      // A summary-only team switch has no playable child to select.
      const playable =
        device(team) ||
        options.some(
          (r) =>
            r.source === "GRID Starter" &&
            r.coverage?.features.positions === "Available",
        );
      if (playable && !selected && options.some((r) => r.maps.length)) {
        setBrowse(team);
        show(true);
        return;
      }
      if (!selected && !options.length) return;
      item = selected ?? { r: options[0], m: options[0].maps[0] };
      if (item.r.conflict || (item.r.missing?.length && !item.m)) {
        setBrowse(team);
        show(true);
        return;
      }
    }
    const { r: row, m: game } = item;
    const epoch = ++intent.current;
    const signal = x.beginRead();
    const current = () => epoch === intent.current && !signal.aborted;
    show(false);
    setBrowse("");
    fail(undefined);
    request(true);
    try {
      if (device(team)) {
        if (game) {
          if (!(await d.switchMap(row.id, game.id, signal, sourceId(team))))
            throw Error("Unavailable");
        } else d.pick({ sid: row.id });
        if (!current()) return;
        x.activate(undefined);
      } else {
        const target = { team, sid: row.id, mapId: game?.id };
        if (
          scope &&
          row.source === "GRID Starter" &&
          row.coverage?.features.positions === "Available"
        ) {
          document.dispatchEvent(new Event("echocore-pause"));
          const ready = await stageServer(scope, signal, true, target);
          if (
            !ready ||
            ready.team !== team ||
            ready.sid !== target.sid ||
            (game && ready.mapId !== game.id)
          )
            throw Error("Unavailable");
          if (!current()) return;
          x.activate(ready);
        } else x.activate(target);
      }
      remember((previous) => ({
        ...previous,
        [team]: JSON.stringify([row.id, game?.id]),
      }));
      return true;
    } catch {
      if (current()) fail({ team, r: row, m: game });
    } finally {
      if (epoch === intent.current) request(false);
    }
  };
  // Historical filters share the picker membership. A compact-only
  // selection must not displace a full series until Replay is requested.
  useLayoutEffect(() => {
    x.gameOpener.current = async ({ team, sid, mapId, replay }) => {
      if (!ids.includes(team)) return false;
      const target = options(team).find(
        (v) => v.r.id === sid && v.m?.id === mapId,
      );
      if (!target || target.reason || disabled) return false;
      if (!replay && device(team) && d.result?.index.sid !== sid) {
        const game = d.reports.get(sid)?.find((m) => m.mapId === mapId);
        const expected = d.list?.series
          .find((r) => r.id === sid)
          ?.maps.find((m) => m.mapId === mapId);
        if (
          !game ||
          !expected ||
          game.name !== expected.name ||
          game.patch !== expected.patch ||
          !d.authorized() ||
          !d.retained.includes(sid)
        )
          return false;
        ++intent.current;
        x.beginRead();
        document.dispatchEvent(new Event("echocore-pause"));
        d.pick({ sid, mapId, team: sourceId(team), analysisOnly: true });
        x.activate(undefined);
        fail(undefined);
        request(false);
        remember((old) => ({ ...old, [team]: JSON.stringify([sid, mapId]) }));
        return true;
      }
      return !!(await change(team, target));
    };
    return () => {
      x.gameOpener.current = undefined;
    };
  });
  const choices = browse ? options(browse) : rows;
  if (!r && !rows.length) return null;
  const position = item ? rows.indexOf(item) : -1;
  const previous = rows
    .slice(0, Math.max(0, position))
    .reverse()
    .find((v) => !v.reason);
  const next = rows.slice(position + 1).find((v) => !v.reason);
  const series = new Map<string, typeof rows>();
  for (const item of choices) {
    const group = series.get(item.r.id) ?? [];
    group.push(item);
    series.set(item.r.id, group);
  }
  const mark = (
    label: string,
    i: number,
    row: Row = r!,
    game: Row["maps"][number] | undefined = m,
  ) => {
    const historical = game?.participantIds?.[i];
    const key =
      historical && row.source.includes("on device")
        ? "device:" + sourceId(historical)
        : (historical ?? row.participants?.[i]);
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
      data-switch={!!second}
      data-glass="control"
      ref={scoreboard}
      aria-busy={pending}
    >
      <button
        aria-label="Previous match or map"
        disabled={disabled || !previous}
        onClick={() => change(active, previous)}
      >
        <ChevronLeft />
      </button>
      <button
        className="ec-match-open"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={"Active historical match and map · " + activeLabel}
        title={[activeLabel, r?.date].filter(Boolean).join(" · ")}
        aria-description={r?.date}
        disabled={disabled}
        onClick={() => {
          setBrowse("");
          show(true);
        }}
      >
        <span className="ec-score-row">
          {!r
            ? "Choose a game"
            : names.map((n, i) => (
                <span key={i}>
                  {mark(n, i)}
                  <span>{n}</span>
                </span>
              ))}
          {score && <b>{score}</b>}
        </span>
        {title && <small>{title}</small>}
      </button>
      {second && (
        <button
          aria-label={"Switch to " + second.name + " sample"}
          title={"Switch to " + second.name + " sample"}
          className="ec-switch-team"
          disabled={disabled || !matches(second.id).length}
          onClick={() => change(second.id)}
        >
          <Mark item={logo(second)} name={second.name} />
        </button>
      )}
      <button
        aria-label="Next match or map"
        disabled={disabled || !next}
        onClick={() => change(active, next)}
      >
        <ChevronRight />
      </button>
      {pending && <span role="status">Opening requested game…</span>}
      {failed && (
        <span role="alert">
          Could not open {failed.m?.name || "match"}.{" "}
          <button onClick={() => change(failed.team, failed)}>Try again</button>
        </span>
      )}
      {open && (
        <Dialog title="Matches and maps" close={() => show(false)}>
          <div className="ec-score-list">
            {[...series.values()].map((group) => {
              const row = group[0].r;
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
                  </h3>
                  <small>
                    {row.date} ·{" "}
                    {row.conflict
                      ? "Conflicting game records"
                      : row.missing?.length
                        ? `${row.maps.length} of ${row.maps.length + row.missing.length} games`
                        : row.maps.length
                          ? `${row.maps.length} game${row.maps.length === 1 ? "" : "s"}`
                          : "Map inventory unavailable"}
                  </small>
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
                        key={game?.id ?? row.id}
                        disabled={!!item.reason}
                        aria-current={
                          item === rows[position] ? "true" : undefined
                        }
                        onClick={() =>
                          item === rows[position] && !pending && !failed
                            ? show(false)
                            : change(browse || active, item)
                        }
                      >
                        {repeat && <span>Game {i + 1} · </span>}
                        {result.label}
                        {item.reason && <small> · {item.reason}</small>}
                        {item === rows[position] && (
                          <span aria-hidden="true"> ✓</span>
                        )}
                      </button>
                    );
                  })}
                  {!row.conflict &&
                    row.missing?.map((id, i) => (
                      <p key={id}>
                        {checking
                          ? "Checking map inventory…"
                          : "Missing map details"}
                        {canRead && !checking && (
                          <button
                            aria-label={"Retry missing map " + (i + 1)}
                            onClick={() => retry((n) => n + 1)}
                          >
                            Retry
                          </button>
                        )}
                      </p>
                    ))}
                </section>
              );
            })}
          </div>
          <button
            onClick={() => {
              show(false);
              x.edit(viewing);
            }}
          >
            Edit selection
          </button>
        </Dialog>
      )}
    </div>
  );
}
