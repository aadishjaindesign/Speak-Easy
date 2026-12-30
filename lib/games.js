/* New game content is made here. No browser needed, so it can be tested. */
import { DAYS, TOPICS } from "./days.js";
import { BANK } from "./wordbank.js";

export const shuf = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const one = a => a[Math.floor(Math.random() * a.length)];

/* Seen items are kept as short codes, so the browser's small storage never fills up. */
export const code = s => { if (s[0] === "~") return s; let h = 2166136261, g = 5381; for (const c of s.toLowerCase()) { h = Math.imul(h ^ c.charCodeAt(0), 16777619); g = Math.imul(g, 33) ^ c.charCodeAt(0); } return "~" + (h >>> 0).toString(36) + ((g >>> 0) % 1296).toString(36); };
/* Order of choice: 1) never seen by anyone in the class  2) not seen by this student, oldest first  3) this student's oldest.
   fits(chosen, item) can refuse an item that does not go with the ones already chosen. */
export function takeFresh(pool, n, mine = [], all = [], key = x => x, fits = () => true) {
  mine = mine.map(code); all = all.map(code); const me = new Map(mine.map((k, i) => [k, i])), us = new Map(all.map((k, i) => [k, i])), id = x => code(key(x)), at = (m, x) => m.get(id(x)) ?? -1, items = [];
  for (const x of shuf(pool).sort((a, b) => at(me, a) - at(me, b) || at(us, a) - at(us, b))) { if (items.length === n) break; if (fits(items, x)) items.push(x); }
  const now = new Set(items.map(id)), add = a => [...a.filter(k => !now.has(k)), ...now].slice(-6000);
  return { items: shuf(items), mine: add(mine), all: add(all) };
}

/* ---------- Words ---------- */
/* Two meanings clash when they share an important word, so options never look like two right answers. */
const DULL = new Set("something someone somebody things thing very with that this from have make when what your about into being does done person people place more than good time feeling having want ready each other others they them their only some give first over many much without back used take need which where before after keep also like getting every find cause work show helps really comes would could".split(" "));
const parts = m => [m.toLowerCase(), ...m.toLowerCase().match(/[a-z]{4,}/g)?.filter(x => !DULL.has(x)) || []];
export const clash = (a, b) => { const p = parts(a.m); const x = a.w.toLowerCase(), y = b.w.toLowerCase(), q = parts(b.m); return x === y || p.includes(y) || q.includes(x) || q.some(z => p.includes(z)); };
export function wordPool(day, live = []) {
  const learned = DAYS.slice(0, Math.max(2, day)).flatMap(d => d.words), have = new Set(), out = [];
  for (const w of [...learned, ...BANK, ...live]) { const k = w.w.toLowerCase(); if (!have.has(k)) { have.add(k); out.push(w); } }
  return out;
}
export function wrongFor(w, pool, n = 2) {
  const out = [];
  for (const x of shuf(pool)) { if (out.length === n) break; if (![w, ...out].some(y => clash(x, y))) out.push(x); }
  return out;
}
/* For the matching game: a word may join only if its meaning does not clash with the others. */
export const goesWith = (list, w) => !list.some(y => clash(w, y));

/* ---------- Filler Hunt ---------- */
const FILL_IN = /^(um|uh|like|basically|actually|you-know|hmm)$/i;
const START = /^(the|my|we|she|he|it|you|they|this|our|please|could|let|have|save|go|always|one|if|in|may|what|there|a|an|today|regular)$/i;
const clean = s => s.replace(/[.?!]+$/, "");
export const fillerBases = (live = []) => [...new Set([
  ...DAYS.flatMap(d => [...d.words.map(w => w.e), ...d.builds, ...d.fixes.map(f => f.ok)]), ...live
].map(clean))].filter(s => { const w = s.split(" "); return w.length >= 5 && w.length <= 13 && !/[.?!]/.test(s) && !w.some(x => FILL_IN.test(x.replace(/\W+$/, ""))); });
export function addFillers(base) {
  const w = base.split(" ").map(x => ({ w: x, f: false })), n = w.length > 8 ? 4 : 3;
  const atStart = START.test(w[0].w) && Math.random() < .4;
  const gaps = shuf(w.slice(1).map((_, i) => i + 1)).slice(0, atStart ? n - 1 : n).sort((a, b) => b - a);
  const mid = shuf(["um", "uh", "like", "basically", "actually", "you-know"]);
  for (const g of gaps) w.splice(g, 0, { w: mid.pop(), f: true });
  if (atStart) { w[0].w = w[0].w.toLowerCase(); w.unshift({ w: one(["Well", "So"]), f: true }); }
  return w;
}

