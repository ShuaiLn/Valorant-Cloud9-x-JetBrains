export const terms = {
  product: "EchoCore",
  appearance: "Appearance",
  signIn: "Enter EchoCore",
  selection: "Selection",
  analysis: "Analysis",
  briefing: "Coach Briefing",
  limits: "Limitations",
  retry: "Try again",
  close: "Close",
  loading: "Loading",
  availability: ["Complete", "Partial", "Insufficient", "Unsupported"],
  loadingStates: ["Idle", "Loading", "Error", "Ready"],
  reliability: ["Observed", "Reconstructed", "Estimated", "Hypothetical"],
} as const;
export const sources = new Map([
  ["Match Room practice guide", "EchoCore practice guide"],
  ["Match Room synthetic exercise", "EchoCore synthetic exercise"],
]);
// Wire identities stay unchanged. Generated material can select only reviewed English sentences.
const approved = new Set([
  "Compare the cited wins and losses before changing the plan.",
  "Check whether lineup or opponent differences explain the pattern.",
  "Rehearse the proposed response and its fallback in practice.",
  "Review the recorded follow-up. Communication and visibility remain unknown.",
  "Compare the player counts with the timing of the call. The event cannot establish positioning or blame.",
]);
export function interpretation(value: unknown) {
  return typeof value === "string" && approved.has(value) ? value : null;
}
export function compliant(text: string) {
  return !/[^\p{Script=Latin}\p{P}\p{S}\p{N}\s\u0300-\u036f]|\b(?:todo|lorem ipsum|placeholder|tbd|fixme|match room|coming soon|bonjour|gracias|hola|bienvenue|bienvenido|connexion|iniciar sesión)\b/iu.test(
    text,
  );
}
export type Presentation = {
  availability: (typeof terms.availability)[number];
  loading: (typeof terms.loadingStates)[number];
  reliability: (typeof terms.reliability)[number];
};
export type Reading =
  | { kind: "value"; value: number; unit: string }
  | { kind: "unknown" | "pending" | "absent" | "denied" };
export const missing = {
  unknown: ["—", "Unknown value"],
  pending: ["Pending", "Waiting for evidence"],
  absent: ["Absent", "Not recorded"],
  denied: ["Restricted", "Access denied"],
} as const;
export type Limitation = {
  scope: string;
  cause: string;
  effect: string;
  alternative: string;
};
export function consolidate(entries: readonly Limitation[]) {
  const unique = new Map<string, Limitation>();
  for (const entry of entries)
    unique.set(JSON.stringify([entry.scope, entry.cause]), entry);
  return Array.from(unique.values());
}
