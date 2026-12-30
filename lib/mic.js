"use client";
import { hush } from "./voice";
/* One microphone for the whole app. The browser only records; the text is made on this computer by /api/listen, so it works the same in every browser.
   on.words(final, partial), on.state(bool), on.msg(text), on.busy(bool) */
const MUTED = "No sound is coming from the microphone. It may be muted. Turn it on in the computer's sound settings.";
const UNHEARD = "I could not hear any words. Speak a little louder, close to the microphone.";
let live = null, starting = null, ending = null;
export const mic = {
  on: {}, listening: false,
  can: () => typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && !!window.AudioWorkletNode,
  /* Loads the speech models early, so the first answer is quick. */
  ready() { fetch("/api/listen").catch(() => {}); },
  set(v) { mic.listening = v; mic.on.state?.(v); },
  /* quiet: the microphone turns itself off after this many seconds without words. */
  start(quiet = 2) { if (live || starting) return starting; return starting = begin(quiet).finally(() => { starting = null; }); },
  /* Returns when every spoken word is on the screen. */
  async stop(closing) {
    if (starting) await starting;
    const me = live; if (me) { live = null; ending = finish(me, closing).finally(() => { ending = null; }); }
    if (ending) await ending;
  }
};
async function finish(me, closing) {
  me.stream.getTracks().forEach(t => t.stop()); me.node.port.onmessage = null; me.ctx.close().catch(() => {}); clearTimeout(me.timer);
  mic.set(false); mic.on.busy?.(true); me.ended = true; me.wake?.(); await me.sent;
  if (!closing) { mic.on.busy?.(false); if (!me.talked && !me.failed) mic.on.msg?.(me.sound ? UNHEARD : MUTED); }
  await new Promise(r => setTimeout(r, 60));
}
/* Sends the sound in small pieces, one after the other, and shows the words as they come. */
async function send(me) {
  for (;;) {
    const end = me.ended; if (!end && me.size < me.rate * .3) { await new Promise(r => { me.wake = r; }); continue; }
    const body = new Int16Array(me.size); let i = 0; for (const b of me.blocks) for (const v of b) body[i++] = Math.max(-1, Math.min(1, v)) * 32767; me.blocks = []; me.size = 0;
    try {
      const r = await fetch(`/api/listen?id=${me.id}&rate=${me.rate}&end=${end ? 1 : 0}`, { method: "POST", body, signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(r.status);
      const j = await r.json(); me.talked ||= j.talked; if (j.fin || j.part !== me.part) me.words(j.fin ? " " + j.fin : "", j.part); me.part = j.part;
      if (!me.ended && j.quiet >= (me.talked ? me.quiet : 10)) mic.stop();
    } catch { me.failed = true; mic.on.msg?.("Your words could not be written down. Please try again or type."); if (!me.ended) mic.stop(); return; }
    if (end) return;
  }
}
async function begin(quiet) {
  if (ending) await ending; hush(); if (!mic.can()) return mic.on.msg?.("This browser has no microphone support. Please type below.");
  const words = mic.on.words; let stream, ctx;
  const off = () => { stream?.getTracks().forEach(t => t.stop()); ctx?.close().catch(() => {}); };
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    ctx = new AudioContext(); await ctx.audioWorklet.addModule("/mic-worklet.js"); await ctx.resume();
  } catch (e) {
    off(); return mic.on.msg?.(e.name === "NotAllowedError" ? "The microphone is blocked. Click the microphone icon in the address bar and allow it." : e.name === "NotFoundError" ? "No microphone was found. Connect one, or type your answer." : "The microphone could not start. Close other apps that use it and try again.");
  }
  if (!words || mic.on.words !== words) return off(); /* the task was closed meanwhile */
  const node = new AudioWorkletNode(ctx, "mic", { numberOfOutputs: 0 }), me = live = { id: Math.random().toString(36).slice(2, 10).padEnd(8, "0"), stream, ctx, node, words, quiet, rate: ctx.sampleRate, blocks: [], size: 0, part: "", sound: false, talked: false, ended: false };
  node.port.onmessage = ({ data }) => { me.sound ||= data.some(v => v !== 0); me.blocks.push(data); me.size += data.length; if (me.size >= me.rate * .3) me.wake?.(); };
  me.source = ctx.createMediaStreamSource(stream); me.source.connect(node); me.sent = send(me);
  me.timer = setTimeout(() => { if (live === me && !me.sound) mic.on.msg?.(MUTED); }, 2500);
  mic.set(true);
}
