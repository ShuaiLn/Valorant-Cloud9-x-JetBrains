// pg_net carries a one-use signature only. Attach protected Preview access here.
// No provider tokens, caller-selected URLs, request bodies or response headers leave this function.
import postgres from "npm:postgres@3.4.7";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, {
  prepare: false,
  max: 1,
  idle_timeout: 10,
  connect_timeout: 5,
  onnotice: () => {},
});
const origin = "https://match-room-0d-vswghpcn-ning17.vercel.app";
Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const time = request.headers.get("x-dispatch-time") ?? "";
  const id = request.headers.get("x-dispatch-id") ?? "";
  const signature = request.headers.get("x-dispatch-signature") ?? "";
  if (
    !/^[0-9]{10}$/.test(time) ||
    Math.abs(Number(time) - Date.now() / 1000) > 60 ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id) ||
    !/^[0-9a-f]{64}$/.test(signature)
  )
    return new Response(null, { status: 401 });
  try {
    const [ticket] =
      await sql`select private.consume_dispatch(${id}::uuid,${time},${signature},${origin}) as access`;
    if (!ticket?.access) return new Response(null, { status: 401 });
    const response = await fetch(origin + "/api/v1/internal/jobs/dispatch", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(65000),
      headers: {
        "Content-Type": "application/json",
        "X-Dispatch-Time": time,
        "X-Dispatch-Id": id,
        "X-Dispatch-Signature": signature,
        "x-vercel-protection-bypass": ticket.access,
      },
      body: "{}",
    });
    await response.body?.cancel();
    return new Response(null, { status: response.status });
  } catch {
    return new Response(null, { status: 502 });
  }
});
