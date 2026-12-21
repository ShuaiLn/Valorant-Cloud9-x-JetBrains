import { createContext, useContext } from "react";
// Only drawing state. No service identifiers, credentials, persistence or grants.
export const findings = [
  "North reached the west gate before first contact in four rounds.",
  "Orbit held the central lane through two late rotations.",
  "Slate kept the spike through the opening exchange.",
];
export function sketch() {
  return {
    player: 0,
    second: 42,
    video: 134,
    delay: "2",
    order: findings.slice(),
    notes: "Review the first rotation together.",
    team: "Orbit",
    direct: false,
    expanded: false,
    focus: "Team movement",
    filter: "Latest Actual",
  };
}
export const Memory = createContext<ReturnType<typeof sketch> | null>(null);
export function useSketch() {
  return useContext(Memory)!;
}
