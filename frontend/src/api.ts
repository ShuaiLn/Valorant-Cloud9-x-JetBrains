export async function get<T>(
  path: string,
  signal?: AbortSignal,
  body?: object,
): Promise<T> {
  if (
    !/^\/[a-z0-9/._-]+(?:\?(?:[a-z0-9=&._-]|%3A|%2B)+)?$/i.test(path) ||
    path.includes("..") ||
    path.startsWith("//")
  )
    throw Error("Invalid route");
  const response = await fetch("/api/v1" + path, {
    signal,
    credentials: "same-origin",
    ...(body && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  if (!response.ok) throw Error(String(response.status));
  return response.json();
}
