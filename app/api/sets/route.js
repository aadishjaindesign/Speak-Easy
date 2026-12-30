/* All question sets of one day. Also tells the maker which day is in use, so new sets are ready in time. */
import { daySets } from "@/lib/files";
import { baseSet } from "@/lib/sets";
import { wake } from "@/lib/maker";
import { blocked } from "@/lib/guard";
export const dynamic = "force-dynamic";
export async function GET(req) {
  const no = blocked(req, 120); if (no) return no;
  const q = new URL(req.url).searchParams, n = +q.get("day"); if (!Number.isInteger(n) || n < 1 || n > 30) return new Response("Wrong day", { status: 400 });
  wake(n, Math.min(500, +q.get("used") || 0));
  return Response.json({ sets: [baseSet(n), ...daySets(n)] });
}
