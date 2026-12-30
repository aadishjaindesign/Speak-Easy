/* Turns sound of any sample rate into 16 kHz, block by block, without gaps between the blocks. */
export function to16k(rate) {
  const step = rate / 16000, cut = Math.min(.5, .46 / step), half = Math.ceil(12 * Math.max(1, step)); let buf = new Float32Array(half), pos = half;
  return b => {
    const a = new Float32Array(buf.length + b.length); a.set(buf); a.set(b, buf.length); const out = [];
    for (; pos + half < a.length; pos += step) { let s = 0, w = 0; for (let i = Math.ceil(pos - half); i <= pos + half; i++) { const x = i - pos, k = (x ? Math.sin(2 * Math.PI * cut * x) / (Math.PI * x) : 2 * cut) * (.5 + .5 * Math.cos(Math.PI * x / (half + 1))); s += (a[i] || 0) * k; w += k; } out.push(s / w); }
    const from = Math.max(0, Math.floor(pos) - half); buf = a.slice(from); pos -= from; return Float32Array.from(out);
  };
}
/* Follows one recording. isTalk(frame) says if a 512-sample frame is a human voice, write(sound) turns sound into text.
   add() returns { fin: finished text, part: text so far of the sentence being spoken, quiet: seconds since the last word, talked } */
export function listener(isTalk, write, { pause = 1, every = .8, longest = 22 } = {}) {
  const F = 512, sec = n => n * F / 16000; let rest = new Float32Array(0), seg = [], on = false, quiet = 0, talked = false, last = 0, part = "", held = 0;
  const text = () => { const a = new Float32Array(seg.length * F); seg.forEach((f, i) => a.set(f, i * F)); return write(a).trim(); };
  return {
    add(b, end = false) {
      const a = new Float32Array(rest.length + b.length), done = []; a.set(rest); a.set(b, rest.length); let i = 0;
      const close = () => { const t = text(); if (t) done.push(t); seg = []; on = false; part = ""; last = 0; };
      for (; i + F <= a.length; i += F) {
        const f = a.slice(i, i + F), v = isTalk(f); seg.push(f);
        if (v) { on = talked = true; quiet = 0; } else quiet++;
        if (!on) { if (sec(seg.length) > .6) seg.shift(); } else if (sec(quiet) >= pause || sec(seg.length) > longest && !v || sec(seg.length) > longest + 6) close();
      }
      rest = a.slice(i); held = seg.length;
      if (end) { if (on) close(); } else if (on && sec(held - last) >= every && sec(quiet) < .5) { part = text(); last = held; }
      return { fin: done.join(" "), part, quiet: sec(quiet), talked };
    }
  };
}
