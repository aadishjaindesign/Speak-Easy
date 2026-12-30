/* Makes new question sets with free Gemini models, checks them, and saves them in the bank.
   It works in the background, one request at a time, and stops when there is enough or the free limits are used up. */
import { DAYS, WEEKS } from "./days.js";
import { BANK } from "./wordbank.js";
import { FAST, SMART, freeAt, gemini, hasAI } from "./gemini.js";
import { addSets, daySets, gameBank, saveGames } from "./files.js";
import { clearWords, okBuild, okFix, okSpeak, okTalk, okWord, plain, same } from "./sets.js";
import { dkey } from "./scoring.js";
import { fillerBases } from "./games.js";

export const TARGET = 10, SPARE = 6;
const SYS = "You write safe, correct, simple content for an English speaking course for beginner Indian adults (CEFR A2-B1). Use simple English only, never Hindi. Use Indian names and settings and British spelling (practise as a verb, enrol, organise). No politics, religion, romance or sensitive topics. Output only JSON.";
const user = text => [{ role: "user", parts: [{ text }] }];
const mix = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

export async function makeSets(n, howMany = 5) {
  const d = DAYS[n - 1], old = daySets(n), week = WEEKS.find(w => n >= w.from && n <= w.to), taken = new Set(DAYS.flatMap(x => x.words.map(w => w.w.toLowerCase())));
  for (let i = week.from; i <= week.to; i++) for (const s of daySets(i)) s.words.forEach(w => taken.add(w.w));
  const example = { words: d.words, fixes: d.fixes, builds: d.builds, talk: d.talk, speak: d.speak };
  const raw = await gemini(SYS, user(`Day ${n} of the course: "${d.title}". Goal: ${d.goal}
This is the set the students already know. Copy its format and difficulty, but do not reuse its content:
${JSON.stringify(example)}

Write ${howMany} NEW sets for the same day title and goal. Each set needs:
- "words": 8 objects {"w": one useful lowercase word that people say every day at home, in class or at work (never rare, formal or old words such as moniker, dwell or endeavour), "m": very simple meaning in 2-8 words that does not contain the word, "e": example sentence of 4-12 words that contains exactly that word form once}. Each example must be so specific that none of the other 7 words could fit in its place.
- "fixes": 5 objects {"ok": correct sentence, "bad": [2 sentences with a clear grammar mistake that Indian learners really make], "why": short reason}. All three must be 5-12 words long and about the day's topic. Both bad sentences must be definitely wrong in every variety of English, including informal and Indian English, never only odd in meaning, and never a statement used as a question ("You are coming?").
- "builds": 5 plain strings, each a sentence of 6-9 words with no punctuation and only ONE natural word order. Do not start with a time word or an adverb.
- "talk": {"role": "Name, who they are", "scene": 1-2 sentences to the student, "lines": exactly 5 short spoken lines by that person, each with one question}. The person and situation must be new.
- "speak": one speaking task, 1-2 sentences.
Do not use these words as "w": ${[...taken].join(", ")}
Situations already used: ${[d.talk, ...old.map(s => s.talk)].map(t => t.role).join("; ")}
Reply as JSON: {"sets":[...]}`), { json: true, temperature: 1, models: SMART, timeout: 120000 });

  const draft = (Array.isArray(raw?.sets) ? raw.sets : []).map(s => {
    const mine = new Set(taken), words = (s?.words || []).map(w => { const x = okWord(w, mine); if (x) { mine.add(x.w); taken.add(x.w); } return x; }).filter(Boolean);
    return { words, fixes: (s?.fixes || []).map(okFix).filter(f => f && f.ok.split(" ").length >= 5), builds: (s?.builds || []).map(okBuild).filter(Boolean), talk: okTalk(s?.talk), speak: okSpeak(s?.speak) };
  }).filter(s => s.words.length >= 5 && s.fixes.length >= 3 && s.builds.length >= 2 && s.talk && s.speak);
  if (!draft.length) return 0;

  /* Second look: a separate request answers the questions without knowing the right answers. */
  const quiz = draft.map(s => ({ blanks: s.words.map(w => w.e.replace(new RegExp("\\b" + w.w + "\\b", "i"), "_____")), choices: s.words.map(w => w.w), groups: s.fixes.map(f => mix([f.ok, ...f.bad])), sentences: s.builds, examples: s.words.map(w => `${w.w} = ${w.m}. ${w.e}`), reasons: s.fixes.map(f => `${f.ok} (${f.why})`) }));
  const seen = await gemini("You are a strict English examiner. Output only JSON.", user(`Check each test below.
- "fits": for every item in "blanks", list ALL words from "choices" that make a correct, sensible sentence there.
- "correct": for every group in "groups", list the index numbers (0, 1, 2) of ALL sentences that are acceptable in any variety of English, including informal, spoken and Indian English. If you are unsure about a sentence, list it as acceptable.
- "one": for every item in "sentences", true if the sentence is correct and its words have only one natural order, otherwise false.
- "natural": for every item in "examples", true only if the meaning is right and the sentence is fully natural and correct.
- "reason": for every item in "reasons", true only if the sentence is natural and the grammar reason in brackets is accurate.
Reply as JSON: {"tests":[{"fits":[["word"]],"correct":[[0]],"one":[true],"natural":[true],"reason":[true]}]}
${JSON.stringify(quiz)}`), { json: true, temperature: 0, models: [SMART[1], ...FAST], timeout: 60000 });

  const now = daySets(n), known = new Set([d, ...now].flatMap(s => [...s.fixes.map(f => same(f.ok)), ...s.builds.map(same), same(s.speak)])), out = [];
  draft.forEach((s, i) => {
    const c = (Array.isArray(seen) ? seen : seen?.tests)?.[i]; if (!c) return;
    const words = clearWords(s.words, s.words.map((_, j) => c.natural?.[j] === true ? c.fits?.[j] : [])), isNew = x => !known.has(same(x)) && known.add(same(x));
    const fixes = s.fixes.filter((f, j) => c.reason?.[j] === true && c.correct?.[j]?.length === 1 && quiz[i].groups[j][c.correct[j][0]] === f.ok && isNew(f.ok)).slice(0, 3);
    const builds = s.builds.filter((b, j) => c.one?.[j] === true && isNew(b)).slice(0, 2);
    if (words && fixes.length === 3 && builds.length === 2 && isNew(s.speak)) out.push({ id: Date.now().toString(36) + i, words, fixes, builds, talk: s.talk, speak: s.speak });
  });
  if (out.length) addSets(n, out);
  return out.length;
}