/* ---------- Topic Spinner ---------- */
const PLACE = ["Jaipur", "my neighbourhood", "a railway station", "a wedding", "a hospital", "a bank", "a village fair", "my old school", "a busy market", "a coaching class", "an airport", "a cinema hall"];
const THING = ["mobile phones", "social media", "online shopping", "tuition classes", "street food", "public transport", "exams", "cricket", "video games", "Indian weddings", "artificial intelligence", "working from home", "advertisements", "school uniforms", "digital payments", "hostel life", "junk food", "government jobs", "private jobs", "pets", "news channels", "short videos", "books", "computer courses"];
const PERSON = ["my best friend", "my mother", "a teacher", "a shopkeeper I know", "a neighbour", "a famous leader", "a player I admire", "a singer I like", "my grandparents", "a helpful stranger", "a younger child", "my first boss"];
const DO = ["cook a simple meal", "save money every month", "prepare for an exam", "make a new friend", "use a computer", "stay healthy", "speak in front of people", "plan a family trip", "calm down when angry", "learn English at home", "buy a good phone", "write a resume", "wake up early", "handle a rude customer", "start a small business"];
const TIME = ["I got lost", "I laughed a lot", "I helped someone", "I made a big mistake", "I was very nervous", "I won something", "I missed a bus or train", "I surprised my family", "I tried a new food", "I learned something online", "I waited for a long time", "I changed my mind", "I kept a promise", "I spoke to a stranger"];
const IF = ["I had one free year", "I could meet any famous person", "I became the principal for a day", "there was no internet for a week", "I could speak ten languages", "I got a job in another city", "I could travel to the past", "money was not a problem", "I owned a restaurant", "I could change one law", "I were a teacher for a day", "I found a lost wallet"];
const VS = ["Tea or coffee", "Summer or winter", "Trains or buses", "Online class or classroom", "Movies at home or in a hall", "Job or own business", "Saving or spending", "Mountains or beaches", "Calling or texting", "Big family or small family", "Books or videos", "Home food or restaurant food", "Government job or private job", "Village school or city school"];
const cap = s => s[0].toUpperCase() + s.slice(1);
export const topicPool = (live = []) => [...new Set([
  ...TOPICS, ...live, ...VS.map(x => x + ", and why"),
  ...PLACE.flatMap(p => ["Describe " + p + " to a visitor", "What I notice first at " + p, "A small problem at " + p + " and how to fix it", "The sounds and smells at " + p, "What people do all day at " + p, "A funny thing that can happen at " + p, "Rules everyone should follow at " + p]).map(s => s.replace(/at (Jaipur|my neighbourhood)/, "in $1")),
  ...THING.flatMap(t => ["The good and bad side of " + t, "How " + t + " will change in ten years", "What my family thinks about " + t, "My own experience with " + t, "What old people say about " + t, "One rule I would make about " + t, "What a child should know about " + t, "Life without " + t]),
  ...PERSON.flatMap(p => ["Something I learned from " + p, "Describe " + p + " in detail", "A gift I would choose for " + p, "Three questions I want to ask " + p, "A normal day in the life of " + p, "Why I respect " + p]),
  ...DO.flatMap(d => ["How to " + d, "Why it is hard to " + d, "Common mistakes when you try to " + d, "Teach a friend to " + d, "The best time and place to " + d]),
  ...TIME.flatMap(t => ["A time when " + t, "What I felt when " + t, "What I learned when " + t]),
  ...IF.map(i => "If " + i)
].map(cap))];
