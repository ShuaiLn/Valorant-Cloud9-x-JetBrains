import {
  useRef,
  lazy,
  Suspense,
  useState,
  useLayoutEffect,
  type ReactNode,
} from "react";
import { Bell, Menu, Settings } from "lucide-react";
import { ReplayMemory } from "../state/replay";
import { Activity } from "../services/Notifications";
import { useUpdates } from "../services/updates";
import { PracticeProvider } from "../state/practice";
import { SelectionWorkspace } from "../selection/Selection";
import { MatchContext } from "../selection/Context";
import { AssetReport } from "../selection/Assets";
import { entries, useSelection } from "../selection/state";
import { DeviceAccess, DeviceTerms } from "../authentication/Grant";
import { Device } from "../workspace/DeviceEvidence";
import { Consent } from "../authentication/Consent";
import { Dialog } from "../design-system/controls";
import {
  fragment,
  destinations,
  entry,
  order,
  paths,
  useNavigation,
  type Route,
} from "../navigation/routes";
import { useHistory, History } from "../workspace/History";
import type { Session } from "../state/session";
import type { Video } from "../replay/publisher";
const Reports = lazy(() =>
  import("../workspace/Briefing").then((m) => ({ default: m.Reports })),
);
const Views = lazy(() => import("../workspace/Views"));

export default function Participant({
  user,
  header,
  account,
}: {
  user: Session;
  header: ReactNode;
  account: ReactNode;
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
  const dock = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (panel !== "outline") return;
    const outside = (e: Event) => {
      if (!dock.current?.contains(e.target as Node)) show(undefined);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        show(undefined);
        menu.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [panel]);
  const [expanded, expand] = useState<string>();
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
      href={"#" + fragment(value)}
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
  const outline = (
    <nav className="ec-tree" aria-label="Workspaces">
      {order
        .filter((group) => group !== "Settings")
        .map((group) => {
          const target =
            group === "Selection"
              ? "explorer"
              : group === "Analysis"
                ? analysis === "explorer"
                  ? "overview"
                  : analysis
                : "reports";
          const children = paths.filter(
            (p) =>
              destinations[p][0] === group &&
              p !== "match" &&
              (p !== "lab" || !!d.reference),
          );
          return (
            <div key={group}>
              <div className="ec-tree-line">
                {link(target, group)}
                {children.length > 1 && (
                  <button
                    aria-label={group + " sections"}
                    aria-expanded={expanded === group}
                    onClick={() =>
                      expand(expanded === group ? undefined : group)
                    }
                  >
                    ⌄
                  </button>
                )}
              </div>
              {expanded === group && (
                <div className="ec-tree-items">
                  {children.map((p) => link(p))}
                </div>
              )}
            </div>
          );
        })}
    </nav>
  );
  const scoreboard =
    count > 0 && (area === "Analysis" || area === "Coach Briefing");
  return (
    <ReplayMemory identity={identity} shared={d.evidence.memory}>
      <PracticeProvider local={user.local && user.purpose === "project"}>
        <div className="ec-corner">
          {header}
          <div ref={dock}>
            <button
              data-glass="control"
              className="outline-open"
              aria-label="Workspace outline"
              aria-expanded={panel === "outline"}
              ref={menu}
              onClick={() => show(panel === "outline" ? undefined : "outline")}
            >
              <Menu />
            </button>
            {panel === "outline" && (
              <div className="ec-dock" data-glass="control">
                {outline}
              </div>
            )}
          </div>
        </div>
        {scoreboard && <MatchContext selection={selection} locked={locked} />}
        <div className="ec-tools">
          <button
            data-glass="control"
            id="history-button"
            aria-label={"Notifications · " + feed.unread + " unread"}
            aria-haspopup="dialog"
            onClick={feed.open}
          >
            <Bell />
            {feed.unread > 0 && feed.unread}
          </button>
          <button
            data-glass="control"
            aria-label="Settings"
            aria-expanded={panel === "settings"}
            onClick={() => show("settings")}
          >
            <Settings />
          </button>
        </div>
        <div className="surface" data-score={scoreboard}>
          <header className="page-title" key={path}>
            <h1
              ref={nav.heading}
              tabIndex={-1}
              className={
                area === "Analysis" && scoreboard ? "sr-only" : undefined
              }
            >
              {title}
            </h1>
            {area === "Analysis" && count > 1 && !locked && (
              <button
                className="ec-scope"
                onClick={() =>
                  selection.edit(
                    selection.activeMatch?.team ??
                      scope?.request.teams[0] ??
                      d.query?.teams[0],
                  )
                }
              >
                Selection · {count} series
              </button>
            )}
          </header>

          {locked && (
            <button
              id="exit-what-if"
              onClick={() => {
                nav.locked.current = false;
                d.exitRehearsal();
                location.hash = "analysis/replay";
              }}
            >
              Exit What-If and return to replay
            </button>
          )}
          {d.evidence.bar}
          <SelectionWorkspace selection={selection} path={path} />
          {route === "data" && <AssetReport />}
          {route === "data" && <DeviceAccess d={d} />}
          {route === "settings" && (
            <>
              {account}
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
              <div
                inert={d.busy === "switch" || d.busy === "prepare"}
                aria-busy={d.busy === "switch"}
              >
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
              </div>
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
        {panel === "settings" && (
          <Dialog title="Settings" close={() => show(undefined)}>
            {account}
            <nav className="ec-outline" aria-label="Settings sections">
              {paths
                .filter(
                  (p) =>
                    destinations[p][0] === "Settings" &&
                    p !== "settings" &&
                    (p !== "settings/history" || rows.length > 0),
                )
                .map((p) => link(p))}
            </nav>
          </Dialog>
        )}
        <Consent device={d} />
      </PracticeProvider>
    </ReplayMemory>
  );
}
