import test from "node:test";
import assert from "node:assert/strict";
import { DAYS } from "../lib/days.js";
import { BANK } from "../lib/wordbank.js";
import { code, takeFresh, wordPool, wrongFor, clash, goesWith, fillerBases, addFillers, topicPool } from "../lib/games.js";

test("every word appears once and has a meaning", () => {
  const all = [...DAYS.flatMap(d => d.words), ...BANK].map(w => w.w.toLowerCase());
  assert.deepEqual(all.filter((w, i) => all.indexOf(w) !== i), []);
  assert.deepEqual(BANK.filter(w => !w.w || !w.m), []);
});
test("nothing repeats while new items are left, also for different students", () => {
  for (const [pool, n, key, fits] of [[wordPool(1), 6, w => w.w, goesWith], [fillerBases(), 3], [topicPool(), 1]]) {
    const mine = {}; let all = []; const got = new Set(), rounds = Math.floor(pool.length / n * .8);
    for (let i = 0; i < rounds; i++) { const who = i % 3, r = takeFresh(pool, n, mine[who], all, key, fits); mine[who] = r.mine; all = r.all; assert.equal(r.items.length, n); for (const x of r.items) { const k = key ? key(x) : x; assert.ok(!got.has(k), "repeat: " + k); got.add(k); } }
    console.log(`pool ${pool.length}, ${rounds} rounds without a repeat`);
  }
});
test("when the class has seen everything, a student first gets what is new to them, then their oldest", () => {
  const P = ["a", "b", "c", "d"]; assert.deepEqual(new Set(takeFresh(P, 2, ["c", "a"], ["d", "c", "b", "a"]).items), new Set(["b", "d"]));
  assert.deepEqual(new Set(takeFresh(P, 2, ["c", "a", "d", "b"], P).items), new Set(["c", "a"]));
});
test("the short codes are different for all game content", () => {
  for (const L of [wordPool(30).map(w => w.w), fillerBases(), topicPool()]) assert.equal(new Set(L.map(x => code(x))).size, new Set(L.map(x => x.toLowerCase())).size);
});
test("wrong options never clash with the right answer", () => {
  const P = wordPool(30);
  for (const w of P) { const o = wrongFor(w, P); assert.equal(o.length, 2); assert.ok(!clash(w, o[0]) && !clash(w, o[1]) && !clash(o[0], o[1])); }
});
test("removing the fillers gives back the real sentence", () => {
  for (const b of fillerBases()) { const t = addFillers(b), f = t.filter(x => x.f); assert.ok(f.length >= 3 && f.length <= 4); assert.equal(t.filter(x => !x.f).map(x => x.w).join(" ").toLowerCase(), b.toLowerCase()); }
});
test("a meaning never gives away its own word", () => {
  const all = [...DAYS.flatMap(d => d.words), ...BANK];
  assert.deepEqual(all.filter(w => new RegExp("\\b" + w.w + "\\b", "i").test(w.m)).map(w => w.w + ": " + w.m), []);
  assert.deepEqual(all.filter(w => w.m.length > 48).map(w => w.w + ": " + w.m), []);
});
