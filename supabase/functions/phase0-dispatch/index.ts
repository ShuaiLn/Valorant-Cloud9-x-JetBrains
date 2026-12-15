import postgres from "npm:postgres@3.4.7";
import { relay } from "./relay.ts";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, {
  prepare: false,
  max: 1,
  idle_timeout: 10,
  connect_timeout: 5,
  onnotice: () => {},
});

Deno.serve((request) => relay(request, (name) => Deno.env.get(name),
  async (id, time, signature, lane, origin) => {
    const [row] = await sql`select private.forward_worker(
      ${id}::uuid,${time},${signature},${lane},${origin}) as signature`;
    return row?.signature ?? null;
  }
));
