import { useLayoutEffect, useState } from "react";
import type { Selection, Team } from "../../Explorer";
import { Mark, logo } from "./Assets";
import { device, sourceId, localRows, type Row } from "./model";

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
  const [saved, remember] = useState<Record<string, string>>({});
  const ids = [...(scope?.request.teams ?? []), ...(d.query?.teams ?? [])];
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
  const names = m?.names ?? r?.names ?? [];
  const score = m ? m.score : r?.score;
  const revision = JSON.stringify([scope?.id, d.query?.search_id]);
  useLayoutEffect(() => {
    choose("");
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
  const select = (id: string, row?: Row, game?: Row["maps"][number]) => {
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
    if (device(id)) {
      remember({ ...saved, [id]: JSON.stringify([row.id, game?.id]) });
      const target = { sid: row.id, mapId: game?.id };
      if (d.result?.index.sid !== row.id && d.result)
        void d.command("open", undefined, target);
      else d.pick(target);
      x.activate(undefined);
      choose(id);
    } else {
      x.activate({ team: id, sid: row.id, mapId: game?.id });
      choose(id);
      remember({ ...saved, [id]: JSON.stringify([row.id, game?.id]) });
    }
  };
  if (!r)
    return <strong>{ids.length ? "No active match" : "Choose teams"}</strong>;
  const label = direct
    ? "Head-to-head"
    : ids.length === 2
      ? "Independent histories"
      : "Opponent only";
  return (
    <div className={"ec-board" + (compact ? " compact" : "")}>
      <button
        aria-label={
          "Edit match · " +
          names.join(" vs ") +
          " · " +
          r.id +
          " · " +
          (m?.name ?? "Map unknown") +
          " · " +
          (score || "Score unknown") +
          " · " +
          label
        }
        disabled={locked}
        onClick={() => x.edit(active)}
      >
        <span className="ec-participants">
          {names.map((n, i) => {
            const t: Team = {
              id: r.participants?.[i] ?? r.id + "/" + i,
              name: n,
              source: r.source,
            };
            return (
              <span key={i}>
                {compact ? <Mark item={logo(t)} name={n} /> : n}
              </span>
            );
          })}
          <b>{score || "Score unknown"}</b>
        </span>
        <small>
          {label} · {r.id} · {m?.name ?? "Map unknown"}
          {!compact && " · " + r.date + " · " + (r.event || r.source)}
        </small>
      </button>
      {!direct &&
        ids
          .filter((id) => id !== active)
          .map((id) => {
            const team = name(id);
            return (
              team && (
                <button
                  key={id}
                  aria-label={"Switch to " + team.name}
                  disabled={locked || !!d.busy || !matches(id).length}
                  onClick={() => select(id)}
                >
                  <Mark item={logo(team)} name={team.name} />
                </button>
              )
            );
          })}
      {rows.length > 1 && (
        <select
          disabled={locked || !!d.busy}
          aria-label="Active historical match and map"
          value={Math.max(0, index)}
          onChange={(e) => {
            const row = rows[Number(e.target.value)];
            select(active, row.r, row.m);
          }}
        >
          {rows.map(({ r, m }, i) => (
            <option key={i} value={i}>
              {r.date} · {r.names.join(" vs ")} · {r.id} · {m?.name} {m?.id}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
