import { get, bindSession } from "../../api";
import { useState, useEffect, useRef } from "react";

type Identity = {
  local: boolean;
  binding: string;
  expires: number;
  idle: number;
} & (
  | { role: "participant"; purpose: "summary" | "evaluation" | "project" }
  | { role: "administrator"; purpose: "management" }
);
export function authorized(
  value: unknown,
  now = Date.now(),
): value is Identity {
  if (!value || typeof value !== "object") return false;
  const s = value as Identity & { authenticated: boolean };
  return (
    s.authenticated === true &&
    typeof s.local === "boolean" &&
    typeof s.binding === "string" &&
    /^[a-f0-9]{64}$/.test(s.binding) &&
    Number.isSafeInteger(s.expires) &&
    s.expires * 1000 > now &&
    ((s.role === "administrator" &&
      s.purpose === "management" &&
      s.idle === 900) ||
      (s.role === "participant" &&
        ["summary", "project", "evaluation"].includes(s.purpose) &&
        s.idle === 1800))
  );
}
export type Session = Identity;
const channel = "match-room-access";
export function useIdentity() {
  const [user, set] = useState<Identity | null>(),
    [message, tell] = useState(""),
    [admin, toggle] = useState(false);
  const revision = useRef(0);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const notify = () => channelRef.current?.postMessage("changed");
  function end(expired = true) {
    revision.current++;
    bindSession();
    set(null);
    tell(expired ? "Your session ended. Sign in again." : "");
    if (!expired) toggle(false);
    history.replaceState(null, "", location.pathname);
    document.title = "EchoCore";
  }
  async function restore(attempt: number, expected?: boolean) {
    const data = await get<Identity>("/auth/session");
    if (attempt !== revision.current) return;
    if (
      !authorized(data) ||
      (expected !== undefined && (data.role === "administrator") !== expected)
    )
      throw Error("401");
    bindSession(data.binding);
    toggle(data.role === "administrator");
    set(data);
    tell("");
  }
  useEffect(() => {
    const id = ++revision.current;
    void restore(id).catch((error) => {
      if (id !== revision.current) return;
      set(null);
      if (error.message !== "401")
        tell("Could not check your session. Reconnect and sign in.");
    });
    const bus =
      typeof BroadcastChannel === "undefined"
        ? null
        : new BroadcastChannel(channel);
    channelRef.current = bus;
    if (bus) bus.onmessage = () => end();
    const refresh = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    const conceal = () => {
      document.documentElement.style.visibility = "hidden";
    };
    window.addEventListener("pagehide", conceal);
    window.addEventListener("pageshow", refresh);
    return () => {
      bus?.close();
      window.removeEventListener("pagehide", conceal);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  useEffect(() => {
    if (!user) return;
    let timer = 0;
    const expire = () => end();
    let until = 0;
    const reset = () => {
      clearTimeout(timer);
      until = Math.min(user.expires * 1000, Date.now() + user.idle * 1000);
      timer = window.setTimeout(expire, Math.max(0, until - Date.now()));
    };
    const check = () => {
      if (document.hidden) return;
      if (Date.now() >= until) return expire();
      const attempt = revision.current;
      void get<Identity>("/auth/session")
        .then((s) => {
          if (
            attempt === revision.current &&
            (!authorized(s) || s.binding !== user.binding)
          )
            expire();
        })
        .catch(() => {
          if (attempt === revision.current) expire();
        });
    };
    reset();
    window.addEventListener("session-active", reset);
    window.addEventListener("session-ended", expire);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("session-active", reset);
      window.removeEventListener("session-ended", expire);
      document.removeEventListener("visibilitychange", check);
    };
  }, [user]);
  async function login(value: string) {
    const attempt = ++revision.current;
    await get(
      admin ? "/auth/admin" : "/auth/access-code",
      undefined,
      admin ? { password: value } : { code: value },
    );
    notify();
    await restore(attempt, admin);
  }
  async function logout() {
    try {
      await get("/auth/logout", undefined, {});
      notify();
      end(false);
    } catch {
      tell("Could not sign out. Reconnect and try again.");
    }
  }
  return {
    user,
    admin,
    message,
    login,
    logout,
    switchRole: () => {
      toggle(!admin);
      tell("");
    },
  };
}
