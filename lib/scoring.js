/* Scores and the report. Same maths as the original app. */
import { DAYS } from "./days.js";
export const clamp = (n, a = 0, b = 100) => Math.max(a, Math.min(b, n)), rnd = n => Math.round(n);
export const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
export const wordsOf = t => (t.toLowerCase().match(/[a-z0-9'’-]+/g) || []);
export const dkey = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const STAGES = [["words", "New words", "Learn 5 words, then 10 questions"], ["fix", "Spot the correct one", "3 questions, choose the correct sentence"], ["build", "Build the sentence", "Put the words in the right order"], ["talk", "Have a conversation", ""], ["speak", "Speak freely", ""]];
export const SKILLS = [["vocab", "Vocabulary", 15], ["grammar", "Grammar", 15], ["fluency", "Fluency", 20], ["confidence", "Confidence", 20], ["personality", "Personality", 15], ["interview", "Interview", 15]];
export function skills(st) {
  const b = { vocab: [], grammar: [], fluency: [], confidence: [], personality: [], interview: [] };
  const add = (k, v) => { if (typeof v === "number" && isFinite(v)) b[k].push(v); };
  for (const d of DAYS) {
    const r = st.days["d" + d.n]; if (!r) continue;
    add("vocab", r.words?.s); add("grammar", r.fix?.s); add("grammar", r.build?.s);
    if (r.talk) { add("vocab", r.talk.v); add("grammar", r.talk.g); add("confidence", r.talk.c); add(d.skill === "Interview" ? "interview" : "personality", r.talk.p); }
    if (r.speak) { add("fluency", r.speak.fl); add("confidence", r.speak.co); }
  }
  const o = {};
  for (const [k] of SKILLS) { const a = b[k]; o[k] = a.length ? { v: rnd(.4 * mean(a) + .6 * mean(a.slice(-5))), a: rnd(mean(a.slice(0, 3))), z: rnd(mean(a.slice(-3))), n: a.length } : null; }
  let w = 0, t = 0; for (const [k, , x] of SKILLS) if (o[k]) { w += x; t += x * o[k].v; }
  o.all = w ? rnd(t / w) : null;
  return o;
}
export const rec = (st, n) => st.days["d" + n] || {};
export const did = (st, n) => STAGES.filter(([k]) => rec(st, n)[k]).length;
export const dayScore = (st, n) => { const a = STAGES.map(([k]) => rec(st, n)[k]?.s).filter(x => x != null); return a.length ? rnd(mean(a)) : null; };
export const full = st => DAYS.filter(d => did(st, d.n) === 5).length;
export const today = st => (DAYS.find(d => did(st, d.n) < 5) || DAYS[29]).n;
export const band = (v, n) => v == null ? "Just starting" : n < 10 ? "Early score" : v >= 85 ? "Interview ready" : v >= 70 ? "Confident" : v >= 50 ? "Moving ahead" : "A good start";
export const goalSec = n => n <= 7 ? 30 : n <= 14 ? 45 : n <= 21 ? 60 : 90;
export const TIPS = { vocab: "Play Word Rush twice a day and use the new words when you speak.", grammar: "Repeat 'Spot the correct one' and read each reason aloud.", fluency: "Use Topic Spinner to speak for 45 seconds every day without stopping.", confidence: "Give longer answers in conversations: at least 2 sentences.", personality: "After you answer, always ask the other person a question.", interview: "Repeat the interviews from day 22 to 29 and give one example in every answer." };
export const repText = st => { const k = skills(st); return `Speak Easy report: ${st.name}\nOverall: ${k.all ?? "-"}/100 (${band(k.all, full(st))})\nDays done: ${full(st)}/30\n` + SKILLS.map(([x, t]) => `${t}: ${k[x]?.v ?? "-"}`).join("\n") + "\nJains Computer, Jhotwara"; };
export const praise = s => s >= 90 ? "Excellent!" : s >= 70 ? "Very good." : s >= 50 ? "Good try." : "No problem. Try again and your score will grow.";
export const isOpen = (st, n, open) => n === 1 || open || !!st.demo || did(st, n - 1) >= 3 || did(st, n) > 0;
/* Changes st (the store passes a copy) */
export function finish(st, n, k, r) {
  const d = st.days["d" + n] ||= {}, old = d[k];
  if (!old || r.s >= old.s) d[k] = r;
  st.xp = (st.xp || 0) + r.s;
  const t = dkey(); if (st.last !== t) { const y = new Date(); y.setDate(y.getDate() - 1); st.streak = st.last === dkey(y) ? (st.streak || 0) + 1 : 1; st.last = t; }
}
export function makeDemo(upto) {
  const st = { id: "demo", demo: true, name: "Demo Student", batch: "Sample", goal: "Job interview", days: {}, xp: 0, streak: upto, last: dkey() };
  const w = (n, k) => ((n * 37 + k * 53) % 17) - 8;
  for (let n = 1; n <= upto; n++) {
    const p = n / 30, f = (a, b, k) => clamp(rnd(a + (b - a) * p + w(n, k)), 20, 98);
    const g = f(50, 80, 1), v = f(58, 88, 2), c = f(38, 86, 3), pp = f(48, 84, 4), fl = f(36, 80, 5), co = f(42, 88, 6);
    st.days["d" + n] = { words: { s: f(66, 94, 7) }, fix: { s: [33, 67, 67, 100, 100][Math.min(4, Math.floor(n / 6) + n % 2)] }, build: { s: f(60, 94, 8) }, talk: { s: rnd((g + v + c + pp) / 4), g, v, c, p: pp, ai: true }, speak: { s: rnd((fl + co) / 2), fl, co, wpm: rnd(62 + 58 * p), fill: Math.max(0, 7 - Math.floor(n / 5)), sec: goalSec(n) } };
    st.xp += 380;
  }
  return st;
}
