import test from "node:test";
import assert from "node:assert/strict";
import { listener, to16k } from "../lib/sound.js";
const tone = (hz, rate, n) => Float32Array.from({ length: n }, (_, i) => Math.sin(2 * Math.PI * hz * i / rate)), rms = a => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
test("48 and 44.1 kHz sound becomes clean 16 kHz sound, in pieces of any size", () => {
  for (const rate of [48000, 44100, 16000]) { const all = tone(1000, rate, rate), f = to16k(rate), out = []; for (let i = 0; i < all.length; i += 2048) out.push(...f(all.slice(i, i + 2048)));
    assert.ok(Math.abs(out.length - 16000) < 40, rate + ": " + out.length); const want = tone(1000, 16000, out.length); assert.ok(rms(out.slice(200).map((v, i) => v - want[i + 200])) < .03, "tone changed at " + rate); }
  assert.ok(rms(to16k(48000)(tone(12000, 48000, 48000)).slice(100)) < .02, "high sounds must not fold back");
});
const ear = o => listener(f => f[0] > .5, a => a.length ? "words" : "", o), snd = (s, v) => new Float32Array(Math.round(s * 16000)).fill(v), feed = (l, s, v) => { const out = []; for (let i = 0; i < s / .3; i++) out.push(l.add(snd(.3, v))); return out; };
test("text comes while speaking, and quiet time counts after the last word", () => {
  const l = ear(); assert.ok(feed(l, 3, 0).every(r => !r.talked && !r.fin && !r.part)); assert.ok(feed(l, 3, 1).some(r => r.part === "words"));
  const q = feed(l, 2.4, 0); assert.equal(q.filter(r => r.fin === "words").length, 1); assert.ok(q.at(-1).quiet > 2); assert.equal(q.at(-1).part, "");
});
test("the last words are kept when the student stops at once", () => { const l = ear(); feed(l, 1.2, 1); assert.equal(l.add(snd(.1, 1), true).fin, "words"); });
test("a long answer without pauses is written in parts", () => { const r = feed(ear(), 60, 1); assert.equal(r.filter(x => x.fin).length, 2); });
