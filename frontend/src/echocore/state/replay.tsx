import { createContext, useContext, useMemo, type ReactNode } from "react";

// Keep at most the last viewed frame in this selection. Never persist a clock or autoplay on return.
import type { Camera } from "../replay/identity";
export type Position = {
  key: string;
  index: number;
  camera: Camera;
  overlayKey?: string;
  spatial?: import("../spatial/analysis").State;
  player: string;
  speed: number;
  anchor?: { index: number; eventId: string };
  selected?: number;
  expanded?: boolean;
  mask?: string;
  mode?: "Replay" | "Heatmap" | "Spatial";
  ranges?: Partial<Record<"Heatmap" | "Spatial", [number, number]>>;
  filter?: string;
  drawer?: boolean;
  patterns?: { history: boolean; offset: number; group: number };
};
const Recent = createContext<{
  position?: Position;
  footage?: {
    scope: string;
    sid: string;
    videos: import("../replay/publisher").Video[];
  };
} | null>(null);
export function ReplayMemory({
  identity,
  shared,
  children,
}: {
  identity: string;
  shared?: {
    position?: Position;
    footage?: {
      scope: string;
      sid: string;
      videos: import("../replay/publisher").Video[];
    };
  };
  children: ReactNode;
}) {
  const memory = useMemo(() => ({}), [identity]);
  return <Recent.Provider value={shared ?? memory}>{children}</Recent.Provider>;
}
export function useReplayMemory() {
  return useContext(Recent);
}
