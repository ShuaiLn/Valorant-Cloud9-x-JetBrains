import { useRef, useState, useLayoutEffect } from "react";
import { loginError } from "./errors";
import { Brand, Appearance } from "../design-system/appearance";
import { terms } from "../design-system/content";
import type { useIdentity } from "../state/session";

export function SignIn({
  auth,
  origin,
}: {
  auth: ReturnType<typeof useIdentity>;
  origin: React.RefObject<DOMRect | null>;
}) {
  const { admin, login, message } = auth;
  const field = useRef<HTMLInputElement>(null);
  const [error, show] = useState(""),
    [busy, wait] = useState(false);
  useLayoutEffect(() => {
    if (!busy) field.current?.focus();
  }, [busy, admin]);
  return (
    <main className="ec entrance">
      <div className="entry-mode">
        <Appearance />
      </div>
      <form
        key={String(admin)}
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const input = field.current!;
          origin.current = e.currentTarget
            .querySelector(".ec-mark")!
            .getBoundingClientRect();
          wait(true);
          show("");
          try {
            await login(input.value);
          } catch (err) {
            input.value = "";
            show(loginError(err, admin));
            origin.current = null;
          } finally {
            wait(false);
          }
        }}
      >
        <h1>
          <Brand size={64} />
        </h1>
        <label>
          {admin ? "Administrator password" : "Access code"}
          <input
            required
            ref={field}
            type="password"
            maxLength={admin ? 256 : 128}
            autoComplete={admin ? "current-password" : "off"}
            aria-describedby="entry-help"
            aria-invalid={!!error}
          />
        </label>
        <button className="primary" disabled={busy}>
          {busy
            ? "Checking access…"
            : admin
              ? "Sign in as administrator"
              : terms.signIn}
        </button>
        {auth.reconnect && (
          <button type="button" disabled={busy} onClick={auth.reconnect}>
            Reconnect
          </button>
        )}
        <p role="alert" id="entry-help">
          {error || message}
        </p>
        <button
          className="alternate"
          type="button"
          disabled={busy}
          onClick={() => {
            show("");
            auth.switchRole();
          }}
        >
          {admin ? "Use an access code" : "Administrator Login"}
        </button>
      </form>
    </main>
  );
}
