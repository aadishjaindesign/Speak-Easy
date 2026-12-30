/* npm run voice: makes an mp3 in public/voice for every spoken line in days.js and skips the ones that exist. Needs ffmpeg.
   To use two processes: SHARD=0/2 npm run voice & SHARD=1/2 npm run voice */
import fs from "node:fs";
import { CLEAN, toMp3 } from "../lib/mp3.js";
import { SLOW, allClips, clipName } from "../lib/clip.js";
import { speech } from "../lib/kokoro.js";
const [k, n] = (process.env.SHARD || "0/1").split("/").map(Number), out = "public/voice", file = id => `${out}/${id}.mp3`;
fs.mkdirSync(out, { recursive: true });
/* Slow words are the normal recording stretched, which sounds cleaner than asking the voice to speak slowly. */
const normal = [...allClips()].filter(([, c]) => !c.slow), slow = new Set([...allClips()].filter(([, c]) => c.slow).map(([, c]) => c.text));
let made = 0;
for (const [id, { text }] of normal.filter((_, i) => i % n === k)) {
  if (!fs.existsSync(file(id))) { made++; await toMp3("pipe:0", CLEAN, file(id), Buffer.from((await speech(text)).toWav())); }
  if (slow.has(text) && !fs.existsSync(file(clipName(text, true)))) { made++; await toMp3(file(id), "atempo=" + SLOW, file(clipName(text, true))); }
}
console.log(`part ${k + 1}/${n}: ${made} new clips`);
