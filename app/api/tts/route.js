/* Speaks lines that are not recorded, such as new questions and AI replies, in the same neural voice.
   Each line is made once and then kept in data/voice. */
import fs from "node:fs";
import path from "node:path";
import { ask } from "@/lib/helper";
import { clipName, norm } from "@/lib/clip";
import { CLEAN, toMp3 } from "@/lib/mp3";
import { blocked } from "@/lib/guard";
export const runtime = "nodejs";
const dir = path.join(/* turbopackIgnore: true */ process.cwd(), "data", "voice"), making = new Map();
async function make(t, file) {
  const wav = Buffer.from(await ask("voice-worker", t), "base64");
  try { fs.mkdirSync(dir, { recursive: true }); await toMp3("pipe:0", CLEAN, file, wav); return [fs.readFileSync(file), "audio/mpeg"]; } catch { return [wav, "audio/wav"]; }
}
export async function GET(req) {
  const no = blocked(req, 150); if (no) return no;
  const q = new URL(req.url).searchParams, t = norm(q.get("t") || "");
  if (!t || t.length > 400) return new Response("Text must be 1 to 400 characters", { status: 400 });
  const id = clipName(t), file = path.join(dir, id + ".mp3");
  try {
    let r; if (fs.existsSync(file)) r = [fs.readFileSync(file), "audio/mpeg"];
    else { if (!making.has(id)) making.set(id, make(t, file).finally(() => making.delete(id))); r = await making.get(id); }
    return new Response(r[0], { headers: { "content-type": r[1], "cache-control": "private, max-age=86400" } });
  } catch (e) { console.error("tts", e); return new Response("Voice is not available", { status: 503 }); }
}
