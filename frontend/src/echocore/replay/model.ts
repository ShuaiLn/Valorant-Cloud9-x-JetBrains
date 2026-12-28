import type { SpatialMap } from "../../heat-plane";
import type { Point, roundFrame } from "../../spatial";
import type { Person } from "../replay/identity";
import type { Link } from "../replay/identity";
export type Measure = [unknown, number, string, number, number] | null;
export type Frame = {
  eventId: string;
  time: string;
  precisionNs: number;
  tickNs: string;
  type: string;
  order: string;
  sequence: number;
  ordinal: number;
  session: string;
  role?: string;
  elapsedMs: number | null;
  clockSeconds: number | null;
  break?: string;
  paused: boolean;
  action: Record<string, string | number>;
  lastSpikeEvent?: {
    time: string;
    action: string;
    actor?: string;
    eventId: string;
  };
  objectiveConflict: boolean;
  lanes: Record<string, Record<string, Measure>>;
  lifeSupport?: Record<string, [number, number | null]>;
};
export type Page<T = Frame> = {
  kills?: {
    eventId: string;
    index: number;
    time: string;
    actor: string;
    target: string;
  }[];
  scopeId: string;
  mapId: string;
  matchId: string;
  roundId: number;
  mask: string;
  events: T[];
  participants: (Person & { name: string })[];
  reason: string;
  start: number;
  total: number | null;
  nextCursor: string | null;
  bounds: [Point, Point] | null;
  frame?: ReturnType<typeof roundFrame>;
  sourceVersions: string[];
  hasFacts: boolean;
};
export type ReplayRead = <T>(path: string, signal: AbortSignal) => Promise<T>;
export type Props = {
  activeTeam?:string;
  reader?: import("../services/transport").Reader;
  game?: SpatialMap;
  read?: ReplayRead;
  participant?: string;
  initial?: Link;
  staged?: Page;
  visit?: (entry: Link) => void;
  rehearse?: (entry: Link) => void;
  filters: Record<string, string>;
  scopeId: string;
  mapId: string;
  round: number;
  rounds: number[];
  choose: (n: number) => void;
};
export const value = (v: Measure) =>
  v == null
    ? "Unknown"
    : (Array.isArray(v[0])
        ? v[0].join(", ")
        : typeof v[0] === "boolean"
          ? v[0]
            ? "Alive"
            : "Out"
          : typeof v[0] === "object"
            ? JSON.stringify(v[0])
            : String(v[0])) +
      (v[2] === "Exact" ? "" : " · " + v[2] + " " + v[1] + " ms");
export type Focused = { eventId: string; index: number };
export type Slice = { event: Frame; index: number; offsetMs: number };
export type MomentData = {
  low: number;
  high: number;
  lowerMs: number;
  upperMs: number;
  before: Slice | null;
  at: Slice;
  after: Slice | null;
  index: number;
  eventId: string;
};
