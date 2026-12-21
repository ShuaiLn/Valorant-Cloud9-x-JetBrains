import { lazy, Suspense, useRef } from "react";
import { SignIn } from "../authentication/SignIn";
import { useIdentity } from "../state/session";
import { reduced } from "../design-system/motion";
import "./shell.css";
import { Brand, Appearance } from "../design-system/appearance";

const Participant = lazy(() => import("./Participant"));
const Management = lazy(() => import("../administration/Management"));

export function Entry() {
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
        <p role="status">Checking access…</p>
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
      <Appearance />
      <label>
        <input
          type="checkbox"
          defaultChecked={document.documentElement.dataset.reduce === "true"}
          onChange={(e) => {
            document.documentElement.dataset.reduce = String(e.target.checked);
          }}
        />{" "}
        Reduce motion
      </label>
      <button className="exit" onClick={auth.logout}>
        Sign out
      </button>
    </>
  );
  return (
    <main className="ec live" key={user.binding}>
      {auth.message && <p role="alert">{auth.message}</p>}
      <Suspense fallback={<p role="status">Opening EchoCore…</p>}>
        {user.role === "administrator" ? (
          <Management header={header} account={account} />
        ) : (
          <Participant user={user} header={header} account={account} />
        )}
      </Suspense>
    </main>
  );
}
