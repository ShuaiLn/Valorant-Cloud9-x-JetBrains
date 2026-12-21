import { useEffect, useState } from "react";
import { Snapshot, type WindowData } from "../replay/Observations";
import { Feedback } from "../design-system/Data";
import type { ReplayRead } from "./model";
export function Detail({ path, read }: { path: string; read: ReplayRead }) {
  const [response, set] = useState<WindowData>(),
    [error, fail] = useState(false);
  useEffect(() => {
    const ac = new AbortController();
    read<WindowData>(path, ac.signal)
      .then((r) => {
        if (!ac.signal.aborted) set(r);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [path]);
  return response?.detail ? (
    <Snapshot detail={response.detail} />
  ) : (
    <Feedback>
      {error || response
        ? "This observation is unavailable."
        : "Loading field clocks…"}
    </Feedback>
  );
}
