// Run the production decoder once per pinned input. Store aggregate results privately.
import { createServer } from "vite";
import { execFileSync } from "node:child_process";
execFileSync(
  "D:/envs/env/Scripts/python.exe",
  ["-B", "-c", "from backend.config import require_starter; require_starter()"],
  { stdio: "ignore" },
);
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const root = "D:/ValorantIntelligenceData";
const server = await createServer({
  root: resolve("frontend"),
  server: { middlewareMode: true, watch: null },
  appType: "custom",
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { decode, csv } = await server.ssrLoadModule("/src/device-index.ts");
  const { directoryMaps } = await server.ssrLoadModule("/src/device-scope.ts");
  const { Profile, buildTrack, summarize } = await server.ssrLoadModule(
    "/src/device-tactics.ts",
  );
  const { ordered } = await server.ssrLoadModule("/src/moments.ts");
  const read = (name) => JSON.parse(readFileSync(root + "/" + name, "utf8"));
  const index = read("manifests/af2355877299e99b27e247951415e6fb5a40fc82.json");
  const input = read("benchmarks/scope-sampling.json");
  const games = csv(
    readFileSync(root + "/metadata/" + index["meta/games.csv"].sha + ".csv"),
  );
  const roster = csv(
    readFileSync(root + "/metadata/" + index["meta/rosters.csv"].sha + ".csv"),
  );
  const first = input[0];
  const peer =
    input.find((r) => r.sid !== first.sid && r.patch === first.patch) ??
    input.find((r) => r.sid !== first.sid);
  const results = [];
  for (const row of [first, peer]) {
    const sid = row.sid;
    const eligible = games.filter(
      (g) =>
        g.series_id === sid &&
        g.finished === "True" &&
        g.session_valid === "True" &&
        g.winner_team_id,
    );
    const map = directoryMaps(eligible, roster)
      .get(sid)
      .find((m) => m.mapId === row.game);
    const tracks = [],
      old = new Map(map.participants.map((p) => [p.id, new Profile()]));
    const raw = readFileSync(
      root +
        "/compressed/grid/" +
        index["val/events_" + sid + "_grid.jsonl.zst"].sha +
        ".zst",
    );
    let oldMs = 0,
      newMs = 0;
    const start = performance.now();
    await decode(
      raw,
      eligible,
      async (r) => {
        if (r.mapId !== row.game) return;
        const rows = ordered(r);
        const a = performance.now();
        for (const [id, profile] of old) profile.add(rows, r.roundId, id);
        oldMs += performance.now() - a;
        const b = performance.now();
        tracks.push(...buildTrack(map, r.roundId, rows));
        newMs += performance.now() - b;
      },
      () => {},
    );
    const decoded = performance.now() - start;
    for (const [pid, p] of old) {
      const baseline = p.page(0);
      const oldBins = new Set();
      for (let i = 0; i < baseline.sampleCount; i += 20)
        for (const point of p.page(i).samples)
          oldBins.add(
            [Math.floor(point.x / 500), Math.floor(point.y / 500)].join(","),
          );
      const windows = [];
      for (const step of [1000, 500, 250, 100]) {
        const start = performance.now();
        const g = summarize(tracks, { pid, layer: "living" }, step)(0);
        const {
          count,
          events,
          fresh,
          alive,
          bounded,
          dead,
          unknown,
          observed,
          requested,
          conflicts,
          sampleCount,
          cellCount,
          density,
        } = g;
        if (
          Math.abs(density.reduce((a, b) => a + b[2], 0) - 1) > 1e-6 ||
          observed > requested ||
          density.some(([x, y]) => x % 200 || y % 200)
        )
          throw Error("Density mismatch");
        windows.push({
          step,
          ms: performance.now() - start,
          count,
          events,
          fresh,
          alive,
          bounded,
          dead,
          unknown,
          observed,
          requested,
          conflicts,
          sampleCount,
          cellCount,
        });
      }
      results.push({
        pid,
        sid,
        decoded,
        oldMs,
        newMs,
        baseline: baseline.observed,
        bins: oldBins.size,
        windows,
      });
    }
  }
  const path = "benchmarks/scope-windows.json";
  writeFileSync(root + "/" + path, JSON.stringify(results));
  const match = results.find(
    (r) => r.sid === first.sid && Math.abs(r.baseline - 53) < 0.005,
  );
  console.log(
    results.length,
    match
      ? { ...match, pid: undefined, sid: undefined }
      : results.map((x) => x.baseline),
  );
} finally {
  await server.close();
}
