/* Backup of all students as one file. Restoring never deletes anyone: for a student on both sides, the newer record stays. */
import { DAYS } from "./days.js";
import { STAGES, dkey } from "./scoring.js";
const isObj = x => !!x && typeof x === "object" && !Array.isArray(x), num = x => typeof x === "number" && isFinite(x) ? x : 0, text = (x, max) => typeof x === "string" ? x.slice(0, max) : "", list = x => Array.isArray(x) ? x.filter(v => typeof v === "string" && v.length < 100).slice(-6000) : [];
export const backupName = () => `speak-easy-backup-${dkey()}.json`;
export const makeBackup = S => JSON.stringify({ app: "speak-easy", version: 1, date: new Date().toISOString(), students: S.students, seen: S.seen || {} });

/* Keeps only what a student record should contain, so a damaged file can never break the app. */
function student(id, s) {
  if (!/^s[a-z0-9]{1,40}$/.test(id) || !isObj(s) || !text(s.name, 40).trim()) return null;
  const days = {}, q = {}, games = {};
  for (const { n } of DAYS) {
    const d = s.days?.["d" + n], a = s.q?.["d" + n], r = {};
    if (isObj(d)) for (const [k] of STAGES) if (isObj(d[k]) && typeof d[k].s === "number") r[k] = Object.fromEntries(Object.entries(d[k]).filter(([, v]) => typeof v === "boolean" || typeof v === "number" && isFinite(v)));
    if (Object.keys(r).length) days["d" + n] = r;
    if (isObj(a)) q["d" + n] = { next: {}, seen: Object.fromEntries(STAGES.map(([k]) => [k, list(a.seen?.[k])]).filter(x => x[1].length)), ...(typeof a.learned === "string" && { learned: a.learned }) };
  }
  for (const k of ["rush", "match", "spin", "filler"]) if (num(s.games?.[k])) games[k] = s.games[k];
  return { id, name: text(s.name, 40), batch: text(s.batch, 30) || "No batch", goal: text(s.goal, 40), days, q, games, xp: num(s.xp), streak: num(s.streak), last: text(s.last, 10), at: num(s.at), upd: num(s.upd) };
}
/* Changes S (the store passes a copy). Returns how many students were added and updated, or null if the file is not a backup. */
export function restore(S, file) {
  let b; try { b = JSON.parse(file); } catch { return null; }
  if (!isObj(b) || b.app !== "speak-easy" || !isObj(b.students)) return null;
  let added = 0, updated = 0; const seen = S.seen ||= {};
  for (const [id, raw] of Object.entries(b.students)) {
    const s = student(id, raw), old = S.students[id]; if (!s || old && (old.upd || 0) >= s.upd) continue;
    S.students[id] = s; old ? updated++ : added++;
    if (isObj(b.seen?.[id])) seen[id] = Object.fromEntries(["words", "topics", "filler"].map(k => [k, list(b.seen[id][k])]));
  }
  if (isObj(b.seen?.class)) { const c = seen.class ||= {}; for (const k of ["words", "topics", "filler"]) c[k] = [...new Set([...list(b.seen.class[k]), ...(c[k] || [])])].slice(-6000); }
  return { added, updated };
}
