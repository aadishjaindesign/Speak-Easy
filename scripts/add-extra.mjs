/* Adds the hand-written sets in content/*.txt to the question bank. Safe to run again: sets already there are skipped.
   One set = 5 lines word|meaning|example, 3 lines correct|wrong|wrong|why, 1 line sentence|sentence, 1 line role|scene|5 lines, 1 line speaking task. */
import fs from "node:fs";
import { addSets, daySets } from "../lib/files.js";
import { baseSet, okBuild, okFix, okSpeak, okTalk, okWord, same } from "../lib/sets.js";
let added = 0, bad = 0;
for (const f of fs.readdirSync("content").filter(f => f.endsWith(".txt")).sort()) for (const part of fs.readFileSync("content/" + f, "utf8").split(/^@/m).slice(1)) {
  const [head, ...rows] = part.trim().split("\n"), n = +head; if (rows.length % 11) { console.log(`day ${n}: ${rows.length} lines, not a multiple of 11`); bad++; continue; }
  for (let i = 0; i < rows.length; i += 11) {
    const r = rows.slice(i, i + 11).map(x => x.split("|")), file = +f.match(/\d+/)[0], id = `x${file > 4 ? file + "-" : ""}${n}-${i / 11 + 1}`; if (daySets(n).some(s => s.id === id)) continue;
    const base = new Set(baseSet(n).words.map(w => w.w.toLowerCase())), miss = [], ok = (v, what) => { if (!v) miss.push(what); return v; };
    const words = r.slice(0, 5).map(([w, m, e]) => ok(okWord({ w, m, e }, base), w)), fixes = r.slice(5, 8).map(([o, a, b, why]) => ok(okFix({ ok: o, bad: [a, b], why }), o)), builds = r[8].map(b => ok(okBuild(b), b));
    const talk = ok(okTalk({ role: r[9][0], scene: r[9][1], lines: r[9].slice(2) }), "talk: " + r[9][0]), speak = ok(okSpeak(rows[i + 10]), "speak");
    if (new Set(words.map(w => w?.w)).size < 5 || builds.length !== 2) miss.push("repeat or build count");
    if (miss.length) { bad++; console.log(`day ${n} set ${i / 11 + 1}:`, miss.join(" / ")); } else { addSets(n, [{ id, words, fixes, builds, talk, speak }]); added++; }
  }
}
console.log(added, "sets added,", bad, "with problems");
