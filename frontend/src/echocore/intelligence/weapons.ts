import { deviceMap, positionSurvey } from "../../heat-plane";
import { exactXY } from "../../spatial";
import type { Ledger, Participant } from "../../economy";
import type { TeamRound } from "../../observed";
import type { Round } from "../../device-index";

type Event = Record<string, any>;
type Count = number | null;
export type RecordLine = {
  held: boolean | null;
  kills: Count;
  deaths: Count;
  assists: Count;
  op: Count;
  other: Count;
  damage: Count;
  first: boolean | null;
  opening?: "death" | "other" | "unknown";
  openingDeathId?: string;
  value: Count;
  survived: boolean | null;
  retained?: true;
};
export type Stamp = {
  index: number;
  eventId: string;
  tick: string;
  seconds?: number;
};
export type WeaponEvent = Stamp & {
  player: string;
  kind: string;
  weapon?: string;
  person?: string;
  amount?: number;
  recovered?: true;
};
export const positionScope = (r: TeamRound) =>
  JSON.stringify([
    r.sid,
    r.mapId,
    r.map,
    r.patch,
    r.team,
    r.side,
    r.round,
    r.lineup,
  ]);
export type ZoneObservation = Stamp & {
  player: string;
  zone: string;
  registration: string;
  scope: string;
  phase: "Freeze end" | "Live play" | "Post-plant";
};
export type Book = {
  observedPatch?: string;
  positions?: ZoneObservation[];
  observationEnd?: number;
  records: RecordLine[];
  events: WeaponEvent[];
  anchor?: Stamp;
  opponent?: string;
  patch: string;
};
const exact = (e: Event | undefined, id: string, k: string) => {
  const v = e?.lanes?.[id]?.[k];
  return v?.[2] === "Exact" ? v[0] : null;
};
const known = (s: unknown): s is string =>
  typeof s === "string" &&
  !!s.trim() &&
  !/^(unknown|unverified|none)$/i.test(s);
// Only explicit weapon names are eligible for "other". Unknown categories
// and ability labels are never classified by subtraction.
const guns = new Set(
  "classic shorty frenzy ghost sheriff bandit stinger spectre bucky judge bulldog guardian phantom vandal marshal outlaw operator ares odin melee knife".split(
    " ",
  ),
);
const number = (x: any) => (Number.isSafeInteger(x) && x >= 0 ? x : null);
const positive = (x: any) => (number(x) && x > 0 ? x : undefined);
const isOp = (s?: string) => s?.toLowerCase() === "operator";
export const directOp = (e: WeaponEvent) =>
  isOp(e.weapon) &&
  [
    "Held",
    "Kill",
    "Damage",
    "Pickup",
    "Drop",
    "Purchase",
    "Sale",
    "Transfer",
  ].includes(e.kind);

// A full inventory is evidence for that instant only. Missing deltas and stale
// item stamps cannot qualify a complete negative.
function equipment(
  frame: Round["frames"][number] | undefined,
  index: number,
  id: string,
) {
  const items = frame?.detail[id]?.inventory;
  if (!frame?.event.full || items?.[1] !== index || !items[0]) return;
  const names: string[] = [];
  for (const v of Object.values<Event>(items[0])) {
    if (
      v.name?.[1] !== index ||
      v.quantity?.[1] !== index ||
      !known(v.name[0]) ||
      !positive(v.quantity[0])
    )
      return;
    names.push(v.name[0]);
  }
  return names;
}

