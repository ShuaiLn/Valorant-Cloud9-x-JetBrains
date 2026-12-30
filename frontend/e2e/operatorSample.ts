// Controlled source observations for Spark OP01–OP16. No historical identities.
import type { Ledger, Participant } from "../src/economy";
import type { NativeFrame } from "../src/device-index";
import { observe } from "../src/observed";
import type { Input } from "../src/echocore/findings/merge";
import type { weaponRecord } from "../src/echocore/intelligence/weapons";

export const oracle = [
  [1, 3, 1, 2, 1, null],
  [1, 0, 0, 0, 0, 0],
  [null, 0, 0, 0, 0, 0],
  [1, 0, 0, 0, 0, 0],
  [1, 0, 0, 0, 0, 80],
  [1, 0, 0, 0, 0, 75],
  [1, 1, null, null, 0, 0],
  [null, 1, 1, 0, 0, 150],
  [1, null, null, null, null, null],
  [1, 1, 1, 0, 0, 120],
  [1, 3, 1, 2, 0, 0],
  [0, 1, 0, 1, 1, 0],
  [2, 0, 0, 0, 0, 0],
  [2, 0, 0, 0, 0, 0],
  [1, 1, 1, 0, 0, null],
  [0, 0, 0, 0, 0, 0],
];
const O = "Operator",
  P = "Ghost",
  R = "Vandal";
