import Intelligence from "../intelligence/Intelligence";

import { lazy, Suspense } from "react";
import { Dashboard } from "../workspace/Form";
import { Device } from "../workspace/DeviceEvidence";
import { entries, type Selection } from "../selection/state";
import type { useUpdates } from "../services/updates";
import type { Route } from "../navigation/routes";

const VideoRoom = lazy(() =>
  import("../replay/Footage").then((m) => ({ default: m.VideoRoom })),
);
const Quality = lazy(() =>
  import("../workspace/Telemetry").then((m) => ({ default: m.Quality })),
);
const LocalReview = lazy(() =>
  import("../workspace/LocalHistory").then((m) => ({ default: m.LocalReview })),
);
const DataCenter = lazy(() =>
  import("../workspace/Storage").then((m) => ({ default: m.DataCenter })),
);
const Rehearsal = lazy(() => import("./Rehearsal"));
const Findings = lazy(() => import("./Findings"));
const topics = new Map<string, string>([
  ["match/match-replay", "Match Replay"],
  ["match/major-events", "Major Events"],
  ["match/kill-moments", "Kill Moments"],
  ["match/death-analysis", "Death Analysis"],
  ["tactical/heatmaps", "Heatmaps"],
  ["tactical/utility-analysis", "Utility Analysis"],
  ["tactical/operator-profiler", "Operator Profiler"],
]);
export default function Views({
  route,
  local,
  selection,
  feed,
}: {
  route: Route;
  local: boolean;
  selection: Selection;
  feed: ReturnType<typeof useUpdates>;
}) {
  const { scope, device: d } = selection,
    topic = topics.get(route);
  const selected = !!(scope || d.query);
  const sample = scope ? entries(scope) : [];

  const job = feed.jobs.find((j) => j.scope_id === scope?.id);
  if (route === "data")
    return <DataCenter selection={selection} jobs={feed.jobs} />;
  if (route === "analysis")
    return d.query ? <Device d={d} route={route} /> : null;
  if (route === "vod") return <VideoRoom key={scope?.id} />;
  if (
    route === "lab" &&
    d.reference &&
    d.client &&
    d.confirmed &&
    d.reference.sid === d.sid &&
    d.reference.mapId === d.map?.mapId &&
    d.reference.round === d.round
  )
    return <Rehearsal device={d} />;
  if (route === "lab")
    return (
      <p>
        Choose an eligible paused observation in{" "}
        <a href="#analysis/replay">Interactive Replay</a> before exploring a
        hypothetical change. <a href="#selection">Select a match</a>
      </p>
    );
  if (!selected || (!sample.length && !d.ids.length && !d.busy))
    return (
      <p role="status">
        No eligible series in this selection.{" "}
        <a href="#selection">Choose teams</a> or{" "}
        <a href="#selection/filters">adjust the date and map filters</a>.
      </p>
    );
  const deviceActive = !!d.ids.length && !selection.activeMatch;
  const mapIntent =
    route === "overview" ||
    route === "findings" ||
    route === "match" ||
    route.startsWith("match/") ||
    route.startsWith("tactical") ||
    ["team", "player", "agents", "opponent", "economy"].includes(route);
  const detailed = [
    "team",
    "player",
    "agents",
    "opponent",
    "economy",
    "tactical/utility-analysis",
    "tactical/operator-profiler",
  ].includes(route);
  function scene() {
    if (!mapIntent) return null;
    if (
      deviceActive &&
      d.target.analysisOnly &&
      d.target.sid &&
      d.target.mapId
    ) {
      const { sid, mapId, team } = d.target;
      return (
        <section aria-label="Replay availability">
          <p>
            Showing saved observations for this map. Open the full series for
            Replay.
          </p>
          <button
            disabled={!!d.busy || !team}
            onClick={() =>
              void selection.openGame({
                team: "device:" + team,
                sid,
                mapId,
                replay: true,
              })
            }
          >
            Load selected Replay
          </button>
        </section>
      );
    }
    if (deviceActive) return <Device d={d} route="match/match-replay" />;
    if (scope) {
      const selected = selection.activeMatch;
      const team =
        selected?.team ??
        scope.request.teams.find((id) =>
          Object.values(scope.teams[id]?.modules ?? {}).some(
            (m) => m.selected.length,
          ),
        ) ??
        scope.request.teams[0];
      const modules = scope.teams[team]?.modules;
      const module = Object.keys(modules ?? {}).find((key) =>
        modules[key].selected.some(
          (m) =>
            !selected ||
            (m.id === selected.sid &&
              (!selected.mapId ||
                !m.maps?.length ||
                m.maps.some((game) => game.id === selected.mapId))),
        ),
      );
      const entry =
        module &&
        modules[module].selected.find(
          (m) => !selected || m.id === selected.sid,
        );
      if (!entry || !module) return <p>No eligible historical match.</p>;
      if (
        entry.source !== "GRID Starter" ||
        (!local && entry.coverage.features.positions !== "Available")
      )
        return null;
      const mapId = selected?.mapId ?? entry.maps?.[0]?.id;
      if (
        selected?.mapId &&
        entry.maps?.length &&
        !entry.maps.some((m) => m.id === mapId)
      )
        return <p role="alert">The selected map is no longer in this match.</p>;
      const initial =
        mapId && selected?.round && (selected.eventId || selected.index != null)
          ? { ...selected, mapId, round: selected.round }
          : undefined;
      return (
        <Quality
          key={JSON.stringify([
            scope.id,
            team,
            module,
            entry.id,
            mapId,
            d.evidence.visitNumber,
          ])}
          scope={scope}
          topic={topic}
          workspace={d}
          completed={job?.completed}
          active={{
            scope,
            team,
            module,
            entry,
            mapId,
            initial,
            round: selected?.round,
            restore: () => selection.activate(selected),
            apply: (link) => selection.activate({ team, ...link }),
            choose: (mapId, round) =>
              selection.activate({ team, sid: entry.id, mapId, round }),
          }}
        />
      );
    }
  }
  const focused = detailed ? route : "overview";
  const summaryOnly =
    scope &&
    !deviceActive &&
    !(
      local &&
      sample.some(
        (m) =>
          m.source === "GRID Starter" &&
          (!selection.activeMatch || selection.activeMatch.sid === m.id),
      )
    );
  const reference =
    !!summaryOnly || (!!d.query && !!selection.activeMatch && !!scope);
  return (
    <div className="ec-analysis">
      {scene()}
      {mapIntent && (
        <Intelligence
          route={focused}
          selection={selection}
          reference={reference}
          summary={
            summaryOnly
              ? (detail) => <Dashboard selection={selection} detail={detail} />
              : undefined
          }
        >
          {(category) => (
            <Suspense fallback={<p role="status">Opening source reports…</p>}>
              {deviceActive && <Device d={d} route={category} />}
              {scope && !summaryOnly && (
                <Dashboard selection={selection} detail={category === "team"} />
              )}
              {!reference && (local || deviceActive) && (
                <Findings
                  key={scope?.id}
                  scope={local ? scope?.id : undefined}
                  device={d}
                />
              )}
              {local &&
                scope &&
                sample.some((m) => m.source === "GRID Starter") && (
                  <LocalReview
                    workspace={d}
                    key={scope.id}
                    matches={sample
                      .filter((m) => m.source === "GRID Starter")
                      .map((m) => ({
                        id: m.id,
                        version: m.version,
                        date: m.date,
                        event: m.event ?? "",
                        label: m.names.join(" vs "),
                      }))}
                  />
                )}
              {scope && !deviceActive && (
                <Quality
                  teams={selection.catalog?.teams}
                  workspace={d}
                  key={category + scope.id}
                  scope={scope}
                  topic={topics.get(category)}
                  completed={job?.completed}
                />
              )}
            </Suspense>
          )}
        </Intelligence>
      )}
      {route === "limits" && scope && (
        <Quality
          teams={selection.catalog?.teams}
          workspace={d}
          scope={scope}
          completed={job?.completed}
        />
      )}
      {route === "limits" && (
        <section>
          <h3>Team Kill Rate</h3>
          <p>Utility follow-up 1.0 counts a cast once per window when a team kill follows it within 3, 5 or 10 seconds. Each window requires complete continuous evidence or a verified natural round end. Interrupted windows remain unknown. Several casts may share a kill. Timing alone cannot establish impact.</p>
          <h3>Spatial coverage</h3>
          <p>
            Replay uses the first eligible map projection. Verified Overlay
            requires independent historical registration. Approximate placement
            can differ from the recorded layout. Lotus 11.00 reuses the reviewed
            12.05 transition on catalog 13.11.00.6022148. Estimated placement
            has lower confidence, including on Corrode 12.02 and 12.04 after
            route changes. Neither establishes historical alignment. Raw XY
            preserves positions in source units when artwork cannot place them
            safely. Relief is decorative. Floor, wall, visibility and landing
            information remain unknown without separate evidence.
          </p>
          <p>
            Gaps and life boundaries interrupt movement. Transitions connect
            observations in time only. Estimated exposure is bounded by life and
            sampling windows. A reliable wall mask confines heat to reachable
            areas. When walls are unverified, heat can spread through them.
            Raw XY shows direct positions. Shading adds no observations.
            Empty space cannot establish inactivity. Round rates
            require complete comparable coverage.
          </p>
        </section>
      )}
      {route === "limits" && d.list && <Device d={d} route="data" />}
    </div>
  );
}
