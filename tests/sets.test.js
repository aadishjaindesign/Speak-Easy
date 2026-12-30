import test from "node:test";
import assert from "node:assert/strict";
import { DAYS } from "../lib/days.js";
import { baseSet, clearWords, okBuild, okFix, okTalk, okWord, pickSet, plan, remix, take } from "../lib/sets.js";

test("a student gets a new set every time until all are seen, then the oldest", () => {
  const ids = ["base", "a", "b", "c"], st = { id: "s1" }, got = []; for (let i = 0; i < 4; i++) got.push(take(st, 1, "fix", ids, []));
  assert.deepEqual(new Set(got), new Set(ids)); assert.equal(take(st, 1, "fix", ids, []), got[0]);
});
test("what the Today page shows is what opens", () => { const st = { id: "x" }, ids = ["base", "a", "b"]; for (let i = 0; i < 9; i++) { const n = plan(st, 2, ids, []).next.talk; assert.equal(take(st, 2, "talk", ids, []), n); } });
test("different students get different sets first", () => {
  const ids = ["base", "a", "b"], all = [1, 2, 3].map(i => ({ id: "s" + i })); assert.equal(new Set(all.map(s => take(s, 1, "words", ids, all))).size, 3);
});
test("new sets are used as soon as they arrive", () => { const st = { id: "s" }; take(st, 1, "build", ["base"], []); st.q.d1.next = {}; assert.equal(pickSet(["base", "new"], "build", 1, st), "new"); });
test("bad AI content is thrown away", () => {
  assert.ok(okWord({ w: "Hometown", m: "the place where you grew up", e: "My hometown is small and quiet." }));
  assert.equal(okWord({ w: "help", m: "to help a person", e: "I help my mother at home." }), null);
  assert.equal(okWord({ w: "market", m: "a place to buy things", e: "He went out to buy things." }), null);
  assert.equal(okWord({ w: "bazaar", m: "बाज़ार", e: "The bazaar is open all day." }), null);
  assert.equal(okFix({ ok: "I am fine.", bad: ["I am fine", "I is fine."], why: "Use am." }), null);
  assert.equal(okBuild("Yes, I can do that today"), null); assert.equal(okTalk({ role: "Ravi, a guard", scene: "At the gate.", lines: ["Hi?"] }), null);
  const w = ["a", "b"].map(w => ({ w })); assert.equal(clearWords(w, [["a", "b"], ["b"]], 2), null); assert.equal(clearWords(w, [["a"], ["b"]], 2).length, 2);
});
test("the built-in sets have the same shape", () => { for (const d of DAYS) { const b = baseSet(d.n); assert.equal(b.words.length, 5); assert.equal(b.talk.lines.length, 5); } });

test("after every set was seen, grammar and sentence tasks are mixed from all sets", () => {
  const sets = [1, 2, 3, 4].map(i => ({ id: "s" + i, words: [i], fixes: [1, 2, 3].map(j => i + "-" + j), builds: [i + "a", i + "b"] })), r = remix(sets[0], sets, "fix");
  assert.equal(new Set(r.fixes).size, 3); assert.deepEqual(r.builds, sets[0].builds); assert.equal(remix(sets[0], sets, "talk"), sets[0]);
  assert.ok(new Set(Array.from({ length: 30 }, () => remix(sets[0], sets, "fix").fixes.join())).size > 20);
});
