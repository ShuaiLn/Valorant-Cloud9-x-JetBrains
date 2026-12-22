let lifecycle = new AbortController();
let binding = "";
export async function catalogImage(path: string) {
  if (!/^\/api\/v1\/selection\/assets\/[a-f0-9]{64}\.(png|webp)$/.test(path))
    throw Error("Invalid image");
  const { signal } = lifecycle;
  const response = await fetch(path, {
    mode: "same-origin",
    credentials: "same-origin",
    redirect: "error",
    referrerPolicy: "no-referrer",
    cache: "no-store",
    signal,
    headers: binding ? { "X-EC-Session": binding } : {},
  });
  signal.throwIfAborted();
  return response;
}
export function bindSession(next = "") {
  lifecycle.abort();
  lifecycle = new AbortController();
  binding = next;
}
export async function get<T>(
  path: string,
  signal?: AbortSignal,
  body?: object,
  method = body ? "POST" : "GET",
): Promise<T> {
  if (
    !/^\/[a-z0-9/._-]+(?:\?(?:[a-z0-9=&._-]|%20|%3A|%2B)+)?$/i.test(path) ||
    path.includes("..") ||
    path.startsWith("//")
  )
    throw Error("Invalid route");
  const active = lifecycle;
  const negotiated = /^\/(auth\/|admin\/access-codes|device\/access)/.test(
    path,
  );
  const response = await fetch("/api/v1" + path, {
    signal: signal ? AbortSignal.any([active.signal, signal]) : active.signal,
    cache: "no-store",
    method,
    credentials: "same-origin",
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(negotiated && { Accept: "application/vnd.echocore.v3+json" }),
      ...(binding && { "X-EC-Session": binding }),
    },
    ...(body && {
      body: JSON.stringify(body),
    }),
  });
  active.signal.throwIfAborted();
  signal?.throwIfAborted();
  if (response.status === 401 && !path.startsWith("/auth/"))
    globalThis.dispatchEvent?.(new Event("session-ended"));
  if (response.ok && !path.startsWith("/internal/"))
    globalThis.dispatchEvent?.(new Event("session-active"));
  if (!response.ok) throw Error(String(response.status));
  const result = await response.json();
  active.signal.throwIfAborted();
  signal?.throwIfAborted();
  return result;
}
