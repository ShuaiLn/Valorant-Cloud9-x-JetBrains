export type Person = {
  id: string;
  name?: string;
  team?: string;
  teamId?: string;
  agent?: string;
};
export const initialCamera = {
  depth: true,
  raw: false,
  zoom: 1,
  panX: 0,
  panY: 0,
  full: false,
  follow: "",
  names: true,
  seconds: 3,
  layer: "all",
};
export type Camera = typeof initialCamera;

export type Link = {
  sid: string;
  mapId: string;
  round: number;
  index?: number;
  eventId?: string;
};
