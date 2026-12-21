import {
  lazy,
  Suspense,
  useState,
  useLayoutEffect,
  type ReactNode,
} from "react";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu,
  Settings,
  Maximize,
  Minimize,
} from "lucide-react";
import { ReplayMemory } from "../state/replay";
import { Activity, useUpdates } from "../../Activity";
import { PracticeProvider } from "../../Practice";
import { SelectionWorkspace } from "../selection/Selection";
import { MatchContext } from "../selection/Context";
import { AssetReport } from "../selection/Assets";
import { Context, entries, useSelection } from "../../Explorer";
import { DeviceAccess, DeviceTerms, DeviceSummary, Device } from "../../Device";
import { Consent } from "../authentication/Consent";
import { Appearance } from "../design-system/appearance";
import { Dialog } from "../design-system/controls";
import {
  destinations,
  entry,
  order,
  paths,
  useNavigation,
  type Route,
} from "../navigation/routes";
import { useHistory, History } from "../workspace/History";
import type { Session } from "../state/session";
import type { Video } from "../../Video";
const Reports = lazy(() =>
  import("../../Reports").then((m) => ({ default: m.Reports })),
);
const Views = lazy(() => import("../workspace/Views"));

export default function Participant({
  user,
  header,
}: {
  user: Session;
  header: ReactNode;
}) {
  const nav = useNavigation(),
    { path, area, title } = nav;
  const route = area === "Selection" ? "explorer" : path;
  const selection = useSelection(route),
    { scope, device: d } = selection;
  const feed = useUpdates();
  const locked = route === "lab" && !!d.reference;
  nav.locked.current = locked;
  const [panel, show] = useState<"outline" | "settings">();
  const [wide, expand] = useState(false);
  const [bookmarks, save] = useState<Record<string, Video[]>>({});
  const [briefing, remember] = useState("");
  const rows = useHistory(panel === "settings" || path === "settings/history");
  const selected = scope ? entries(scope) : [];
  const count = selected.length + d.ids.length;
  const full = !!(
    d.result?.index.full &&
    d.map &&
    d.map.participants.length === 10 &&
    d.result.index.sid === d.sid
  );
  const first = selected[0];
  const coverage = first?.coverage.features;
  const native = !!(
    user.local &&
    user.purpose === "project" &&
    first?.source === "GRID Starter" &&
    coverage?.positions === "Available" &&
    coverage?.players === "Available"
  );
  const analysis = entry(full || native, count);
  const steps: Route[] = [
    "explorer",
    "selection/matches",
    "selection/maps",
    analysis === "explorer" ? "overview" : analysis,
    "reports",
  ];
  const step =
    area === "Selection"
      ? Math.max(0, steps.indexOf(path))
      : area === "Analysis"
        ? 3
        : 4;
  nav.current.current =
    (scope?.id ?? "") + "|" + JSON.stringify(d.query ?? null);
  const identity = nav.current.current;
  useLayoutEffect(() => {
    show(undefined);
    if (path === "reports") remember(identity);
    else if (briefing !== identity) remember("");
  }, [path, identity]);
  const link = (value: Route, text?: string) => (
    <a
      key={value}
      href={"#" + value}
      aria-current={
        text === area || (!text && path === value) ? "page" : undefined
      }
      onClick={() => {
        show(undefined);
        if (path === value) requestAnimationFrame(nav.focus);
      }}
    >
      {text ?? destinations[value][1]}
    </a>
  );
  const arrow = (direction: number) => {
    const target = steps[step + direction];
    return (
      <button
        disabled={!target}
        aria-label={
          (direction === 1 ? "Next" : "Previous") +
          (target ? " · " + destinations[target][1] : "")
        }
        onClick={() => {
          if (path === target) {
            nav.focus();
            return;
          }
          location.hash = target;
        }}
      >
        {direction === 1 ? <ChevronRight /> : <ChevronLeft />}
      </button>
    );
  };
  return (
    <ReplayMemory identity={identity} shared={d.evidence.memory}>
      <PracticeProvider local={user.local && user.purpose === "project"}>
        <header className="ec-bar">
          {header}
          <button
            className="outline-open"
            aria-label="Workspace outline"
            aria-expanded={panel === "outline"}
            onClick={() => show("outline")}
          >
            <Menu />
          </button>
          <div className="match-context">
            {arrow(-1)}
            <MatchContext
              selection={selection}
              locked={!!d.reference && route === "lab"}
            />
            {arrow(1)}
          </div>
          <button
            id="history-button"
            aria-label={"Notifications · " + feed.unread + " unread"}
            aria-haspopup="dialog"
            onClick={feed.open}
          >
            <Bell />
            {feed.unread > 0 && feed.unread}
          </button>
          <button
            aria-label="Settings"
            aria-expanded={panel === "settings"}
            onClick={() => show("settings")}
          >
            <Settings />
          </button>
        </header>
        <div className={"surface" + (wide ? " expanded" : "")}>
          <nav aria-label="Workspaces" className="workflow">
            {link("explorer", "Selection")}
            {link(analysis === "explorer" ? "overview" : analysis, "Analysis")}
            {link("reports", "Coach Briefing")}
            <button
              aria-label={wide ? "Restore workspace" : "Expand workspace"}
              aria-pressed={wide}
              onClick={() => expand(!wide)}
            >
              {wide ? <Minimize /> : <Maximize />}
            </button>
          </nav>
          <header className="page-title" key={path}>
            <h1 ref={nav.heading} tabIndex={-1}>
              {title}
            </h1>
            {area !== "Settings" && path !== "findings" && link("findings")}
          </header>
          {!route.startsWith("match/") && <Context selection={selection} />}
          {locked && (
            <button
              id="exit-what-if"
              onClick={() => {
                nav.locked.current = false;
                d.exitRehearsal();
                location.hash = "match/match-replay";
              }}
            >
              Exit What-If and return to replay
            </button>
          )}
          {d.evidence.bar}
          {route !== "explorer" && !route.startsWith("match/") && (
            <DeviceSummary d={d} />
          )}
          {route === "explorer" && (
            <div className="directory-status">
              {d.busy === "connect" ? (
                <span role="status">Loading GRID directory…</span>
              ) : d.list ? (
                <span>
                  {d.list.series.length} historical series on this device
                </span>
              ) : (
                <span>
                  {d.notice || d.state} · Match summaries available separately
                </span>
              )}
              {link("data", "Manage sources")}
            </div>
          )}
          <SelectionWorkspace selection={selection} path={path} />
          {route === "data" && <AssetReport />}
          {route === "data" && <DeviceAccess d={d} />}
          {route === "settings" && (
            <>
              <Appearance />
              <p>Only your appearance preference is saved on this device.</p>
              <nav className="quick">
                {link("data")}
                {link("analysis")}
                {link("settings/legal")}
              </nav>
            </>
          )}
          {route === "settings/legal" && (
            <div className="terms">
              <DeviceTerms />
              {link("data", "Manage consent and storage")}
            </div>
          )}
          {route === "settings/reports" && (
            <section>
              <p>
                Open eligible reports or assemble a briefing from the current
                selection. Paid generation is disabled.
              </p>
              {link("reports", "Open Coach Briefing")}
            </section>
          )}
          {route === "settings/history" &&
            (rows.length ? (
              <History rows={rows} />
            ) : (
              <p>
                No eligible records. {link("settings", "Return to Settings")}
              </p>
            ))}
          {route !== "explorer" &&
            route !== "reports" &&
            (route !== "analysis" || !!d.query) &&
            !route.startsWith("settings") && (
              <Suspense fallback={<p role="status">Opening {title}…</p>}>
                <Views
                  route={route}
                  local={user.local && user.purpose === "project"}
                  selection={selection}
                  feed={feed}
                  bookmarks={bookmarks}
                  onSave={(id, items) =>
                    save((old) => ({ ...old, [id]: items }))
                  }
                />
              </Suspense>
            )}
          {route.startsWith("match/") && (
            <details>
              <summary>Selection and coverage</summary>
              <Context selection={selection} />
              <DeviceSummary d={d} />
            </details>
          )}
          {(route === "reports" || briefing === identity) && (
            <div hidden={route !== "reports"}>
              <Suspense fallback={<p role="status">Opening briefing…</p>}>
                <Reports
                  key={identity}
                  scope={scope}
                  restore={selection.setScope}
                  changed={feed.changed}
                  jobs={feed.jobs}
                  device={!!d.query}
                />
                {route === "reports" && d.query && (
                  <Device d={d} route="reports" />
                )}
              </Suspense>
            </div>
          )}
          <Activity
            selection={selection}
            feed={feed}
            active={route === "analysis"}
          />
          {feed.offline && (
            <p role="alert">
              Updates unavailable.{" "}
              <button onClick={() => feed.refresh()}>Retry updates</button>
            </p>
          )}
        </div>
        {panel && (
          <Dialog
            title={panel === "outline" ? "Workspace outline" : "Settings"}
            close={() => show(undefined)}
          >
            <nav className="ec-outline" aria-label="Destinations">
              {order
                .filter((group) =>
                  panel === "settings"
                    ? group === "Settings"
                    : group !== "Settings",
                )
                .map((group) => (
                  <div key={group}>
                    {group !== "Settings" && <h3>{group}</h3>}
                    {paths
                      .filter(
                        (p) =>
                          destinations[p][0] === group &&
                          (p !== "settings/history" || rows.length > 0),
                      )
                      .map((p) => link(p))}
                  </div>
                ))}
            </nav>
          </Dialog>
        )}
        <Consent device={d} />
      </PracticeProvider>
    </ReplayMemory>
  );
}
