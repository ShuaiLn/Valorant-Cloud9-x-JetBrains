import { useState, useEffect, type ReactNode } from "react";
import { get } from "./api";

export type Session = {
  role: "administrator" | "visitor";
  local: boolean;
  idle: number;
};
type Mode = "dark" | "light" | "system";
export function resolve(mode: Mode, light = false) {
  return mode === "system" ? (light ? "light" : "dark") : mode;
}
export function Appearance() {
  const [choice, choose] = useState<Mode>(
    document.documentElement.dataset.mode as Mode,
  );
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: light)");
    const apply = () => {
      document.documentElement.dataset.theme = resolve(choice, media?.matches);
    };
    apply();
    const sync = () => choose(document.documentElement.dataset.mode as Mode);
    media?.addEventListener?.("change", apply);
    window.addEventListener("appearance-changed", sync);
    return () => {
      media?.removeEventListener?.("change", apply);
      window.removeEventListener("appearance-changed", sync);
    };
  }, [choice]);
  return (
    <label className="appearance">
      Appearance
      <select
        value={choice}
        onChange={(e) => {
          const mode = e.currentTarget.value as Mode;
          choose(mode);
          document.documentElement.dataset.mode = mode;
          window.dispatchEvent(new Event("appearance-changed"));
          try {
            localStorage.setItem("appearance", mode);
          } catch {
            /* Use memory only. */
          }
        }}
      >
        <option value="dark">Dark</option>
        <option value="light">Light</option>
        <option value="system">System</option>
      </select>
    </label>
  );
}

export function Feedback({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <p className="feedback" role={error ? "alert" : "status"}>
      {children}
    </p>
  );
}
export function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label>
      {label}
      <input {...props} required />
    </label>
  );
}

export function loginError(error: unknown, admin: boolean) {
  const status = error instanceof Error ? error.message : "";
  if (status === "429") return "Too many attempts. Try again in one minute.";
  if (status === "403")
    return "Sign-in was blocked. Open the app at its configured address and try again.";
  if (status !== "401")
    return "Sign-in is temporarily unavailable. Please try again later.";
  return admin
    ? "Unable to sign in. Check your administrator password."
    : "Unable to sign in. Check your access code and its expiry.";
}

export function Login({
  signed,
  expired,
  initialAdmin,
}: {
  signed: (s: Session) => void;
  expired: boolean;
  initialAdmin: boolean;
}) {
  const [admin, toggle] = useState(initialAdmin),
    [error, show] = useState(""),
    [pending, wait] = useState(false);
  return (
    <div className="login">
      <form
        key={String(admin)}
        onSubmit={async (e) => {
          e.preventDefault();
          const input = new FormData(e.currentTarget).get("entry");
          wait(true);
          show("");
          try {
            signed(
              await get<Session>(
                admin ? "/auth/admin" : "/auth/access-code",
                undefined,
                admin ? { password: input } : { code: input },
              ),
            );
          } catch (err) {
            show(loginError(err, admin));
          } finally {
            wait(false);
          }
        }}
      >
        <small className="eyebrow">
          {admin
            ? "Workspace administration"
            : "VALORANT  /  Historical scouting"}
        </small>
        <h1>{admin ? "Administrator" : "Match review"}</h1>
        {expired && !error && (
          <Feedback error>Your session ended. Sign in again.</Feedback>
        )}
        <Field
          label={admin ? "Administrator password" : "Access code"}
          name="entry"
          type="password"
          autoComplete={admin ? "current-password" : "off"}
          maxLength={admin ? 256 : 128}
        />
        {error && <Feedback error>{error}</Feedback>}
        <button className="primary" disabled={pending}>
          {pending
            ? "Checking access…"
            : admin
              ? "Sign in as administrator"
              : "Enter Match Room"}
        </button>
        <button
          className="link"
          type="button"
          disabled={pending}
          onClick={() => {
            toggle(!admin);
            show("");
          }}
        >
          {admin ? "Use an access code" : "Administrator sign-in"}
        </button>
      </form>
    </div>
  );
}
type Code = {
  id: string;
  label: string;
  audience: "visitor" | "participant" | "judge";
  expires: string;
  revoked: boolean;
  expired: boolean;
  sign_ins: number;
  last_used: string | null;
};
export function Codes() {
  const [list, update] = useState<Code[]>(),
    [code, reveal] = useState(""),
    [error, show] = useState(false),
    [busy, wait] = useState(false);
  const path = "/admin/access-codes";
  async function refresh() {
    update(await get<Code[]>(path));
  }
  useEffect(() => {
    refresh().catch(() => show(true));
  }, []);
  async function change(id: string, body?: object) {
    wait(true);
    show(false);
    reveal("");
    try {
      const data = await get<{ code?: string }>(
        path + id,
        undefined,
        body,
        id ? (body ? "PATCH" : "DELETE") : "POST",
      );
      reveal(data.code || "");
      await refresh();
    } catch {
      show(true);
    } finally {
      wait(false);
    }
  }
  return (
    <section className="panel">
      <h1>Access codes</h1>
      <form
        className="inline"
        onSubmit={(e) => {
          e.preventDefault();
          const fields = new FormData(e.currentTarget);
          void change("", {
            label: fields.get("label"),
            audience: fields.get("audience"),
            days: Number(fields.get("days")),
          });
          e.currentTarget.reset();
        }}
      >
        <Field label="Label" name="label" maxLength={60} />
        <label>
          Access scope
          <select name="audience" defaultValue="visitor">
            <option value="visitor">Visitor · no GRID workspace</option>
            <option value="judge">Authorized judge · evaluation only</option>
            <option value="participant">Eligible project participant</option>
          </select>
        </label>
        <Field
          label="Valid days"
          type="number"
          min={1}
          max={365}
          name="days"
          defaultValue={7}
        />
        <button className="primary" disabled={busy}>
          Generate code
        </button>
      </form>
      {code && (
        <Feedback>
          Save this code now. It appears only once. <code>{code}</code>{" "}
          <button onClick={() => reveal("")}>Hide</button>
        </Feedback>
      )}
      {error && (
        <Feedback error>
          Could not update access codes. Check your session and try again.
        </Feedback>
      )}
      {!list && !error && <Feedback>Loading access codes…</Feedback>}
      {list?.length === 0 && <Feedback>No access codes yet.</Feedback>}
      {list?.map((item) => (
        <div key={item.id} className="record">
          <div>
            <strong>{item.label}</strong> · {item.audience}
            <p>
              {item.revoked ? "Revoked" : item.expired ? "Expired" : "Expires"}{" "}
              ·{" "}
              {new Date(item.expires)
                .toISOString()
                .slice(0, 16)
                .replace("T", " ")}{" "}
              UTC
            </p>
            <small>
              {item.sign_ins} sign-ins since tracking began · Last used{" "}
              {item.last_used
                ? new Date(item.last_used).toISOString().slice(0, 10)
                : "unknown"}
            </small>
          </div>
          {!item.revoked && !item.expired && (
            <div className="toggle">
              <button
                disabled={busy}
                onClick={() => change("/" + item.id, { days: 0 })}
              >
                Expire now
              </button>
              <button disabled={busy} onClick={() => change("/" + item.id)}>
                Revoke
              </button>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
