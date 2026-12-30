/* Extra game content: the game bank, plus the words and sentences of all 30 days. The maker adds more every day. */
import { daySets, gameBank } from "@/lib/files";
import { wake } from "@/lib/maker";
import { blocked } from "@/lib/guard";
export const dynamic = "force-dynamic";
export async function GET(req) {
  const no = blocked(req, 120); if (no) return no; wake();
  const { words, topics, filler } = gameBank(); const sets = Array.from({ length: 30 }, (_, i) => daySets(i + 1)).flat();
  return Response.json({ topics, words: [...words, ...sets.flatMap(s => s.words).filter(w => w.m.length <= 48).map(({ w, m }) => ({ w, m }))], filler: [...filler, ...sets.flatMap(s => [...s.words.map(w => w.e), ...s.builds, ...s.fixes.map(f => f.ok)])] });
}
