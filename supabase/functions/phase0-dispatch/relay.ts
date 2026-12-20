// pg_net supplies only a one-use ticket. The SQL route and Edge settings must agree.
type Forward = (id: string, time: string, signature: string, lane: string, origin: string) =>
  Promise<string | null>;
type Read = (name: string) => string | undefined;

const httpsOrigin = /^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
const mac = /^[0-9a-f]{64}$/;

export async function relay(request: Request, read: Read, forward: Forward, send = fetch) {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const time = request.headers.get("x-dispatch-time") ?? "";
  const id = request.headers.get("x-dispatch-id") ?? "";
  const signature = request.headers.get("x-dispatch-signature") ?? "";
  const lane = request.headers.get("x-dispatch-environment");
  if (
    (lane !== "preview" && lane !== "production") ||
    !/^[0-9]{10}$/.test(time) ||
    Math.abs(Number(time) - Date.now() / 1000) > 60 ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id) ||
    !mac.test(signature)
  ) return new Response(null, { status: 401 });

  try {
    const preview = read("WORKER_PREVIEW_ORIGIN");
    const production = read("WORKER_PRODUCTION_ORIGIN");
    const origin = lane === "preview" ? preview : production;
    const bypass = read(lane === "preview" ? "WORKER_PREVIEW_BYPASS" : "WORKER_PRODUCTION_BYPASS");
    if (!origin || !httpsOrigin.test(origin) || preview === production ||
        (lane === "preview" && !bypass)) return new Response(null, { status: 503 });

    const workerSignature = await forward(id, time, signature, lane, origin);
    if (!workerSignature || !mac.test(workerSignature)) return new Response(null, { status: 401 });
    const headers = new Headers({
      "Content-Type": "application/json",
      "X-Dispatch-Time": time,
      "X-Dispatch-Id": id,
      "X-Dispatch-Environment": lane,
      "X-Dispatch-Signature": workerSignature,
    });
    if (bypass) headers.set("x-vercel-protection-bypass", bypass);
    const response = await send(origin + "/api/v1/internal/jobs/dispatch", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(65000),
      headers,
      body: "{}",
    });
    await response.body?.cancel();
    return new Response(null, { status: response.status });
  } catch {
    return new Response(null, { status: 502 });
  }
}