export function input(
  n: number,
  round = n === 1 ? 9 : 8,
  earlier = false,
  roster = 5,
) {
  const participants: Participant[] = [
    "Jett",
    "Omen",
    "Viper",
    "Sage",
    "Sova",
    "Fade",
    "Breach",
    "Killjoy",
    "Neon",
    "Raze",
  ].flatMap((agent, i) =>
    i >= roster && i < 5
      ? []
      : [
          {
            id: "p" + i,
            name: [
              "Rune",
              "Aria",
              "Sol",
              "Nova",
              "Reed",
              "June",
              "Ray",
              "Kai",
              "Sky",
              "Max",
            ][i],
            agent,
            teamId: i < 5 ? "T" : "U",
            team: i < 5 ? "North" : "West",
          },
        ],
  );
  const sid = earlier ? "B" : "A",
    map = {
      mapId: earlier ? "N" : "M",
      name: "Haven",
      patch: "10.01",
      participants,
    };
  const ledger: Ledger = { round, moves: [], observedPatch: map.patch };
  const frames: NativeFrame[] = [];
  let gun: string | undefined = [3, 5, 8, 12, 16].includes(n) ? undefined : O;
  if (n === 16 && earlier) gun = O;
  if (n === 12) gun = P;
  const side =
    round <= 12 || (round > 24 && round % 2 === 1) ? "Defense" : "Attack";
  function add(
    type: string,
    role: string | null = null,
    action: Record<string, any> = {},
  ) {
    const index = frames.length,
      lanes: Record<string, any> = {},
      detail: Record<string, any> = {};
    for (const p of participants) {
      const item =
        p.id === "p0"
          ? gun
          : n === 5 && p.id === "p1" && index < 2
            ? O
            : undefined;
      const exact = (v: unknown) => [v, 0, "Exact", index];
      lanes[p.id] = {
        alive: exact(
          !(p.id === "p0" && [1, 12].includes(n) && type === "team-won-round"),
        ),
        side: exact(side),
        loadoutValue: exact(4900),
        possession: item === O ? exact(O) : null,
      };
      detail[p.id] =
        [3, 8].includes(n) && p.id === "p0"
          ? {}
          : {
              inventory: [
                item
                  ? {
                      tracked: {
                        name: [item, index],
                        quantity: [1, index],
                        equipped: [true, index],
                      },
                    }
                  : {},
                index,
              ],
            };
    }
    const event: Record<string, any> = {
      type,
      role,
      action,
      lanes,
      full: true,
      session: 1,
      sequence: index,
      ordinal: 0,
      order: "Verified",
      time:
        "2026-01-0" +
        (earlier ? 1 : 3) +
        "T00:00:" +
        String(index).padStart(2, "0") +
        "Z",
      tickNs: String(index * 1e9),
      eventId: "e" + index,
    };
    frames.push({ event, detail });
    return event;
  }
  const move = (player: string, action: string, type: string) => {
    const e = add(type);
    ledger.moves.push({
      player,
      action,
      item: O,
      ...(n === 5 && { instance: "tracked" }),
      price: action === "Purchase" ? 4700 : null,
      index: frames.length - 1,
      time: e.time,
      id: e.eventId,
    });
  };
  const kill = (item?: string, actor = "p0", target = "p5") =>
    add("player-killed-player", "Elimination", { actor, target, item });
  const damage = (damage?: number) =>
    add("player-damaged-player", "Damage", {
      actor: "p0",
      target: "p5",
      source: O,
      damage,
    });
  add("game-started-round");
  if (n === 3) move("p0", "Purchase", "player-purchased-item");
  add("round-ended-freezetime");
  switch (n) {
    case 1:
      kill(O);
      gun = P;
      kill(P, "p0", "p6");
      kill(P, "p0", "p7");
      kill(R, "p5", "p0");
      break;
    case 5:
      move("p1", "Drop", "player-dropped-item");
      gun = O;
      move("p0", "Pickup", "player-pickedUp-item");
      damage(80);
      break;
    case 6:
      damage(40);
      damage(35);
      break;
    case 7:
      kill();
      break;
    case 8:
      damage(150);
      kill(O);
      break;
    case 9:
      add("state").break = "Sequence gap";
      break;
    case 10:
      kill(O);
      frames.push(frames.at(-1)!);
      damage(120);
      frames.push(frames.at(-1)!);
      break;
    case 11:
      gun = P;
      kill(P);
      gun = R;
      kill(R, "p0", "p6");
      gun = O;
      kill(O, "p0", "p7");
      break;
    case 12:
      kill(P);
      kill(O, "p6", "p0");
      break;
    case 13:
      if (round === 9) ledger.retained = { p0: [O] };
      break;
    case 15: {
      const t = kill(O);
      kill(R, "p7", "p1").tickNs = t.tickNs;
      damage();
      break;
    }
    case 16:
      if (earlier) kill(O);
      break;
  }
  add("team-won-round", null, { actor: round % 2 ? "T" : "U" });
  return { frames, ledger, map, round, sid, n };
}
export function make(
  x: ReturnType<typeof input>,
  reader?: typeof weaponRecord,
): Input {
  const rows = x.frames.map((f) => f.event);
  const r: Input = observe(x.sid, x.map, x.round, rows)[0];
  if (reader)
    r.weapon = reader(r, rows, x.map.participants, x.ledger, x.frames, {
      damage: x.n !== 1,
    });
  return r;
}
export function fixture(n: number, reader?: typeof weaponRecord) {
  const data = [input(n)];
  if (n === 13 || n === 14) data.push(input(n, 9));
  if (n === 16) data.push(input(n, 8, true));
  return data.map((x) => make(x, reader));
}
export function lineup(reader: typeof weaponRecord, single = false, size = 5) {
  return Array.from({ length: 28 }, (_, i) => {
    const x = input(16, i + 1, false, size);
    for (const [k, f] of x.frames.entries()) {
      for (let j = 0; j < size; j++) {
        const id = "p" + j;
        if (j === 4) delete f.detail[id].inventory;
        if (single ? j === 1 && i === 7 : i < [2, 4, 4, 0, 0][j]) {
          f.event.lanes[id].possession = [O, 0, "Exact", k];
          f.detail[id].inventory = [
            { main: { name: [O, k], quantity: [1, k] } },
            k,
          ];
        }
      }
    }
    return make(x, reader);
  });
}
