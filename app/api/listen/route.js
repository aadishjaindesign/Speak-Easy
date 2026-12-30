/* Speech to text on this computer. POST: the next piece of a recording (16-bit mono), sent while the student speaks. GET: loads both speech models early. */
import { ask } from "@/lib/helper";
import { blocked } from "@/lib/guard";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const run = async job => { try { return Response.json(await ask("hear-worker", job)); } catch (e) { console.error("listen", e.message); return new Response("Speech to text is not available", { status: 503 }); } };
export async function GET(req) { const no = blocked(req, 30); if (no) return no; ask("voice-worker", "").catch(() => {}); return run(null); }
export async function POST(req) {
  const no = blocked(req, 600); if (no) return no;
  const q = new URL(req.url).searchParams, id = q.get("id") || "", rate = +q.get("rate"), b = Buffer.from(await req.arrayBuffer());
  if (!/^[a-z0-9]{6,20}$/.test(id) || !(rate >= 8000 && rate <= 192000) || b.length > 4e6) return new Response("Wrong request", { status: 400 });
  return run({ id, rate, end: q.get("end") === "1", sound: b.toString("base64") });
}
