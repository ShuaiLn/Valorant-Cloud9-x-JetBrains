import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { get } from "./api";
import { Shell } from "./Shell";

import "./room.css";
import { Resources } from "./Resources";
import { Integrations } from "./Integrations";
import { AISettings } from "./AISettings";

import { Appearance, Login, Codes, type Session } from "./Access";
function App() {
  const [session, set] = useState<Session | null>(),
    [expired, end] = useState(false),
    [admin, remember] = useState(false);
  useEffect(() => {
    get<Session>("/auth/session")
      .then(set)
      .catch(() => set(null));
  }, []);
  function invalidateTabs() {
    if (typeof BroadcastChannel === "undefined") return;
    const bus = new BroadcastChannel("match-room-access");
    bus.postMessage("changed");
    bus.close();
  }
  useEffect(() => {
    if (!session) return;
    remember(session.role === "administrator");
    const expire = () => {
      end(true);
      set(null);
    };
    let timer: number;
    function reset() {
      window.clearTimeout(timer);
      timer = window.setTimeout(expire, session!.idle * 1000);
    }
    reset();
    const bus =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("match-room-access")
        : null;
    if (bus) bus.onmessage = expire;
    window.addEventListener("session-active", reset);
    window.addEventListener("session-ended", expire);
    return () => {
      bus?.close();
      clearTimeout(timer);
      window.removeEventListener("session-active", reset);
      window.removeEventListener("session-ended", expire);
    };
  }, [session]);
  return (
    <main>
      <header className="brand">
        <div>
          <svg width="33" height="26" viewBox="0 0 33 26" aria-hidden="true">
            <path
              d="M0 25L8 1H16L8 25ZM13 25L21 1H33L25 25Z"
              fill="currentColor"
            />
          </svg>
          MATCH ROOM
        </div>
        <aside className="toggle">
          <Appearance />
          {session && (
            <button
              onClick={async () => {
                try {
                  await get("/auth/logout", undefined, {});
                  invalidateTabs();
                  end(false);
                  remember(false);
                  set(null);
                } catch {
                  window.alert("Could not sign out. Reconnect and try again.");
                }
              }}
            >
              Sign out
            </button>
          )}
        </aside>
      </header>
      {session === undefined ? (
        <p>Checking access…</p>
      ) : !session ? (
        <Login
          expired={expired}
          initialAdmin={admin}
          signed={(s) => {
            invalidateTabs();
            set(s);
            end(false);
          }}
        />
      ) : session.role === "administrator" ? (
        <>
          <h1>Administrator Settings</h1><Resources />
          <Codes />
          <Integrations admin />
          <AISettings />
        </>
      ) : (
        <Shell local={session.local}/>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
