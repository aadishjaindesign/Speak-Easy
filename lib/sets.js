/* A "set" is one full group of questions for a day: words, fixes, builds, talk and speak.
   This file checks AI-made sets and picks which set a student gets. No server or browser needed, so it can be tested. */
import { DAYS } from "./days.js";
import { STAGES } from "./scoring.js";

export const baseSet = n => { const { words, fixes, builds, talk, speak } = DAYS[n - 1]; return { id: "base", words, fixes, builds, talk, speak }; };
export const plain = s => typeof s === "string" ? s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/\s+/g, " ").trim() : "";
export const same = s => plain(s).toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
const good = (s, max, min = 2) => s.length >= min && s.length <= max && /^[ -~]+$/.test(s);
const has = (s, w) => new RegExp("\\b" + w.replace(/[^a-z -]/gi, "") + "\\b", "gi");
const count = s => s.split(" ").length;

export function okWord(x, taken = new Set()) {
  const w = plain(x?.w).toLowerCase(), m = plain(x?.m).replace(/\.$/, ""), e = plain(x?.e);
  if (!/^[a-z]{3,16}$/.test(w) || taken.has(w) || !good(m, 60, 3) || !good(e, 90) || count(e) < 4 || count(e) > 14) return null;
  if (has(m, w).test(m) || (e.match(has(e, w)) || []).length !== 1 || !/[.?!]$/.test(e)) return null;
  return { w, m, e };
}
export function okFix(x) {
  const ok = plain(x?.ok), bad = (Array.isArray(x?.bad) ? x.bad : []).map(plain).slice(0, 2), why = plain(x?.why);
  if (bad.length !== 2 || ![ok, ...bad].every(s => good(s, 90) && count(s) >= 3) || !good(why, 130) || new Set([ok, ...bad].map(same)).size !== 3) return null;
  return { ok, bad, why };
}
const NAMES = new RegExp("\\b(" + "Jaipur Delhi Mumbai Pune Noida Chennai Kolkata Bengaluru Bangalore Hyderabad Lucknow Bhopal Indore Nagpur Kanpur Ahmedabad Surat Kota Udaipur Jodhpur Ajmer Agra Patna Goa Gujarat Rajasthan Punjab Kerala India Indian English Hindi Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February April June July August September October November December Diwali Holi".split(" ").join("|") + ")\\b", "gi"), big = s => s.replace(NAMES, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
export function okBuild(x) {
  let s = plain(typeof x === "object" ? x?.w || x?.s || x?.sentence : x).replace(/[.?!]+$/, ""); s = s.charAt(0).toUpperCase() + s.slice(1).replace(/\bi\b/g, "I"); s = big(s);
  return good(s, 80) && count(s) >= 5 && count(s) <= 10 && /^[A-Z][A-Za-z' ]+$/.test(s) ? s : null;
}
export function okTalk(x) {
  const role = plain(x?.role), scene = plain(x?.scene), lines = (Array.isArray(x?.lines) ? x.lines : []).map(plain);
  return good(role, 80) && /^[A-Z][^,]+, /.test(role) && good(scene, 180) && lines.length === 5 && lines.every(l => good(l, 170) && l.includes("?")) ? { role, scene, lines } : null;
}
export const okSpeak = x => { const s = plain(x); return good(s, 190, 20) ? s : null; };

/* Keeps words that fit only their own blank, so the quiz never has two right answers. fits[i] = words that fit sentence i. */
export function clearWords(words, fits, n = 5) {
  const out = [];
  words.forEach((x, i) => {
    const f = (fits?.[i] || []).map(w => String(w).toLowerCase()); if (out.length === n || !f.includes(x.w)) return;
    if (out.some(o => f.includes(o.x.w) || o.f.includes(x.w))) return; out.push({ x, f });
  });
  return out.length === n ? out.map(o => o.x) : null;
}

/* ---------- Which set does this student get? ---------- */
const all = STAGES.map(([k]) => k);
/* First a set this student has never opened for this task, and among those the one other students got least.
   If everything was seen, the oldest one. */
export function pickSet(ids, k, n, st, students = []) {
  const seen = st.q?.["d" + n]?.seen?.[k] || [], used = id => students.filter(s => s.id !== st.id && s.q?.["d" + n]?.seen?.[k]?.includes(id)).length;
  const fresh = ids.filter(id => !seen.includes(id));
  if (!fresh.length) return [...ids].sort((a, b) => seen.lastIndexOf(a) - seen.lastIndexOf(b))[0];
  const low = Math.min(...fresh.map(used)), best = fresh.filter(id => used(id) === low); return best[Math.floor(Math.random() * best.length)];
}
/* Changes st: makes sure every task of day n has a next set waiting. */
export function plan(st, n, ids, students) {
  const q = (st.q ||= {})["d" + n] ||= { next: {}, seen: {} };
  for (const k of all) if (!ids.includes(q.next[k])) q.next[k] = pickSet(ids, k, n, st, students);
  return q;
}
/* Changes st: the student opens task k, so its set is used now and a new one is lined up. */
export function take(st, n, k, ids, students) {
  const q = plan(st, n, ids, students), id = q.next[k];
  q.seen[k] = [...(q.seen[k] || []).filter(x => x !== id), id]; if (k === "words") q.learned = id;
  delete q.next[k]; q.next[k] = pickSet(ids, k, n, st, students); return id;
}
/* When a student has seen every set of a day, grammar and sentence tasks mix questions from all sets, so each round is still different. */
export function remix(set, sets, k, rand = Math.random) {
  const key = { fix: "fixes", build: "builds" }[k]; if (!key || sets.length < 2) return set;
  const pool = sets.flatMap(s => s[key]).map(x => [rand(), x]).sort((a, b) => a[0] - b[0]).map(p => p[1]); return { ...set, [key]: pool.slice(0, set[key].length) };
}
export const mostUsed = (students, n) => Math.max(0, ...students.flatMap(s => Object.values(s.q?.["d" + n]?.seen || {}).map(a => a.length)));
