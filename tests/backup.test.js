import test from "node:test";
import assert from "node:assert/strict";
import { makeBackup, restore } from "../lib/backup.js";
import { makeDemo, skills } from "../lib/scoring.js";
const kid = (id, upto, upd) => ({ ...makeDemo(upto), demo: undefined, id, name: "Kid " + id, upd, q: { d1: { next: { fix: "base" }, seen: { fix: ["base", "x1"] }, learned: "base" } }, games: { rush: 90 } });
const store = (...a) => ({ students: Object.fromEntries(a.map(s => [s.id, s])), seen: { class: { words: ["~a"] }, [a[0]?.id]: { words: ["~a"] } } });
test("an empty browser gets everything back", () => {
  const S = store(kid("s1", 20, 5), kid("s2", 3, 6)), N = { students: {}, seen: {} }; assert.deepEqual(restore(N, makeBackup(S)), { added: 2, updated: 0 });
  assert.deepEqual(N.students.s1.days, S.students.s1.days); assert.deepEqual(skills(N.students.s1), skills(S.students.s1)); assert.deepEqual(N.students.s1.q.d1.seen, { fix: ["base", "x1"] }); assert.equal(N.students.s1.games.rush, 90); assert.deepEqual(N.seen.class.words, ["~a"]);
});
test("newer records and new students are never lost", () => {
  const old = makeBackup(store(kid("s1", 5, 5), kid("s2", 9, 50))), S = store(kid("s1", 8, 10), kid("s2", 2, 20), kid("s3", 1, 1));
  assert.deepEqual(restore(S, old), { added: 0, updated: 1 }); assert.equal(Object.keys(S.students["s1"].days).length, 8); assert.equal(Object.keys(S.students["s2"].days).length, 9); assert.ok(S.students.s3);
});
test("wrong or damaged files change nothing dangerous", () => {
  for (const f of ["", "hello", "[]", "null", "{}", '{"app":"speak-easy","students":[]}']) assert.equal(restore({ students: {} }, f), null);
  const S = { students: {} }, r = restore(S, JSON.stringify({ app: "speak-easy", students: { s1: { name: "A", batch: {}, days: { d1: { fix: { s: "x" }, words: { s: 50, z: {} } }, d99: {} }, q: { d1: { seen: { fix: [1, "a"] } } } }, s2: { name: {} }, __proto__x: { name: "B" } } }));
  assert.deepEqual(r, { added: 1, updated: 0 }); assert.deepEqual(S.students.s1.days, { d1: { words: { s: 50 } } }); assert.equal(S.students.s1.batch, "No batch"); assert.deepEqual(S.students.s1.q.d1.seen, { fix: ["a"] });
});
