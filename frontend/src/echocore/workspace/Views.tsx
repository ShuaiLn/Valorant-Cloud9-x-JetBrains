import { lazy } from "react";
import { Dashboard } from "../../Dashboard";
import { Device } from "../../Device";
import { entries, type Selection } from "../../Explorer";
import type { useUpdates } from "../../Activity";
import type { Route } from "../navigation/routes";
import type { Video } from "../../Video";

const VideoRoom = lazy(() =>
  import("../../Video").then((m) => ({ default: m.VideoRoom })),
);
const Quality = lazy(() =>
  import("../../Quality").then((m) => ({ default: m.Quality })),
);
const LocalReview = lazy(() =>
  import("../../History").then((m) => ({ default: m.LocalReview })),
);
const DataCenter = lazy(() =>
  import("../../DataCenter").then((m) => ({ default: m.DataCenter })),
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
  bookmarks,
  onSave,
}: {
  route: Route;
  local: boolean;
  selection: Selection;
  feed: ReturnType<typeof useUpdates>;
  bookmarks: Record<string, Video[]>;
  onSave: (sid: string, items: Video[]) => void;
}) {
  const { scope, device: d } = selection,
    topic = topics.get(route);
  const selected = !!(scope || d.query);
  const sample = scope ? entries(scope) : [];
  const inspect = !!topic || route === "tactical" || route === "limits";
  const job = feed.jobs.find((j) => j.scope_id === scope?.id);
  if (route === "data")
    return <DataCenter selection={selection} jobs={feed.jobs} />;
  if (route === "analysis")
    return d.query ? <Device d={d} route={route} /> : null;
  if (route === "vod")
    return (
      <VideoRoom
        key={scope?.id}
        scope={scope}
        bookmarks={bookmarks}
        onSave={onSave}
      />
    );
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
        <a href="#match/match-replay">Interactive Replay</a> before exploring a
        hypothetical change. <a href="#explorer">Select a match</a>
      </p>
    );
  if (!selected || (!sample.length && !d.ids.length && !d.busy))
    return (
      <p role="status">
        No eligible series in this selection.{" "}
        <a href="#explorer">Choose teams</a> or{" "}
        <a href="#selection/filters">adjust the date and map filters</a>.
      </p>
    );
  if (route === "findings")
    return (
      <Findings
        key={scope?.id}
        scope={local ? scope?.id : undefined}
        device={d}
      />
    );
  if (
    (route.startsWith("match/") ||
      route === "tactical/heatmaps" ||
      route === "tactical") &&
    (topic || route === "tactical")
  ) {
    if (d.ids.length && !selection.activeMatch)
      return <Device d={d} route={route} />;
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
        modules[key].selected.some((m) => !selected || m.id === selected.sid),
      );
      const entry =
        module &&
        modules[module].selected.find(
          (m) => !selected || m.id === selected.sid,
        );
      if (!entry || !module) return <p>No eligible historical match.</p>;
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
  const overview = route === "overview" || route === "team";
  return (
    <>
      {overview && scope && (
        <Dashboard selection={selection} detail={route === "team"} />
      )}
      {route === "overview" && (
        <nav className="quick">
          <a href="#vod">Video &amp; Highlights · Bookmarks</a>
          <a href="#match/major-events">Major Events</a>
        </nav>
      )}
      {d.ids.length > 0 && route !== "limits" && <Device d={d} route={route} />}
      {route === "match" && (
        <>
          {local && scope && (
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
          <nav className="quick">
            <a href="#match/match-replay">Interactive Replay</a>
            <a href="#match/major-events">Major Events</a>
            <a href="#match/kill-moments">Kill Moments</a>
            <a href="#match/death-analysis">Death Analysis</a>
          </nav>
        </>
      )}
      {inspect && scope && (
        <Quality
          workspace={d}
          key={route + scope.id}
          scope={scope}
          topic={topic}
          completed={job?.completed}
        />
      )}
      {route === "limits" && (
        <section>
          <h3>Spatial coverage</h3>
          <p>
            Raw XY uses source units. Verified Overlay requires independent
            historical registration. Approximate artwork is optional and may
            differ from the recorded layout. Image relief is decorative. Floor,
            wall, visibility and landing information remain unknown without
            separate evidence.
          </p>
          <p>
            Gaps and life boundaries interrupt movement. Transitions connect
            observations in time only. Estimated exposure is bounded by life and
            sampling windows. Smoothing can cross gaps and unverified
            boundaries. Empty space cannot establish inactivity. Round rates
            require complete comparable coverage.
          </p>
        </section>
      )}
      {route === "limits" && d.list && <Device d={d} route="data" />}
      {!overview && !inspect && route !== "match" && !d.ids.length && (
        <p>
          This section needs eligible event data.{" "}
          <a href="#overview">Review the match summary</a> or{" "}
          <a href="#data">check source permissions</a>.
        </p>
      )}
    </>
  );
}
