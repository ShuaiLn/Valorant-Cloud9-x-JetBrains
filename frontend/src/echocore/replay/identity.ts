export type Person = {
  id: string;
  name?: string;
  team?: string;
  teamId?: string;
  agent?: string;
};
export function playerTip(person?: Person, nameVisible = false) {
  const fields = [nameVisible ? undefined : person?.name, person?.agent];
  return fields
    .map((field) => field?.trim())
    .filter(
      (field) =>
        field && !/^(unknown|unverified)( player| agent)?$/i.test(field),
    )
    .join(" \u00b7 ");
}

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

export function replayTarget(m: Link & { time?: string; tick?: string }) {
  const { sid, mapId, round, index, eventId } = m;
  return (m.time || m.tick) && index != null && eventId
    ? { sid, mapId, round, index, eventId }
    : { sid, mapId, round };
}
export function replayLabel(m?: Link & { time?: string; tick?: string }) {
  return m && replayTarget(m).eventId
    ? "View Replay"
    : "View Replay · round only (event time unavailable)";
}
export type Link = {
  sid: string;
  mapId: string;
  round: number;
  index?: number;
  eventId?: string;
};
