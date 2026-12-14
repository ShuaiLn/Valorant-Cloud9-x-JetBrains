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
  const response = await fetch("/api/v1" + path, {
    signal,
    method,
    credentials: "same-origin",
    ...(body && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  if (response.status === 401 && !path.startsWith("/auth/"))
    globalThis.dispatchEvent?.(new Event("session-ended"));
  if (response.ok && !path.startsWith("/internal/"))
    globalThis.dispatchEvent?.(new Event("session-active"));
  if (!response.ok) throw Error(String(response.status));
  return response.json();
}
