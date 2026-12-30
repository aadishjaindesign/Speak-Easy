/* Which file holds the audio of a line. Used by the browser, the server and the make-voice script. */
import { DAYS } from "./days.js";
export const VOICE = "af_heart", SLOW = 0.74;
/* Sentences are a little slower than normal. Single words use speed 1: below that the voice adds a faint "a" before the word. */
const SPECIAL = { suggest: 1.1 };
export const speedOf = t => SPECIAL[t] || (t.includes(" ") ? 0.9 : 1);
export const norm = t => String(t).replace(/\s+/g, " ").trim();
export function clipName(text, slow = false) {
  const s = (slow ? "slow|" : "") + norm(text);
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
export function allClips() {
  const m = new Map(), add = (text, slow = false) => m.set(clipName(text, slow), { text: norm(text), slow });
  for (const d of DAYS) {
    for (const w of d.words) { add(w.w, true); add(w.w); add(w.e); }
    d.builds.forEach(x => add(x)); d.talk.lines.forEach(x => add(x));
  }
  return m;
}
