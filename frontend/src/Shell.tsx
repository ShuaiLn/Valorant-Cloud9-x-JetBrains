import { PracticeProvider } from "./Practice";
import { VideoRoom, type Video } from "./Video";
import { Dashboard } from "./Dashboard";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Users,
  ChartNoAxesCombined,
  UserRound,
  Map,
  Film,
  Layers,
  Coins,
  Swords,
  FileText,
  Database,
  ListChecks,
  Menu,
  ChevronRight,
  MonitorPlay,
  Bell,
  type LucideIcon,
} from "lucide-react";
import { Feedback } from "./Access";
import { Activity, useUpdates } from "./Activity";
import { Probe } from "./Probe";
import { Quality } from "./Quality";
import { DataCenter } from "./DataCenter";
import { LocalReview } from "./History";
import { entries } from "./Explorer";
import { Device, DeviceSummary } from "./Device";
import { lazy, Suspense } from "react";
const Lab = lazy(() => import("./Lab"));
const Reports = lazy(() =>
  import("./Reports").then((m) => ({ default: m.Reports })),
);

const groups: [string, [string, string, LucideIcon][]][] = [
  [
    "Scouting",
    [
      ["overview", "Overview", LayoutDashboard],
      ["explorer", "Team Explorer", Users],
      ["team", "Team Intelligence", ChartNoAxesCombined],
      ["match", "Match Center", MonitorPlay],
      ["vod", "VOD & Highlights", Film],
    ],
  ],
  [
    "Workspace",
    [
      ["data", "Data Center", Database],
      ["analysis", "Analysis Manager", ListChecks],
    ],
  ],
  [
    "Intelligence",
    [
      ["player", "Player Intelligence", UserRound],
      ["tactical", "Tactical Map", Map],
      ["economy", "Economy", Coins],
      ["agents", "Agent Composition", Layers],
      ["opponent", "Opponent Intelligence", Swords],
      ["lab", "What-If Lab", ChartNoAxesCombined],
      ["reports", "AI Reports", FileText],
    ],
  ],
];
const areas = groups.flatMap(([, items]) => items);
const sub: Record<string, string[]> = {
  tactical: ["Heatmaps", "Utility Analysis", "Operator Profiler"],
  match: ["Match Replay", "Major Events", "Kill Moments", "Death Analysis"],
};
export function Table({
  label,
  columns,
  children,
}: {
  label: string;
  columns: string[];
  children: ReactNode;
}) {
  return (
    <div role="region" tabIndex={0} aria-label={label} className="scroll">
      <table>
        <thead>
          <tr>
            {columns.map((x) => (
              <th scope="col" key={x}>
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
export function Plot({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="panel chart" aria-label={title}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
import { useSelection, Context, Explorer } from "./Explorer";
function current() {
  return location.hash.slice(1) || "overview";
}
export function Shell({ local }: { local: boolean }) {
  const [route, set] = useState(current),
    [open, show] = useState(false);
  const [diagnostic, inspect] = useState(false);
  const [bookmarks, save] = useState<Record<string, Video[]>>({});
  const heading = useRef<HTMLHeadingElement>(null),
    menu = useRef<HTMLButtonElement>(null);
  const feed = useUpdates(),
    selection = useSelection(route);
  const d = selection.device;
  const [parent, detail] = route.split("/");
  const area = areas.find(([id]) => id === parent);
  const topic =
    detail &&
    sub[parent]?.find(
      (label) => label.toLowerCase().replaceAll(" ", "-") === detail,
    );
  const title = (detail ? topic : area?.[1]) || "Page unavailable";
  useEffect(() => {
    const change = () => {
      set(current());
      show(false);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title = title + " · Match Room";
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return () => {
      document.title = "Match Room";
    };
  }, [route, title]);
  return (
    <PracticeProvider local={local}>
      <div className="workspace">
        <div
          className="rail"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              show(false);
              menu.current?.focus();
            }
          }}
        >
          <button
            className="menu"
            ref={menu}
            aria-expanded={open}
            aria-controls="areas"
            onClick={() => show(!open)}
          >
            <Menu /> Navigation
          </button>
          <nav
            aria-label="Workspace"
            id="areas"
            className={open ? "expanded" : ""}
          >
            {groups.map(([group, items]) => (
              <div key={group}>
                <small className="eyebrow">{group}</small>
                {items.map(([id, label, Icon]) => (
                  <a
                    key={id}
                    href={"#" + id}
                    aria-current={route === id ? "page" : undefined}
                    onClick={() => {
                      show(false);
                      if (route === id) heading.current?.focus();
                    }}
                  >
                    <Icon />
                    {label}
                  </a>
                ))}
                {group === "Workspace" && (
                  <button
                    onClick={() =>
                      document.getElementById("notice-trigger")?.click()
                    }
                  >
                    <Bell />
                    Notifications <strong>{feed.unread}</strong>
                  </button>
                )}
              </div>
            ))}
          </nav>
        </div>
        <div className="content">
          <header className="page-title">
            <div>
              <small className="eyebrow">
                VALORANT / {local ? "Local" : "Preview"}
              </small>
              <h1 ref={heading} tabIndex={-1}>
                {title}
              </h1>
            </div>
            <a className="action" href="#explorer">
              Select teams <ChevronRight />
            </a>
          </header>
          <Context selection={selection} />
          {route !== "explorer" && <DeviceSummary d={d} />}
          {route === "vod" && (
            <VideoRoom
              key={selection.scope?.id}
              scope={selection.scope}
              bookmarks={bookmarks}
              onSave={(sid, items) => save((old) => ({ ...old, [sid]: items }))}
            />
          )}
          <div hidden={route !== "explorer"}>
            <Explorer selection={selection} />
          </div>
          {sub[parent] && (
            <nav className="topics" aria-label={area?.[1]}>
              {sub[parent].map((label) => (
                <a
                  href={
                    "#" +
                    parent +
                    "/" +
                    label.toLowerCase().replaceAll(" ", "-")
                  }
                  key={label}
                >
                  {label}
                </a>
              ))}
            </nav>
          )}
          {(route === "overview" || route === "team") &&
            (selection.scope || !d.query) && (
              <Dashboard selection={selection} detail={route === "team"} />
            )}
          {([
            "economy",
            "player",
            "agents",
            "opponent",
            "match",
            "analysis",
          ].includes(parent) ||
            parent === "tactical" ||
            (["team", "overview"].includes(route) && d.ids.length > 0)) && (
            <Device d={d} route={route} />
          )}
          {route === "match" && local && selection.scope && (
            <LocalReview
              workspace={d}
              key={selection.scope.id}
              matches={entries(selection.scope)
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
          {route === "match" && (
            <p>
              <a href="#match/match-replay">Open on-device replay</a>
            </p>
          )}
          {(parent === "tactical" ||
            topic === "Match Replay" ||
            topic === "Major Events" ||
            topic === "Kill Moments" ||
            topic === "Death Analysis") &&
            (selection.scope ? (
              <Quality
                workspace={d}
                key={route + selection.scope.id}
                scope={selection.scope}
                topic={topic}
                completed={
                  feed.jobs.find((j) => j.scope_id === selection.scope?.id)
                    ?.completed
                }
              />
            ) : d.query ? null : (
              <Feedback>
                Select a historical sample in{" "}
                <a href="#explorer">Team Explorer</a>.
              </Feedback>
            ))}
          {route === "data" && (
            <DataCenter selection={selection} jobs={feed.jobs} />
          )}
          {route === "lab" && (
            <Suspense fallback={<p role="status">Opening lab…</p>}>
              <Lab
                device={d}
                scope={selection.scope?.id}
                jobs={feed.jobs}
                refresh={feed.changed}
              />
            </Suspense>
          )}
          {route === "reports" && (
            <>
              <Suspense fallback={<p role="status">Opening reports…</p>}>
                <Reports
                  restore={selection.setScope}
                  changed={feed.changed}
                  key={selection.scope?.id}
                  scope={selection.scope}
                  jobs={feed.jobs}
                  device={!!d.query}
                />
              </Suspense>
              {d.query && <Device d={d} route={route} />}
            </>
          )}
          <Activity
            selection={selection}
            feed={feed}
            active={route === "analysis"}
          />
          {route === "analysis" && (
            <details
              className="panel"
              onToggle={(e) => inspect(e.currentTarget.open)}
            >
              <summary>Diagnostics · Reference workload</summary>
              {diagnostic && <Probe feed={feed} />}
            </details>
          )}
          {![
            "overview",
            "reports",
            "lab",
            "economy",
            "player",
            "agents",
            "opponent",
            "team",
            "vod",
            "explorer",
            "data",
            "analysis",
            "match",
            "tactical",
            "tactical/heatmaps",
            "tactical/utility-analysis",
            "tactical/operator-profiler",
            "match/match-replay",
            "match/major-events",
            "match/kill-moments",
            "match/death-analysis",
          ].includes(route) && (
            <Feedback>
              {title === "Page unavailable"
                ? "Unknown destination."
                : "This view is not available yet."}{" "}
              <a href="#overview">Back to Overview</a>
            </Feedback>
          )}
        </div>
      </div>
    </PracticeProvider>
  );
}
