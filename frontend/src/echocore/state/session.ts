import { lastVault, retireVault, retryCleanup } from "./retention";
import { forgetConsent } from "./consent";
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
  const [reconnect, offer] = useState<(() => void) | undefined>();
  const channelRef = useRef<BroadcastChannel | null>(null);
  const notify = () => channelRef.current?.postMessage("changed");
  function end(expired = true) {
    revision.current++;
    offer(undefined);
    void retireVault();
    forgetConsent();
    bindSession();
    set(null);
    tell(expired ? "Your session ended. Sign in again." : "");
    if (!expired) toggle(false);
    history.replaceState(null, "", location.pathname);
    document.title = "EchoCore";
  }
  async function restore(attempt: number, expected?: boolean) {
    const data = await get<Identity>(
      "/auth/session",
      AbortSignal.timeout(15000),
    );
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
    retryCleanup();
    const prior = lastVault();
    const id = ++revision.current;
    let pending = false,
      retry = 0;
    const check = async () => {
      if (id !== revision.current || pending) return;
      pending = true;
      offer(undefined);
      try {
        await restore(id);
        clearTimeout(retry);
        window.removeEventListener("online", check);
      } catch (error) {
        if (id !== revision.current) return;
        if (error instanceof Error && ["401", "403"].includes(error.message)) {
          clearTimeout(retry);
          window.removeEventListener("online", check);
          if (prior && prior === lastVault()) void retireVault(prior);
          forgetConsent();
        } else {
          if (!retry) {
            retry = window.setTimeout(check, 1500);
            return;
          }
          tell("Session unavailable. Reconnect to resume.");
          offer(() => check);
        }
        set(null);
      } finally {
        pending = false;
      }
    };
    window.addEventListener("online", check);
    void check();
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
      clearTimeout(retry);
      window.removeEventListener("online", check);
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
        .catch((error) => {
          // Transport failure does not revoke an otherwise valid session.
          if (
            attempt === revision.current &&
            ["401", "403"].includes(error.message)
          )
            expire();
        });
    };
    reset();
    window.addEventListener("session-active", reset);
    window.addEventListener("session-ended", expire);
    window.addEventListener("online", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("session-active", reset);
      window.removeEventListener("session-ended", expire);
      window.removeEventListener("online", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [user]);
  async function login(value: string) {
    offer(undefined);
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
    reconnect,
    login,
    logout,
    switchRole: () => {
      toggle(!admin);
      tell("");
    },
  };
}
