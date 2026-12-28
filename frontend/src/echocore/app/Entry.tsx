import { GridProgress } from "./GridProgress";
import { lazy, Suspense, useRef, useState } from "react";
import { SignIn } from "../authentication/SignIn";
import { useIdentity } from "../state/session";
import { reduced } from "../design-system/motion";
import "./shell.css";
import { Brand, Appearance, usePalette } from "../design-system/appearance";

const Participant = lazy(() => import("./Participant"));
const Management = lazy(() => import("../administration/Management"));

// Document entry never owns a live analysis. Show only public skeletons until
// the session and the participant shell are ready.
function SelectionPending() {
  return (
    <>
      <GridProgress />
      <section className="surface" aria-busy="true" aria-label="Team Selection">
        <h1>Team Selection</h1>
        <p role="status">Loading teams…</p>
      </section>
    </>
  );
}

export function Entry() {
  usePalette();
  const [reduce, setReduce] = useState(
    () => document.documentElement.dataset.reduce === "true",
  );
  const auth = useIdentity(),
    origin = useRef<DOMRect | null>(null);
  const { user } = auth;
  const place = (el: HTMLDivElement | null) => {
    const from = origin.current;
    if (!user || !from || !el) return;
    origin.current = null;
    if (reduced()) return;
    const to = el.getBoundingClientRect(),
      style = getComputedStyle(el);
    el.animate(
      [
        {
          transform:
            "translate(" +
            (from.x - to.x) +
            "px," +
            (from.y - to.y) +
            "px) scale(" +
            from.width / to.width +
            ")",
        },
        { transform: "none" },
      ],
      {
        duration: parseFloat(style.getPropertyValue("--ec-change")),
        easing: style.getPropertyValue("--ec-ease").trim(),
      },
    );
  };
  if (user === undefined)
    return (
      <main className="ec entrance">
        <SelectionPending />
      </main>
    );
  if (!user) return <SignIn auth={auth} origin={origin} />;
  const header = (
    <div ref={place} className="identity">
      <Brand />
    </div>
  );
  const account = (
    <>
      <small>
        Session ends by {new Date(user.expires * 1000).toLocaleString("en-US")}{" "}
        · {user.idle / 60} min idle limit
      </small>
      <Appearance />
      <label>
        <input
          type="checkbox"
          checked={reduce}
          onChange={(e) => {
            setReduce(e.target.checked);
            document.documentElement.dataset.reduce = String(e.target.checked);
          }}
        />{" "}
        Reduce motion
      </label>
    </>
  );
  const logout = (
    <>
      {auth.message && <p role="alert">{auth.message}</p>}
      <button className="exit" onClick={auth.logout}>
        Sign out
      </button>
    </>
  );
  return (
    <main className="ec live" key={user.binding}>
      {auth.message && <p role="alert">{auth.message}</p>}
      <Suspense fallback={<SelectionPending />}>
        {user.role === "administrator" ? (
          <Management
            header={header}
            account={
              <div className="ec-preferences">
                {account}
                {logout}
              </div>
            }
          />
        ) : (
          <Participant
            logout={logout}
            user={user}
            header={header}
            account={account}
          />
        )}
      </Suspense>
    </main>
  );
}