export async function makeGames() {
  const g = gameBank(), have = new Set([...DAYS.flatMap(d => d.words), ...BANK, ...g.words].map(w => w.w)), lines = new Set([...fillerBases(), ...g.filler].map(same)), tops = new Set(g.topics.map(same));
  const raw = await gemini(SYS, user(`Write new content for word games. Reply as JSON: {"words":[...],"filler":[...],"topics":[...]}
- "words": 40 objects {"w": one common lowercase English word (A2-B1), "m": very simple, accurate meaning in 2-7 words that does not contain the word}.
- "filler": 30 natural sentences of 6-11 words about work, study or daily life, no commas, never using um, uh, like, basically or actually.
- "topics": 30 friendly, specific topics for a 45-second talk, max 9 words each.
Do not use these words: ${mix([...have]).slice(0, 700).join(", ")}
Do not repeat these topics: ${g.topics.slice(-80).join("; ")}`), { json: true, temperature: 1.1, models: SMART, timeout: 110000 });
  let n = 0; const add = (list, key, v) => { if (!key.has(same(typeof v === "string" ? v : v.w))) { key.add(same(typeof v === "string" ? v : v.w)); list.push(v); n++; } };
  for (const x of raw?.words || []) { const w = okWord({ ...x, e: `This is ${x?.w} for us.` }); if (w) add(g.words, have, { w: w.w, m: w.m }); }
  for (const x of fillerBases((raw?.filler || []).map(plain))) add(g.filler, lines, x);
  for (const x of raw?.topics || []) { const t = plain(x); if (okSpeak(t + " ".repeat(0)) && t.length <= 80) add(g.topics, tops, t); }
  g.day = dkey(); saveGames(g); return n;
}

/* ---------- Background work ---------- */
const box = globalThis.__maker ||= { busy: false, used: {}, near: 1, making: new Set() };
export const need = n => Math.max(TARGET, (box.used[n] || 0) + SPARE) - 1 - daySets(n).length;
export function nextDay() { /* the day in use first, then the emptiest day */
  if (need(box.near) > 0 && !box.making.has(box.near)) return box.near;
  return DAYS.map(d => d.n).filter(n => need(n) > 0 && !box.making.has(n)).sort((a, b) => need(b) - need(a) || a - b)[0];
}
export async function work(log = m => console.log("[questions]", m), pause = 5000, workers = 1) {
  if (box.busy || !hasAI()) return; box.busy = true;
  try { await Promise.all(Array.from({ length: workers }, (_, i) => loop(log, pause, i === 0))); } finally { box.busy = false; }
}
async function loop(log, pause, first) {
    let misses = 0;
    while (misses < 12) {
      const games = first && misses < 3 && gameBank().day !== dkey(), n = games ? 0 : nextDay(); if (!n && !games) { log("the bank is full for now"); break; }
      box.making.add(n);
      try { if (games) log(`games: ${await makeGames()} new items`); else { const c = await makeSets(n); log(`day ${n}: ${c} new sets, ${daySets(n).length + 1} in total`); if (!c) misses++; else misses = 0; } }
      catch (e) { if (!/used up/.test(e.message)) misses++; log(e.message); }
      box.making.delete(n); if (freeAt(SMART) > Date.now() + 1800000) { log("today's free limit is used up; more will be made tomorrow"); break; }
      await new Promise(r => setTimeout(r, Math.max(pause, freeAt(SMART) - Date.now())));
    }
}
export function wake(near, used) { if (near) { box.near = near; box.used[near] = Math.max(box.used[near] || 0, used || 0); } work().catch(e => console.error("[questions]", e.message)); }
