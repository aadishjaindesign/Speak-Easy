"use client";
/* Voice: 1) recorded neural clip  2) neural voice from the server  3) the best voice in the browser. */
import { SLOW, allClips, clipName, norm } from "./clip";
const recorded = new Set(allClips().keys()), url = t => `/api/tts?t=${encodeURIComponent(t)}`;
/* New lines are made sentence by sentence, so the first one plays while the next is being made. */
const parts = t => t.split(/(?<=[.?!]["']?)(?<!\b(?:Mr|Mrs|Ms|Dr|St)\.)\s+/).reduce((a, s) => { if (a.length && a.at(-1).length < 12) a[a.length - 1] += " " + s; else a.push(s); return a; }, []);
/* Gets new lines ready one by one, so "Listen" plays at once. */
let warming = 0;
export async function warm(lines) {
  const my = ++warming;
  for (const t of lines.map(norm).flatMap(t => recorded.has(clipName(t)) ? t : parts(t))) { if (my !== warming) return; if (!recorded.has(clipName(t))) try { await (await fetch(url(t))).arrayBuffer(); } catch { return; } }
}
let el = null, turn = 0, stop = null;
const play = (src, my, rate = 1) => new Promise(ok => {
  if (my !== turn) return ok(true);
  el ||= new Audio(); const end = v => { el.onended = el.onerror = null; stop = null; ok(v); };
  stop = () => end(true); el.onended = () => end(true); el.onerror = () => end(false);
  el.src = src; el.playbackRate = rate; el.play().catch(e => { if (e.name !== "AbortError") end(false); });
});
export function hush() { turn++; el?.pause(); stop?.(); try { speechSynthesis.cancel(); } catch {} }
const rank = v => /espeak|festival|pico/i.test(v.voiceURI + v.name) ? -9 : (/natural|neural|online|premium|enhanced|siri/i.test(v.name) ? 6 : /google/i.test(v.name) ? 5 : 0) + (/^en[-_](IN|US|GB)/i.test(v.lang) ? 2 : 0) + (v.default ? 1 : 0);
function browserSay(text, slow) {
  if (!window.speechSynthesis) return Promise.resolve();
  return new Promise(r => {
    const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().filter(x => /^en/i.test(x.lang)).sort((a, b) => rank(b) - rank(a))[0];
    if (v) u.voice = v; u.lang = v?.lang || "en-IN"; u.rate = slow ? .65 : .88; u.onend = u.onerror = r; speechSynthesis.speak(u); setTimeout(r, 2500 + text.length * 130);
  });
}
/* say("line") or say([{text, slow}, "line"]) */
export async function say(list) {
  hush(); const my = turn;
  for (const x of [].concat(list)) {
    const text = norm(x.text ?? x), slow = !!x.slow; if (my !== turn) return;
    if (recorded.has(clipName(text, slow)) && await play(`/voice/${clipName(text, slow)}.mp3`, my)) { await new Promise(r => setTimeout(r, 220)); continue; }
    const all = parts(text), get = t => fetch(url(t)).then(r => r.arrayBuffer()).catch(() => {});
    if (all[1]) get(all[0]); /* asked first, so it is made first */
    for (const [i, t] of all.entries()) {
      if (my !== turn) return; if (all[i + 1]) get(all[i + 1]);
      if (!await play(url(t), my, slow ? SLOW : 1) && my === turn) await browserSay(t, slow); await new Promise(r => setTimeout(r, 160));
    }
  }
}