export function weaponRecord(
  r: TeamRound,
  rows: Event[],
  people: Participant[],
  ledger?: Ledger,
  frames?: Round["frames"],
  coverage?: { damage?: boolean },
): Book {
  const roster = new Map(people.map((p) => [p.id, p]));
  const valid =
    roster.size === people.length &&
    people.every(
      (p) =>
        known(p.id) &&
        known(p.teamId) &&
        [r.team, r.opponent].includes(p.teamId),
    );
  const version =
    known(r.patch) &&
    (!ledger ||
      ledger.observedPatch === undefined ||
      ledger.observedPatch === r.patch);
  const book: Book = {
    records: [],
    events: [],
    patch: r.patch,
    opponent: people.find((p) => p.teamId === r.opponent)?.team,
  };
  if (!valid || r.people.some((p) => roster.get(p.id)?.teamId !== r.team))
    return book;
  const source = new Map<
    Event,
    { f: NonNullable<typeof frames>[number]; i: number }
  >();
  frames?.forEach((f, i) => {
    if (!source.has(f.event)) source.set(f.event, { f, i });
  });
  const seen = new Map<string, number>(),
    conflicts = new Set<string>();
  const signature = (e: Event) =>
    JSON.stringify([
      e.type,
      e.tickNs,
      e.session,
      e.role,
      e.action,
      e.lanes,
      e.paused,
      e.order,
      e.break,
      source.get(e)?.f.detail,
    ]);
  rows.forEach((e, i) => {
    const id = e.eventId;
    if (
      !known(id) ||
      (e.type === "player-killed-player" && e.role !== "Elimination") ||
      (e.role === "Elimination" &&
        !/^player-(?:self|team)?killed-player$/.test(e.type)) ||
      !/^\d+$/.test(e.tickNs) ||
      e.order === "Conflicting" ||
      e.paused ||
      (e.mapId != null && e.mapId !== r.mapId) ||
      (e.sid != null && e.sid !== r.sid) ||
      (e.roundId != null && e.roundId !== r.round)
    ) {
      conflicts.add(id);
      return;
    }
    const prior = seen.get(id);
    if (prior == null) seen.set(id, i);
    else if (signature(rows[prior]) !== signature(e)) conflicts.add(id);
  });
  const entries = [...seen].flatMap(([id, index]) =>
    conflicts.has(id) ? [] : [{ e: rows[index], index }],
  );
  const starts = entries.filter(({ e }) => e.type === "round-ended-freezetime");
  const ends = entries.filter(({ e }) => e.type === "team-won-round");
  const start = starts.length === 1 ? starts[0].e : undefined,
    end = ends.length === 1 ? ends[0].e : undefined;
  // A spatial sampling gap does not skip a provider sequence number.
  // Inventory still needs uninterrupted exact snapshots. Combat uses the
  // ordered event feed, with the same sequence fence as recorded performance.
  const continuous =
    !!start &&
    !!end &&
    BigInt(start.tickNs) < BigInt(end.tickNs) &&
    !conflicts.size &&
    entries.every(
      ({ e }, i) =>
        (!e.break ||
          e.break === "Observation gap" ||
          (!i && e.break === "New segment")) &&
        (!i ||
          (e.session === entries[i - 1].e.session &&
            BigInt(e.tickNs) >= BigInt(entries[i - 1].e.tickNs))),
    );
  // A later map-wide patch conflict clears r.patch in the Worker. Consumers
  // recheck the surviving patch and survey before using any of these anchors.
  const verified =
    version && ledger?.round === r.round && ledger.observedPatch === r.patch;
  const survey =
    continuous && r.clean && verified
      ? positionSurvey(
          deviceMap({
            name: r.map,
            patch: r.patch,
            quality: { patchVerified: verified },
          }),
        )
      : undefined;
  if (survey) book.observedPatch = r.patch;
  const plants = survey
    ? entries.filter(({ e }) => e.action?.objective === "Planted")
    : [];
  const phaseKnown =
    survey &&
    plants.length <= 1 &&
    !entries.some(({ e }) => e.objectiveConflict) &&
    (!plants.length ||
      (start &&
        end &&
        BigInt(plants[0].e.tickNs) > BigInt(start.tickNs) &&
        BigInt(plants[0].e.tickNs) < BigInt(end.tickNs)));
  const moves = new Map(
    ledger?.round === r.round ? ledger.moves.map((m) => [m.id, m]) : [],
  );
  // A weapon name is not an instance identifier. Only a producer with a
  // verified transaction chain can assert a drop-to-pickup link.
  const drops = new Map<string, { player: string; tick: bigint }>();
  const players = new Map(r.people.map((p, i) => [p.id, i]));
  const complete = r.people.map(
    () =>
      continuous &&
      version &&
      !entries.some(({ e }) => e.break === "Observation gap"),
  );
  const attributed = r.people.map(
    () => continuous && version && coverage?.damage !== false,
  );
  let kills = continuous,
    deaths = continuous,
    assists = continuous;
  let opener: Event | undefined,
    tie = false,
    clock = true;
  const unresolved = new Set<number>();
  const equipped = new Map<string, string>();
  for (const p of r.people) {
    const alive = exact(end, p.id, "alive");
    book.records.push({
      held: null,
      kills: 0,
      deaths: 0,
      assists: 0,
      op: 0,
      other: 0,
      damage: 0,
      first: null,
      value: number(exact(start, p.id, "loadoutValue")),
      survived: typeof alive === "boolean" ? alive : null,
      ...(version &&
      ledger?.round === r.round &&
      ledger.retained?.[p.id]?.some(isOp)
        ? { retained: true as const }
        : {}),
    });
  }
  for (const { e, index } of entries) {
    if (e === start) clock = true;
    else if ((e.break && e.break !== "Observation gap") || e.paused)
      clock = false;
    if (e.break || e.paused || e.lifeBreaks?.length) drops.clear();
    const stamp: Stamp = {
      index,
      eventId: e.eventId,
      tick: String(e.tickNs),
      seconds:
        start &&
        clock &&
        start.session === e.session &&
        (!conflicts.size || e === start)
          ? Number(BigInt(e.tickNs) - BigInt(start.tickNs)) / 1e9
          : undefined,
    };
    // End the analytical prefix no later than the last verified observation.
    // No score, result or post-round item is a retrieval feature.
    if (e === end && stamp.seconds != null && stamp.seconds >= 0)
      book.observationEnd = stamp.seconds;
    book.anchor ??= stamp;
    const row = source.get(e);
    for (const [id, i] of players) {
      const rec = book.records[i];
      const inv = equipment(row?.f, row?.i ?? -1, id);
      const held = exact(e, id, "possession");
      const move = moves.get(e.eventId);
      if (!inv) complete[i] = false;
      if (version && row) {
        const items = row.f.detail[id]?.inventory;
        if (items?.[1] === row.i) {
          const selected = Object.values<Event>(items[0] ?? {}).filter(
            (v) =>
              v.equipped?.[0] === true &&
              v.equipped[1] === row.i &&
              v.name?.[1] === row.i &&
              v.quantity?.[1] === row.i &&
              positive(v.quantity[0]) &&
              known(v.name[0]) &&
              guns.has(v.name[0].toLowerCase()),
          );
          if (selected.length === 1) {
            const name = selected[0].name[0];
            if (equipped.has(id) && equipped.get(id) !== name)
              book.events.push({
                ...stamp,
                player: id,
                kind: "Equipped",
                weapon: name,
              });
            equipped.set(id, name);
          }
        }
      }
      const custody =
        version && ((known(held) && isOp(held)) || inv?.some(isOp));
      if (
        custody &&
        survey &&
        phaseKnown &&
        start &&
        end &&
        stamp.seconds != null &&
        stamp.seconds >= 0 &&
        BigInt(e.tickNs) < BigInt(end.tickNs) &&
        (e === start || stamp.seconds > 0) &&
        !e.lifeBreaks?.includes(id) &&
        (!plants.length || e.tickNs !== plants[0].e.tickNs) &&
        (!e.lifeSupport || e.lifeSupport[id]?.[0] > 0) &&
        exact(e, id, "alive") === true
      ) {
        const xy = exactXY(e.lanes?.[id]?.position);
        const zone = xy && survey.locate(xy);
        const phase =
          e === start
            ? "Freeze end"
            : plants.length && index > plants[0].index
              ? "Post-plant"
              : "Live play";
        if (
          zone &&
          !book.positions?.some(
            (v) => v.player === id && v.zone === zone && v.phase === phase,
          )
        )
          (book.positions ??= []).push({
            ...stamp,
            player: id,
            zone,
            phase,
            registration: survey.identity,
            scope: positionScope(r),
          });
      }
      if (custody && !rec.held) {
        rec.held = true;
        book.events.push({
          ...stamp,
          player: id,
          kind: "Held",
          weapon: "Operator",
        });
      }
      if (
        version &&
        move?.player === id &&
        isOp(move.item ?? undefined) &&
        move.index === (row?.i ?? index) &&
        move.time === e.time
      ) {
        const instance = move.instance;
        const prior = instance ? drops.get(instance) : undefined;
        const recovered =
          move.action === "Pickup" &&
          prior &&
          prior.player !== id &&
          prior.tick < BigInt(e.tickNs) &&
          inv?.some(isOp);
        if (instance) {
          if (move.action === "Drop")
            drops.set(instance, { player: id, tick: BigInt(e.tickNs) });
          else drops.delete(instance);
        }
        book.events.push({
          ...stamp,
          player: id,
          kind: move.action,
          weapon: "Operator",
          amount: number(move.price) ?? undefined,
          ...(recovered && { recovered: true as const }),
        });
      }
    }
    const { actor, target, item, ability, source: weapon, damage } = e.action;
    const a = roster.get(actor),
      b = roster.get(target);
    const ai = players.get(actor),
      bi = players.get(target);
    const opposing = !!a && !!b && a.teamId !== b.teamId;
    const cause =
      version && !known(ability) && known(item) && guns.has(item.toLowerCase())
        ? item
        : undefined;
    if (e.role === "Elimination") {
      if (bi != null) {
        book.records[bi].deaths!++;
        book.events.push({
          ...stamp,
          player: target,
          kind: "Death",
          person: a?.name,
          weapon: cause,
        });
      } else if (!b) deaths = false;
      if (e.type !== "player-killed-player") continue;
      if (!opposing) {
        if (!a || !b) kills = false;
        continue;
      }
      if (!opener) opener = e;
      else if (e.tickNs === opener.tickNs) tie = true;
      if (ai == null) continue;
      const rec = book.records[ai];
      rec.kills!++;
      if (isOp(cause)) rec.op!++;
      else if (cause) rec.other!++;
      else if (!known(ability) || known(item)) unresolved.add(ai);
      book.events.push({
        ...stamp,
        player: actor,
        kind: "Kill",
        person: b.name,
        weapon: cause ?? (known(ability) ? "Ability · " + ability : undefined),
      });
    } else if (e.role === "Assist") {
      if (!a) assists = false;
      if (ai != null) {
        book.records[ai].assists!++;
        book.events.push({
          ...stamp,
          player: actor,
          kind: "Assist",
          person: b?.name,
        });
      }
    } else if (e.role === "Damage") {
      if (!a) {
        attributed.fill(false);
        continue;
      }
      if (ai == null) continue;
      if (!opposing) {
        if (!b) attributed[ai] = false;
        continue;
      }
      if (known(weapon) && known(ability)) {
        attributed[ai] = false;
        continue;
      }
      if (!known(weapon) && !known(ability)) attributed[ai] = false;
      if (!version || !isOp(weapon)) continue;
      const amount = positive(damage);
      if (!amount) attributed[ai] = false;
      else book.records[ai].damage! += amount;
      book.events.push({
        ...stamp,
        player: actor,
        kind: "Damage",
        weapon: "Operator",
        person: b.name,
        amount,
      });
    }
  }
  book.records.forEach((v, i) => {
    if (!v.held && complete[i]) v.held = false;
    if (!kills) v.kills = null;
    if (!deaths) v.deaths = null;
    if (!assists) v.assists = null;
    if (!kills || unresolved.has(i) || !version) v.op = v.other = null;
    if (!attributed[i] || number(v.damage) == null) v.damage = null;
    const first = opener?.action;
    if (kills && !tie && first) {
      if (first.target === r.people[i].id) {
        v.opening = "death";
        // After a revive the first personal death may predate the opposing opener.
        if (v.deaths !== 1) v.openingDeathId = opener!.eventId;
      }
      if (first.actor !== r.people[i].id) v.first = false;
      else if (
        version &&
        !known(first.ability) &&
        known(first.item) &&
        guns.has(first.item.toLowerCase())
      )
        v.first = isOp(first.item);
      else if (known(first.ability) && !known(first.item)) v.first = false;
      if (first.actor === r.people[i].id && !v.first)
        v.opening = v.first == null ? "unknown" : "other";
    }
  });
  return book;
}
