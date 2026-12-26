// A receipt only suppresses a repeat terms prompt after a fresh server check.
// Never persist the binding, namespace, key material or the grant itself.
const key = "echocore.grid.consent.v1";
export async function receipt(
  binding: string,
  grant: {
    namespace: string;
    audience: string;
    revision: string;
    cutoff: number;
  },
) {
  const input = JSON.stringify([
    key,
    binding,
    grant.namespace,
    grant.audience,
    grant.revision,
    grant.cutoff,
  ]);
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(input),
  );
  return Array.from(new Uint8Array(hash), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
}
export function consentMatches(value: string) {
  try {
    return !!value && localStorage.getItem(key) === value;
  } catch {
    return false;
  }
}
export function rememberConsent(value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* In-memory consent still works with restricted storage. */
  }
}
export function forgetConsent() {
  try {
    localStorage.removeItem(key);
  } catch {
    /* Storage unavailable. */
  }
}
