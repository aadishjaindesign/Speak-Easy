/* Question bank on this computer: data/day-1.json ... data/day-30.json and data/games.json */
import fs from "node:fs";
import path from "node:path";
const dir = path.join(/* turbopackIgnore: true */ process.cwd(), "data");
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch { return d; } };
const write = (f, v) => { fs.mkdirSync(dir, { recursive: true }); const p = path.join(dir, f), t = p + "." + process.pid + ".tmp"; fs.writeFileSync(t, JSON.stringify(v, null, 1)); fs.renameSync(t, p); };
/* Only sets that passed the current checks are used. Raise CHECKED when the checks in lib/maker.js get stricter, and older sets disappear. */
const CHECKED = 2;
export const daySets = n => read(`day-${n}.json`, []).filter(s => s.v === CHECKED);
export const addSets = (n, sets) => write(`day-${n}.json`, [...daySets(n), ...sets.map(s => ({ ...s, v: CHECKED }))]);
export const gameBank = () => ({ words: [], topics: [], filler: [], day: "", ...read("games.json", {}) });
export const saveGames = g => write("games.json", g);
