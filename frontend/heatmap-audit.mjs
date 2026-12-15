// Offline comparison. No identifiers, event payloads or positions leave this process.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createServer } from "vite";

function permission() {
  execFileSync(
    "D:/envs/env/Scripts/python.exe",
    [
      "-B",
      "-c",
      "from backend.config import require_starter; require_starter()",
    ],
    { stdio: "ignore" },
  );
}
permission();
const root = "D:/ValorantIntelligenceData/";
const files = JSON.parse(
  readFileSync(
    root + "manifests/af2355877299e99b27e247951415e6fb5a40fc82.json",
    "utf8",
  ),
);
function read(ref, path) {
  const b = readFileSync(root + path);
  if (
    b.length !== ref.size ||
    createHash("sha1")
      .update("blob " + b.length + "\0")
      .update(b)
      .digest("hex") !== ref.sha
  )
    throw Error("Invalid pinned input");
  return b;
}
const license = files["LICENSE.md"];
if (license.sha !== "034c3a19e1e2f0c9120d908a9c41cd30d6a81be8") throw Error();
read(license, "metadata/" + license.sha + ".txt");
// Read the previous implementation from its immutable Git object. Loading
// through Vite resolves the same TypeScript imports without making a checkout.
const prior = execFileSync(
  "git",
  ["show", "f586877:frontend/src/device-tactics.ts"],
  { encoding: "utf8" },
);
const baseline = resolve("frontend/src/heatmap-baseline.ts").replaceAll(
  "\\",
  "/",
);
const server = await createServer({
  plugins: [
    {
      name: "heatmap-baseline",
      resolveId(id) {
        if (id === "/src/heatmap-baseline.ts") return baseline;
      },
      load(id) {
        if (id === baseline) return prior;
      },
    },
  ],
  root: resolve("frontend"),
  server: { middlewareMode: true, watch: null },
  appType: "custom",
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { decode, csv } = await server.ssrLoadModule("/src/device-index.ts");
  const { directoryMaps } = await server.ssrLoadModule("/src/device-scope.ts");
  const { ordered } = await server.ssrLoadModule("/src/moments.ts");
  const { buildTrack, summarize } = await server.ssrLoadModule(
    "/src/device-tactics.ts",
  );
  const old = await server.ssrLoadModule("/src/heatmap-baseline.ts");
  const metadata = (k) =>
    csv(read(files[k], "metadata/" + files[k].sha + ".csv"));
  const games = metadata("meta/games.csv").filter(
    (g) =>
      g.finished === "True" && g.session_valid === "True" && g.winner_team_id,
  );
  const directory = directoryMaps(games, metadata("meta/rosters.csv"));
  const coverage = new Map();
  let scanned = 0,
    total = 0;
  for (const [sid, maps] of directory) {
    const file = files["val/events_" + sid + "_grid.jsonl.zst"];
    if (!file) continue;
    const name = "compressed/grid/" + file.sha + ".zst";
    if (!existsSync(root + name)) continue;
    scanned++;
    if (process.argv[2] && scanned !== Number(process.argv[2])) continue;
    if (scanned % 5 === 0) permission();
    const tracks = [],
      original = [];
    await decode(
      read(file, name),
      games.filter((g) => g.series_id === sid),
      async (r) => {
        const map = maps.find((m) => m.mapId === r.mapId);
        const events = ordered(r);
        tracks.push(...buildTrack(map, r.roundId, events));
        original.push(...old.buildTrack(map, r.roundId, events));
      },
      () => {},
    );
    for (const [i, map] of maps.entries()) {
      const rows = tracks.filter((r) => r.mapId === map.mapId);
      for (const [j, team] of [...new Set(rows.map((r) => r.team))].entries()) {
        total++;
        const q = { team, layer: "living" };
        const g = old.summarize(
          original.filter((r) => r.mapId === map.mapId),
          q,
        )(0);
        const { observed, requested } = g;
        const rate = ((100 * observed) / requested).toFixed(2);
        {
          const stats = (r) => {
            const {
              events,
              fresh,
              alive,
              bounded,
              health,
              dead,
              unknown,
              conflicts,
              sampleCount,
              count,
              cellCount,
              requested,
              observed,
              excluded,
              gaps,
              expected,
            } = r;
            if (
              observed > requested ||
              fresh > events ||
              (observed > 0 &&
                Math.abs(r.density.reduce((a, d) => a + d[2], 0) - 1) > 1e-6)
            )
              throw Error("Invalid exposure");
            return {
              events,
              fresh,
              alive,
              bounded,
              health,
              dead,
              unknown,
              conflicts,
              sampleCount,
              count,
              cellCount,
              requested,
              observed,
              excluded,
              gaps,
              expected,
            };
          };
          const actions = {};
          for (const metric of [
            "observations",
            "kills",
            "deaths",
            "casts",
            "plants",
            "visits",
            "occupancy",
          ]) {
            const r = summarize(rows, { ...q, metric })(0);
            actions[metric] = [r.count, r.eligibleActions];
          }
          const after = summarize(rows, q)(0);
          const windows = [100, 250, 500, 1000].map(
            (ms) => stats(summarize(rows, q, ms)(0)).observed,
          );
          if (process.argv[2])
            console.log(
              JSON.stringify({
                scanned,
                i,
                j,
                rate,
                before: stats(g),
                after: stats(after),
                actions,
                windows,
              }),
            );
          const key = map.name + " " + map.patch;
          const entry = coverage.get(key) ?? {
            teams: 0,
            events: 0,
            xy: 0,
            alive: 0,
            health: 0,
            unknown: 0,
            excluded: 0,
            before: 0,
            seconds: 0,
            requested: 0,
            actions: 0,
            placed: 0,
          };
          entry.teams++;
          for (const k of [
            "events",
            "alive",
            "health",
            "unknown",
            "excluded",
            "requested",
          ])
            entry[k] += after[k];
          entry.xy += after.fresh;
          entry.before += g.observed;
          entry.seconds += after.observed;
          for (const k of ["kills", "deaths", "casts", "plants"]) {
            if (actions[k][0] > actions[k][1]) throw Error("Action count");
            entry.placed += actions[k][0];
            entry.actions += actions[k][1];
          }
          for (const side of ["attacker", "defender"]) {
            const a = summarize(rows, { ...q, side })(0);
            stats(a);
            if (a.requested > after.requested + 1e-5)
              throw Error("Side mismatch");
          }
          const withBuy = summarize(rows, { ...q, includeBuy: true })(0);
          if (
            withBuy.requested < after.requested - 1e-5 ||
            withBuy.observed < after.observed - 1e-5
          )
            throw Error("Buy mismatch");
          coverage.set(key, entry);
        }
      }
    }
  }
  permission();
  const totals = {};
  const maps = new Map();
  for (const [key, value] of coverage) {
    const name = key.split(" ")[0];
    const line = maps.get(name) ?? { patches: [], teams: 0 };
    line.patches.push(key.slice(name.length + 1));
    line.teams += value.teams;
    maps.set(name, line);
    for (const [k, v] of Object.entries(value))
      totals[k] = (totals[k] ?? 0) + v;
  }
  console.log(
    JSON.stringify({
      scanned,
      total,
      combinations: coverage.size,
      maps: Object.fromEntries(maps),
      totals,
    }),
  );
} finally {
  await server.close();
}
