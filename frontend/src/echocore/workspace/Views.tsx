import { Choice } from "../design-system/controls";
import { fragment, destinations } from "../navigation/routes";
import { lazy, Suspense } from "react";
import { Dashboard } from "../workspace/Form";
import { Device } from "../workspace/DeviceEvidence";
import { entries, type Selection } from "../selection/state";
import type { useUpdates } from "../services/updates";
import type { Route } from "../navigation/routes";
import type { Video } from "../replay/publisher";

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
  if (route === "findings")
    return (
      <Findings
        key={scope?.id}
        scope={local ? scope?.id : undefined}
        device={d}
      />
    );
  const deviceActive = !!d.ids.length && !selection.activeMatch;
  const mapIntent =
    route === "overview" ||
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
        modules[key].selected.some((m) => !selected || m.id === selected.sid),
      );
      const entry =
        module &&
        modules[module].selected.find(
          (m) => !selected || m.id === selected.sid,
        );
      if (!entry || !module) return <p>No eligible historical match.</p>;
      if (
        entry.source !== "GRID Starter" ||
        entry.coverage.features.positions !== "Available"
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
  const sections: Route[] = [
    "overview",
    "match",
    "team",
    ...(deviceActive
      ? (["opponent", "player", "agents", "economy"] as Route[])
      : []),
    "tactical/utility-analysis",
    "tactical/operator-profiler",
  ];
  const focused = sections.find((p) => p === route) ?? "overview";
  const overview = focused === "overview" || focused === "team";
  const content = scene();

  return (
    <div className="ec-analysis">
      {content}
      {mapIntent && (
        <section className="ec-detailed" aria-label="Detailed Analysis">
          <header>
            <h2>Detailed Analysis</h2>
            <Choice<string>
              label="Analysis section"
              options={Object.fromEntries(
                sections.map((p) => [
                  p,
                  p === "overview" ? "Recent form" : destinations[p][1],
                ]),
              )}
              value={focused}
              select={(p) => {
                location.hash = fragment(p as Route);
              }}
            />
          </header>
          <Suspense fallback={<p role="status">Opening details…</p>}>
            {overview && scope && (
              <Dashboard selection={selection} detail={route === "team"} />
            )}
            {deviceActive && <Device d={d} route={focused} />}
            {route === "match" &&
              local &&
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
            {scope &&
              (route === "match" ||
                (!deviceActive && detailed && route !== "team")) && (
                <Quality
                  teams={selection.catalog?.teams}
                  workspace={d}
                  key={route + scope.id}
                  scope={scope}
                  topic={topic}
                  completed={job?.completed}
                />
              )}
          </Suspense>
          <nav className="quick" aria-label="Related analysis">
            <a href="#analysis/vod">Video &amp; Highlights</a>
            <a href="#analysis/limits">Limitations</a>
          </nav>
        </section>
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
          <h3>Spatial coverage</h3>
          <p>
            Raw XY uses source units. Verified Overlay requires independent
            historical registration. Approximate overlays can differ from the
            recorded layout, including after local terrain changes. Reference
            art hides unsupported positions and density. Raw coordinates appear
            only when no approved image can be rendered. Image relief is
            decorative. Floor, wall, visibility and landing information remain
            unknown without separate evidence.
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
    </div>
  );
}
