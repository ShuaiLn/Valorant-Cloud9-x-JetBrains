import { useState, useEffect } from "react";
import { get } from "../../api";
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
export function useCodes() {
  const [list, update] = useState<Code[]>(),
    [code, reveal] = useState(""),
    [error, show] = useState(false),
    [busy, wait] = useState(false);
  const path = "/admin/access-codes";
  async function refresh() {
    update(await get<Code[]>(path));
  }
  async function reload() {
    wait(true);
    show(false);
    try {
      await refresh();
    } catch {
      show(true);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void reload();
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
  return { list, code, reveal, error, busy, change, reload };
}
type Budget = {
  period: string;
  environment: string;
  cpu: number;
  reported_cpu: number | null;
  reported_at: string | null;
  cpu_limit: number;
  level: string;
  reserve: number;
  held: number;
  remaining: number;
  peak: number;
  elapsed: number;
  memory_gb_h: number;
  invocations: number;
  downloaded: number;
  payload: number;
  storage: string;
  database: number;
  growth: number;
  reused: number;
  processed: number;
  reservations: number;
};
const path = "/admin/resources";
export function useBudget() {
  const [data, set] = useState<Budget>(),
    [error, fail] = useState(false),
    [pending, wait] = useState(false);
  async function refresh(changes?: object) {
    wait(true);
    fail(false);
    try {
      set(
        await get<Budget>(path, undefined, changes, changes ? "PATCH" : "GET"),
      );
    } catch {
      fail(true);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  return { data, error, pending, refresh };
}
type Service = {
  source: string;
  health: string;
  availability: string;
  mode: string;
  checked?: string;
  capabilities: string[];
};
export function useSources() {
  const [rows, set] = useState<Service[]>(),
    [error, show] = useState(false),
    [busy, wait] = useState("");
  const path = "/admin/integrations/status";
  useEffect(() => {
    const ac = new AbortController();
    get<Service[]>(path, ac.signal)
      .then(set)
      .catch(() => {
        if (!ac.signal.aborted) show(true);
      });
    return () => ac.abort();
  }, [path]);
  async function check(name: string) {
    wait(name);
    show(false);
    try {
      await get("/admin/integrations/" + name + "/test", undefined, {});
      set(await get<Service[]>(path));
    } catch {
      show(true);
    } finally {
      wait("");
    }
  }
  return { rows, error, busy, check };
}
type Policy = {
  versions: number;
  revision: number;
  model: string;
  enabled: boolean;
  automatic: boolean;
  globalMicros: number;
  codeMicros: number;
  daily: number;
  output: number;
  cache: boolean;
};
type Info = Policy & {
  available: boolean;
  reason: string;
  models: string[];
  supported: string[];
  inputCap: number;
  pricing: string | null;
  connection: string;
  discovery?: {
    httpStatus?: number;
    category?: string;
    modelListed?: boolean | null;
  };
  ceiling: number;
  codeCeiling: number;
  cumulativeCeiling: number | null;
  checked?: string;
};
type Usage = {
  owner: string;
  requests: number;
  held: number;
  spent: number;
  unresolved: number;
  inputs: number;
  outputs: number;
  active: number;
};
export const money = (n: number) => "$" + (n / 1e9).toFixed(9);
export function usePolicy() {
  const [info, set] = useState<Info>(),
    [policy, edit] = useState<Policy>(),
    [message, tell] = useState(""),
    [busy, wait] = useState(false);
  const [usage, show] = useState<{ total: Usage; codes: Usage[] }>();
  async function run(action: string) {
    wait(true);
    try {
      const data = await get<Info>(
        "/admin/ai/" + (action === "save" ? "settings" : action),
        undefined,
        action === "save" ? policy : action === "settings" ? undefined : {},
        action === "save" ? "PATCH" : undefined,
      );
      set(data);
      const {
        versions,
        revision,
        model,
        enabled,
        automatic,
        globalMicros,
        codeMicros,
        daily,
        output,
        cache,
      } = data;
      edit({
        versions,
        revision,
        model,
        enabled,
        automatic,
        globalMicros,
        codeMicros,
        daily,
        output,
        cache,
      });
      tell(
        action === "disable"
          ? "Generation stopped. Dispatched requests may still incur cost."
          : action === "save"
            ? "Policy saved."
            : data.reason,
      );
      show(await get("/admin/ai/usage"));
    } catch (e) {
      tell(
        String(e).includes("422")
          ? "Unsupported model or policy above the authorized limit."
          : "Settings unavailable or changed. Reload before saving.",
      );
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void run("settings");
  }, []);
  return { info, policy, message, busy, usage, edit, run };
}
