"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { clamp, goalSec, praise, rnd, wordsOf } from "@/lib/scoring";
import { hush, say } from "@/lib/voice";
import { mic } from "@/lib/mic";
import { useApp } from "./App";
import { Shell } from "./Player";
import Icon from "./Icon";

const GOAL = { idle: 6, think: 12, talk: 30, hear: 22 };
function Orb({ mode }) {
  const cv = useRef(null), m = useRef(mode); useEffect(() => { m.current = mode; }, [mode]);
  useEffect(() => {
    const c = cv.current.getContext("2d"), N = 420, calm = matchMedia("(prefers-reduced-motion:reduce)").matches; let raf = 0, amp = 6;
    const draw = t => {
      amp += (GOAL[m.current] - amp) * .08; c.clearRect(0, 0, N, N);
      for (let r = 0; r < 7; r++) {
        const R = 54 + r * 19, sp = m.current === "think" ? 3 : 1; c.beginPath();
        for (let a = 0; a <= 72; a++) { const q = a / 72 * Math.PI * 2, d = R + amp * Math.sin(q * 3 + t / 700 * sp + r * .7) * .5 + amp * Math.sin(q * 5 - t / 430 * sp + r) * .35; c.lineTo(N / 2 + Math.cos(q) * d, N / 2 + Math.sin(q) * d); }
        if (r === 0) { c.fillStyle = "#E31B23"; c.fill(); } else { c.strokeStyle = r % 2 ? "#FFFFFF" : "#E31B23"; c.globalAlpha = 1 - r * .12; c.lineWidth = 4; c.stroke(); c.globalAlpha = 1; }
      }
      if (!calm) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas id="orb" ref={cv} width={420} height={420} aria-hidden="true" />;
}
const api = (body, signal) => fetch("/api/talk", { method: "POST", body: JSON.stringify(body), signal }).then(r => r.status === 200 ? r.json() : null);

export function Talk({ d, done }) {
  const [voice, setVoice] = useState(null), T = d.talk;
  if (voice != null) return <Chat d={d} voice={voice} done={done} />;
  return <Shell><Orb mode="idle" /><h1 style={{ fontSize: "clamp(24px,4vw,36px)" }}>{T.role}</h1><p>{T.scene}</p><p className="mut">Give 5 answers. Say at least 2 sentences each time. Use these words: {d.words.map(w => w.w).join(", ")}.</p><div className="row"><button className="btn w" onClick={() => setVoice(true)}>With voice</button><button className="btn g" onClick={() => setVoice(false)}>Without voice</button></div></Shell>;
}
function Chat({ d, voice, done }) {
  const { toast } = useApp(), T = d.talk, [log, setLog] = useState([{ role: "assistant", content: T.lines[0] }]), [wait, setWait] = useState(""), [skip, setSkip] = useState(false), [text, setText] = useState(""), [mode, setMode] = useState("idle"), [on, setOn] = useState(false), [grading, setGrading] = useState(false), [writing, setWriting] = useState(false);
  const typed = useRef(""), busy = useRef(false), dead = useRef(false), ctl = useRef(null), box = useRef(null), end = useRef(null), msgs = useRef(null), n = log.filter(x => x.role === "user").length;
  const speak = useCallback(async t => { setMode("talk"); await say(t); if (!dead.current) setMode(m => m === "talk" ? "idle" : m); }, []);
  useEffect(() => {
    dead.current = false; mic.ready(); mic.on.busy = setWriting; if (voice) speak(T.lines[0]);
    mic.on.words = (f, p) => { if (f) typed.current = (typed.current + f).trimStart(); setText(typed.current + (p ? " " + p : "")); };
    mic.on.state = v => { setOn(v); setMode(v ? "hear" : "idle"); if (v) typed.current = box.current?.value || ""; };
    return () => { dead.current = true; ctl.current?.abort(); mic.on.words = mic.on.state = mic.on.busy = null; hush(); };
  }, [voice, speak, T]);
  useEffect(() => { msgs.current.scrollTop = 1e9; }, [log, wait, skip]);
  const send = async () => {
    if (busy.current) return; busy.current = true; await mic.stop(); if (dead.current) return;
    const t = (box.current?.value || "").trim(); if (!t) { busy.current = false; return toast("Say or type something first"); }
    hush(); typed.current = ""; setText(""); const now = [...log, { role: "user", content: t.slice(0, 1500) }]; setLog(now);
    if (n + 1 >= 5) return grade(now);
    setMode("think"); setWait("Thinking…"); ctl.current = new AbortController(); const tm = setTimeout(() => setSkip(true), 9000);
    const r = await api({ mode: "reply", n: d.n, set: d.id, log: now }, ctl.current.signal).catch(() => null); clearTimeout(tm); if (dead.current) return;
    const out = typeof r?.text === "string" && r.text || T.lines[n + 1]; setWait(""); setSkip(false); setLog([...now, { role: "assistant", content: out }]); busy.current = false;
    if (voice) speak(out); else setMode("idle"); box.current?.focus({ preventScroll: true });
  };
  const grade = async now => {
    setGrading(true); setMode("think"); setWait("Working out your score…");
    const all = now.filter(x => x.role === "user").map(x => x.content).join(" "), W = wordsOf(all), used = d.words.filter(w => all.toLowerCase().includes(w.w.toLowerCase())), c = v => typeof v === "number" && isFinite(v) ? rnd(clamp(v)) : null;
    ctl.current = new AbortController(); const j = await api({ mode: "grade", n: d.n, set: d.id, words: d.words.map(w => w.w), log: now }, ctl.current.signal).catch(() => null); if (dead.current) return;
    const g = c(j?.grammar), v = c(j?.vocabulary), co = c(j?.confidence), p = c(j?.communication); let r, ex;
    if ([g, v, co, p].every(x => x != null)) {
      r = { s: rnd((g + v + co + p) / 4), g, v, c: co, p, ai: true };
      ex = <><p>Grammar {g} · Words {v} · Confidence {co} · Communication {p}</p>{j.tip && <p className="why">{String(j.tip)}</p>}{(Array.isArray(j.fixes) ? j.fixes : []).slice(0, 3).map((f, i) => <div className="fix2" key={i}><span className="mut">You said: {String(f?.said ?? "")}</span><strong>Better: {String(f?.better ?? "")}</strong></div>)}</>;
    } else {
      const len = W.length / 5, co = rnd(clamp(len / 14 * 100, 10, 90)), v = rnd(clamp(40 + used.length * 12)), p = rnd(clamp(len / 14 * 75 + (/\?/.test(all) ? 15 : 0), 10, 90));
      r = { s: rnd((co + v + p) / 3), v, c: co, p, ai: false };
      ex = <><p>Words {v} · Confidence {co} · Communication {p}</p><p className="why">This is a simple score based on answer length and new words. AI feedback is not available now, so grammar was not checked.</p></>;
    }
    done(r, `You used ${used.length} new ${used.length === 1 ? "word" : "words"}. ${praise(r.s)}`, ex);
  };
  const can = mic.can();
  return <Shell pct={n * 20} cls="talk"><Orb mode={mode} />
    <div className="msgs" id="ms" aria-live="polite" ref={msgs}>{log.map((x, i) => <div key={i} className={"m" + (x.role === "user" ? " me" : "")}><span>{x.content}</span>{x.role !== "user" && <button onClick={() => speak(x.content)}>Listen</button>}</div>)}{wait && <div className="m"><span>{wait}</span>{skip && <button onClick={() => ctl.current?.abort()}>Skip the wait, ask the next question</button>}</div>}<div ref={end} /></div>
    {!grading && <div className="comp">{can ? <button className={"mic" + (on ? " on" : "")} aria-label="Mic" onClick={() => mic.listening ? mic.stop() : mic.start()}><Icon k="speak" /></button> : <span />}
      <textarea id="say" ref={box} aria-label="Your answer" placeholder={writing ? "Writing your words…" : on ? "Listening… speak now" : can ? "Speak or type" : "Type here"} value={text} onChange={e => { typed.current = e.target.value; setText(e.target.value); }} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} /><button className="btn" onClick={send}>Send</button></div>}</Shell>;
}

const FILL = /\b(um+|uh+|hmm+|like|basically|actually|you know)\b/gi;
export function SpeakBox({ topic, G, words, done }) {
  const { toast } = useApp(), [text, setText] = useState(""), [on, setOn] = useState(false), [sec, setSec] = useState(0), [writing, setWriting] = useState(false);
  const typed = useRef(""), t0 = useRef(0), total = useRef(0), used = useRef(false), box = useRef(null), over = useRef(false);
  useEffect(() => {
    let iv = 0; mic.ready(); mic.on.busy = setWriting; const secs = () => total.current + (t0.current ? (performance.now() - t0.current) / 1000 : 0);
    mic.on.words = (f, p) => { if (f) typed.current += f; setText((typed.current + " " + p).trim()); if (box.current) box.current.scrollTop = 1e6; };
    mic.on.state = v => {
      setOn(v);
      if (v && !t0.current) { used.current = true; typed.current = box.current?.value || ""; t0.current = performance.now(); iv = setInterval(() => setSec(secs()), 250); }
      if (!v && t0.current) { total.current = secs(); t0.current = 0; clearInterval(iv); }
    };
    return () => { clearInterval(iv); mic.on.words = mic.on.state = mic.on.busy = null; };
  }, []);
  const ok = async () => {
    if (over.current) return; await mic.stop(); if (over.current) return;
    const t = (box.current?.value || "").trim(), W = wordsOf(t).length, sec = total.current; if (W < 5) return toast("Say a little more, at least 5 words"); over.current = true;
    const fill = (t.match(FILL) || []).length;
    if (used.current && sec > 3) {
      const wpm = rnd(W / sec * 60), sp = wpm < 110 ? wpm / 110 * 100 : wpm <= 165 ? 100 : clamp(100 - (wpm - 165) * 1.2, 40), fl = rnd(sp * .7 + clamp(100 - fill / W * 500) * .3), co = rnd(Math.min(1, sec / G) * 60 + Math.min(1, W / (G * 1.5)) * 40);
      done({ s: rnd((fl + co) / 2), fl, co, wpm, fill, sec: rnd(sec) }, <><p>{rnd(sec)} seconds · {wpm} words per minute · {fill} filler words</p><p className="why">{sec < G ? `Next time, speak for the full ${G} seconds, even if you need to pause.` : wpm < 90 ? "Good length! Now make your pauses a little shorter." : wpm > 165 ? "A little slower. Take a breath after each point." : fill > 3 ? "Good speed. Pause silently instead of saying 'like' or 'actually'." : "Your speed and pauses are both good."}</p></>);
    } else done({ s: rnd(Math.min(1, W / (G * 1.2)) * 80), typed: true }, <p className="why">Typed answers do not count for fluency and confidence. Try again by speaking on a device with a microphone.</p>);
  };
  return <Shell pct={clamp(sec / G * 100)}><p className="mut">Speak for {G} seconds</p><p className="q">{topic}</p>{words && <p className="mut">Use these words: {words.map(w => w.w).join(", ")}</p>}
    {mic.can() ? <><button className={"mic xl" + (on ? " on" : "")} aria-label="Start or stop speaking" onClick={() => mic.listening ? mic.stop() : mic.start(6)}><Icon k="speak" /></button><p style={{ textAlign: "center" }} className="q">{rnd(sec)} / {G} sec</p></> : <p className="why">The microphone does not work on this device. You can practise by typing, but the fluency score needs speaking.</p>}
    <label className="sm">Your words<textarea id="tx" className="live" placeholder={writing ? "Writing your words…" : on ? "Listening… speak now" : ""} ref={box} value={text} onChange={e => { typed.current = e.target.value; setText(e.target.value); }} /></label><div className="row"><button className="btn w" onClick={ok}>See score</button></div></Shell>;
}
export function Speak({ d, done }) { return <SpeakBox topic={d.speak} G={goalSec(d.n)} words={d.words} done={(r, ex) => done(r, praise(r.s), ex)} />; }
