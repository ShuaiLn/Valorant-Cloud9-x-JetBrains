import { useState, useEffect, type ReactNode } from "react";

import { get } from "./api";

export { Appearance, resolve } from "./echocore/design-system/appearance";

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

type Code = {
  id: string;
  label: string;
  purpose: "summary" | "evaluation" | "project" | "retired";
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
      <h2>Participant access</h2>
      <form
        className="inline"
        onSubmit={(e) => {
          e.preventDefault();
          const fields = new FormData(e.currentTarget);
          if (
            fields.get("replaces") &&
            !window.confirm(
              "Revoke the selected code and all of its sessions? Existing work stays with the original identity.",
            )
          )
            return;
          void change("", {
            label: fields.get("label"),
            purpose: fields.get("purpose"),
            replaces: fields.get("replaces") || undefined,
            days: Number(fields.get("days")),
          });
          e.currentTarget.reset();
        }}
      >
        <Field label="Label" name="label" maxLength={60} />
        <label>
          Authorized purpose
          <select name="purpose" defaultValue="summary">
            <option value="summary">Research without private sources</option>
            <option value="evaluation">Evaluation on this device</option>
            <option value="project">Authorized project research</option>
          </select>
        </label>
        <label>
          Replace and revoke
          <select name="replaces" defaultValue="">
            <option value="">Issue a new code</option>
            {list
              ?.filter((item) => !item.revoked)
              .map((item, i) => (
                <option value={item.id} key={item.id}>
                  {i + 1}. {item.label} · {item.purpose} ·{" "}
                  {item.expires.slice(0, 10)}
                </option>
              ))}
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
            <strong>{item.label}</strong> · {item.purpose}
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
                onClick={() => {
                  if (
                    window.confirm("Expire this code and end its sessions now?")
                  )
                    void change("/" + item.id, { days: 0 });
                }}
              >
                Expire now
              </button>
              <button
                disabled={busy}
                onClick={() => {
                  if (
                    window.confirm("Revoke this code and end its sessions now?")
                  )
                    void change("/" + item.id);
                }}
              >
                Revoke
              </button>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
