// Cleanup receipts cannot open a vault. Persist neither grant nor namespace.
const active = "echocore.grid.cleanup.v1";
const pending = active + ".pending.";
const valid = /^[a-f0-9]{64}$/;
let live: { tag: string; name: string } | undefined;
const unfinished = new Set<string>();
const deleting = new Map<string, Promise<boolean>>();

async function fingerprint(name: string) {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(active + name),
  );
  return Array.from(new Uint8Array(hash), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
function stored(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function activeVault() {
  return live?.tag;
}
export function lastVault() {
  return live?.tag ?? stored(active);
}

async function erase(tag: string, known?: string) {
  try {
    let name = known;
    if (!name) {
      for (const entry of await indexedDB.databases()) {
        if (
          entry.name &&
          /^match-room-[a-f0-9]{64}$/.test(entry.name) &&
          (await fingerprint(entry.name)) === tag
        )
          name = entry.name;
      }
    }
    if (name) {
      await new Promise<void>((resolve, reject) => {
        const request = indexedDB.deleteDatabase(name);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(Error("storage"));
        request.onblocked = () =>
          window.dispatchEvent(new Event("vault-cleanup-pending"));
      });
    }
    if (stored(pending + tag)) localStorage.removeItem(pending + tag);
    unfinished.delete(tag);
    return true;
  } catch {
    window.dispatchEvent(new Event("vault-cleanup-pending"));
    return false;
  }
}
function drain(tag: string, name?: string) {
  const running = deleting.get(tag);
  if (running) return running;
  const task = erase(tag, name).finally(() => deleting.delete(tag));
  deleting.set(tag, task);
  return task;
}
export function retryCleanup() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(pending) && valid.test(key.slice(pending.length)))
        unfinished.add(key.slice(pending.length));
    }
  } catch {
    /* Retry the in-memory queue when storage is restricted. */
  }
  for (const tag of unfinished) void drain(tag);
}
export function retireVault(tag = activeVault(), known?: string) {
  if (!tag || !valid.test(tag)) return Promise.resolve(false);
  const name = live?.tag === tag ? live.name : known;
  if (live?.tag === tag) live = undefined;
  unfinished.add(tag);
  try {
    localStorage.setItem(pending + tag, "1");
    if (stored(active) === tag) localStorage.removeItem(active);
  } catch {
    /* Still delete the known database directly. */
  }
  return drain(tag, name);
}
export async function retireDenied(namespace: string) {
  if (!valid.test(namespace)) return;
  const name = "match-room-" + namespace;
  const tag = await fingerprint(name);
  return retireVault(tag, name);
}
export async function bindVault(namespace: string, signal: AbortSignal) {
  if (!valid.test(namespace)) throw Error("storage");
  const name = "match-room-" + namespace;
  const tag = await fingerprint(name);
  signal.throwIfAborted();
  if (
    (unfinished.has(tag) || stored(pending + tag)) &&
    !(await drain(tag, name))
  )
    throw Error("storage");
  signal.throwIfAborted();
  live = { tag, name };
  try {
    localStorage.setItem(active, tag);
  } catch {
    /* Memory only. */
  }
}
