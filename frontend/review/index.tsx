import { Memory, sketch } from "./memory";
import { useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu,
  Settings,
} from "lucide-react";
import { Appearance, Brand } from "../src/echocore/design-system/appearance";
import { Cue, Dialog, Evidence } from "../src/echocore/design-system/controls";
import {
  book,
  outline,
  sheets,
  states,
  recover,
  type Sheet,
  type Phase,
} from "./book";
import { events, Film } from "./plane";
import {
  Analysis,
  DocumentPage,
  Teams,
  EvidencePage,
  Preferences,
} from "./sheets";
import "./review.css";

function getSheet() {
  const key = location.hash.slice(1) as Sheet;
  return sheets.includes(key) ? key : "signIn";
}
type ReturnPoint = {
  id: Sheet;
  offset: number;
  focus: number;
  phase: Phase;
  fields: [string, boolean][];
};
const controls = "button,input,select,textarea,summary";
function elements() {
  return Array.from(document.querySelectorAll<HTMLElement>(controls));
}
function fields() {
  return Array.from(
    document.querySelectorAll<HTMLInputElement>("main input,main textarea"),
  );
}
function Book() {
  const memory = useRef(sketch());
  const [id, set] = useState(getSheet),
    [phase, show] = useState<Phase>("ready");
  const [popup, open] = useState<"inspect" | "outline" | "review" | null>(null);
  const stack = useRef<ReturnPoint[]>([]),
    restore = useRef<ReturnPoint | null>(null);
  const [title, layout, primary, target, secondary, alternate, branch] =
    book[id];
  const entry = layout === "entry",
    management = layout === "admin",
    film = layout === "film";
  const allowed = phase !== "denied" && phase !== "empty";
  const active = popup === "inspect" || phase === "interactive";
  function close() {
    open(null);
    if (phase === "interactive") show("ready");
  }
  function remember() {
    stack.current.push({
      id,
      phase: phase === "interactive" ? "ready" : phase,
      offset: scrollY,
      focus: elements().findIndex((el) => el === document.activeElement),
      fields: fields().map((n) => [n.value, n.checked]),
    });
  }
  function go(key: Sheet) {
    if (key === id) {
      close();
      show("ready");
      return;
    }
    if (key === "signIn" || phase === "denied") {
      stack.current = [];
      memory.current = sketch();
    } else remember();
    if (key === "edit" && id !== "simulation") memory.current.delay = "0";
    history.replaceState(null, "", "#" + key);
    set(key);
    open(null);
    show("ready");
  }
  function back() {
    const point = stack.current.pop();
    if (!point) {
      go(recover[layout]);
      return;
    }
    restore.current = point;
    set(point.id);
    show(point.phase);
    open(null);
    history.replaceState(null, "", "#" + point.id);
  }
  useLayoutEffect(() => {
    document.title = title + " · EchoCore";
    const point = restore.current;
    restore.current = null;
    if (point) {
      fields().forEach((el, i) => {
        if (point.fields[i]) {
          el.value = point.fields[i][0];
          el.checked = point.fields[i][1];
        }
      });
      elements()[point.focus]?.focus({ preventScroll: true });
    } else
      document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    scrollTo(0, point?.offset ?? 0);
  }, [id]);
  useLayoutEffect(() => {
    const reset = () => {
      set(getSheet());
      show("ready");
      open(null);
      stack.current = [];
    };
    const update = (event: Event) => {
      const [sheet, next] = (event as CustomEvent).detail;
      if (!sheets.includes(sheet) || !states.includes(next)) return;
      if (next === "denied") {
        memory.current = sketch();
        stack.current = [];
      }
      set(sheet);
      show(next);
      open(null);
    };
    addEventListener("drawing", update);
    addEventListener("hashchange", reset);
    return () => {
      removeEventListener("hashchange", reset);
      removeEventListener("drawing", update);
    };
  }, []);
  const inspect = () => open("inspect"),
    actions = { id, go, inspect };
  const bar = (
    <div className="actions line">
      <button
        className="primary"
        data-action="primary"
        onClick={() => go(target)}
      >
        {primary} <ArrowRight size={17} />
      </button>
      <button data-action="secondary" onClick={() => go(alternate)}>
        {secondary}
      </button>
    </div>
  );
  return (
    <Memory.Provider value={memory.current}>
      <header>
        <div className="line lockup">
          {!entry && !management && (
            <button
              aria-label="Workspace outline"
              onClick={() => open("outline")}
            >
              <Menu />
            </button>
          )}
          <Brand />
        </div>
        {!entry && !management && allowed && (
          <div className="line context">
            <button aria-label="Previous workspace" onClick={back}>
              <ChevronLeft />
            </button>
            <b>
              {layout === "teams"
                ? "Selection"
                : layout === "document"
                  ? "Coach Briefing"
                  : "Analysis"}
            </b>
            <button
              aria-label="Next workspace"
              onClick={() =>
                go(
                  layout === "teams"
                    ? "summary"
                    : layout === "document"
                      ? "matches"
                      : "briefing",
                )
              }
            >
              <ChevronRight />
            </button>
          </div>
        )}
        <div className="line tools">
          <Appearance />
          {!entry && !management && allowed && (
            <>
              <button
                aria-label="Notifications"
                onClick={() => go("notifications")}
              >
                <Bell />
              </button>
              <button aria-label="Settings" onClick={() => go("settings")}>
                <Settings />
              </button>
            </>
          )}
        </div>
      </header>
      <main data-sheet={id} data-state={phase}>
        {!entry && (
          <div className="line crumb">
            <button data-return onClick={back}>
              <ArrowLeft size={15} /> Return
            </button>
            <small>
              Illustration /{" "}
              {management
                ? "Administration"
                : layout === "settings"
                  ? "Personal settings"
                  : layout === "teams"
                    ? "Preparation"
                    : "Training series / Map 1"}
            </small>
          </div>
        )}
        <div className={entry ? "entry stack" : "stack"}>
          {film && allowed && id !== "pending" ? (
            <div className="score">
              <span>North</span>
              <h1 tabIndex={-1} aria-label={title}>
                7 <i>:</i> 5
              </h1>
              <span>Orbit</span>
            </div>
          ) : (
            <h1 tabIndex={-1}>{id === "matches" ? "Select matches" : title}</h1>
          )}
          {!allowed ? (
            <section className="empty stack">
              <h2>
                {phase === "denied" ? "Access unavailable" : "Nothing to show"}
              </h2>
              <p>
                {phase === "denied"
                  ? "This view needs current permission."
                  : "No items are available for this selection."}
              </p>
              <button
                onClick={() =>
                  phase === "denied"
                    ? go(management ? "adminEntry" : "signIn")
                    : id === recover[layout]
                      ? show("ready")
                      : go(recover[layout])
                }
              >
                {phase === "denied" ? "Sign in" : "Review selection"}
              </button>
            </section>
          ) : (
            <>
              {phase !== "ready" && phase !== "interactive" && (
                <div className="notice">
                  <Evidence
                    state={{
                      availability:
                        phase === "partial" ? "Partial" : "Complete",
                      loading:
                        phase === "loading"
                          ? "Loading"
                          : phase === "error"
                            ? "Error"
                            : "Ready",
                      reliability: "Observed",
                    }}
                    reason={
                      phase === "error"
                        ? "Refresh failed. The previous view is still available."
                        : "Some details are unavailable."
                    }
                    retry={() => show("ready")}
                  >
                    {phase === "partial" && "Available details only"}
                  </Evidence>
                </div>
              )}
              {entry ? (
                id === "consent" ? (
                  <p>
                    Use device-only history for offline review. You can withdraw
                    access and clear saved material in Data Center.
                  </p>
                ) : (
                  <label>
                    {branch}
                    <input
                      readOnly
                      autoComplete="off"
                      type="password"
                      aria-label={branch}
                    />
                  </label>
                )
              ) : layout === "teams" ? (
                <Teams {...actions} />
              ) : id === "pending" ? (
                <div className="stack">
                  <p role="status">Loading round events…</p>
                  <RowsFallback go={go} />
                </div>
              ) : film ? (
                <Film {...actions} />
              ) : layout === "analysis" ? (
                <Analysis {...actions} />
              ) : layout === "evidence" ? (
                <EvidencePage {...actions} />
              ) : layout === "document" ? (
                <DocumentPage {...actions} />
              ) : (
                <Preferences {...actions} />
              )}
              {bar}
              {(layout === "settings" || management) && (
                <button className="logout" onClick={() => go("signIn")}>
                  Sign out
                </button>
              )}
              {!entry &&
                id !== "replay" &&
                id !== "edit" &&
                layout !== "settings" &&
                !management && (
                  <div className="line secondary">
                    <button data-inspect onClick={inspect}>
                      {branch}
                    </button>

                    {layout === "analysis" && (
                      <button onClick={() => go("limits")}>Limitations</button>
                    )}
                  </div>
                )}
            </>
          )}
        </div>
      </main>
      <footer>
        <button onClick={() => open("review")} aria-label="Review compositions">
          Composition study　 /　 Illustrative content　 ·　 {phase}
        </button>
      </footer>
      {popup === "review" ? (
        <Dialog title="Composition review" close={close}>
          <div className="stack">
            <label>
              Workspace{" "}
              <select
                aria-label="Workspace"
                value={id}
                onChange={(e) => go(e.target.value as Sheet)}
              >
                {sheets.map((key) => (
                  <option value={key} key={key}>
                    {book[key][0]} · {key}
                  </option>
                ))}
              </select>
            </label>
            <label>
              State{" "}
              <select
                aria-label="State"
                value={phase}
                onChange={(e) => {
                  dispatchEvent(
                    new CustomEvent("drawing", {
                      detail: [id, e.target.value],
                    }),
                  );
                }}
              >
                {states.map((key) => (
                  <option key={key}>{key}</option>
                ))}
              </select>
            </label>
          </div>
        </Dialog>
      ) : popup === "outline" ? (
        <Dialog title="Workspaces" close={close}>
          <nav>
            {outline.map((key) => (
              <button key={key} onClick={() => go(key)}>
                {book[key][0]}
              </button>
            ))}
          </nav>
        </Dialog>
      ) : (
        active && (
          <Dialog title={branch} close={close}>
            <div className="stack">
              {film ? (
                <>
                  <p>Round 12 · West gate</p>
                  {events.map((event, i) => (
                    <button
                      key={event}
                      onClick={() => {
                        memory.current.second = 23 + i * 19;
                        memory.current.player = i;
                        close();
                      }}
                    >
                      {23 + i * 19} s · {event}
                    </button>
                  ))}
                  <Cue label="Partial">
                    Only recorded positions are available.
                  </Cue>
                </>
              ) : entry ? (
                <p>
                  {id === "consent"
                    ? "Device retention ends at the earliest permitted cutoff."
                    : "Use the sign-in method assigned to your account."}
                </p>
              ) : layout === "document" ? (
                <p>
                  Selected findings and notes · Review included references and
                  omissions.
                </p>
              ) : layout === "teams" ? (
                <p>Latest Actual · Keep incomplete series in the selection.</p>
              ) : management ? (
                <p>
                  Review the selected scope and permissions before confirming a
                  change.
                </p>
              ) : layout === "settings" ? (
                <p>
                  Only the current scope is selected. Review access before
                  continuing.
                </p>
              ) : (
                <p>
                  Round 12 · Opening exchange at the west gate. Compare with
                  Round 8.
                </p>
              )}
              <button onClick={() => go(target)}>{primary}</button>
            </div>
          </Dialog>
        )
      )}
    </Memory.Provider>
  );
}
function RowsFallback({ go }: { go: (key: Sheet) => void }) {
  return (
    <button className="row" onClick={() => go("summary")}>
      Match Overview <ChevronRight />
    </button>
  );
}
createRoot(document.getElementById("root")!).render(<Book />);
