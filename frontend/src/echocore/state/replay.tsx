import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

// Keep at most the last viewed frame in this selection. Never persist a clock or autoplay on return.
import type { Camera } from "../replay/identity";
export type Position = {
  speed?: number;
  key: string;
  index: number;
  camera: Camera;
  spatialViews?: { formation: Camera; routes: Camera; heatDepth: boolean };
  overlayKey?: string;
  spatial?: import("../spatial/analysis").State;
  player: string;
  eventId: string;
  tickNs: string;
  anchor?: { index: number; eventId: string };
  selected?: number;
  mask?: string;
  mode?: "Replay" | "Heatmap" | "Spatial";
  ranges?: Partial<Record<"Heatmap" | "Spatial", [number, number]>>;
  filter?: string;
  drawer?: boolean;
  patterns?: { history: boolean; offset: number; group: number };
};
const Recent = createContext<{
  position?: Position;
} | null>(null);
type Recordings = {
  scope?: import("../selection/state").Scope;
  saved: Record<string, string[]>;
  save: (sid: string, keys: string[]) => void;
};
export const RecordingContext = createContext<Recordings>({
  saved: {},
  save: () => {},
});
export function ReplayMemory({
  scope,
  identity,
  shared,
  children,
}: {
  scope?: Recordings["scope"];
  identity: string;
  shared?: {
    position?: Position;
  };
  children: ReactNode;
}) {
  const memory = useMemo(() => ({}), [identity]);
  const [collection, update] = useState<{
    identity: string;
    saved: Recordings["saved"];
  }>();
  const saved = collection?.identity === identity ? collection.saved : {};
  return (
    <Recent.Provider value={shared ?? memory}>
      <RecordingContext.Provider
        value={{
          scope,
          saved,
          save: (sid, keys) =>
            update({ identity, saved: { ...saved, [sid]: keys } }),
        }}
      >
        {children}
      </RecordingContext.Provider>
    </Recent.Provider>
  );
}
export function useReplayMemory() {
  return useContext(Recent);
}
