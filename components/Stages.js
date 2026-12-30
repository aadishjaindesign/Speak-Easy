"use client";
import { useState } from "react";
import { mean, praise, rnd } from "@/lib/scoring";
import { shuf } from "@/lib/games";
import { say } from "@/lib/voice";
import { Shell } from "./Player";

function Mcq({ make, base = 0, done }) {
  const [qs] = useState(() => make().map(q => ({ ...q, op: shuf([q.ok, ...q.bad]) }))), [i, setI] = useState(0), [right, setRight] = useState(0), [got, setGot] = useState(null), q = qs[i];
  const pick = o => { setGot(o); if (o === q.ok) setRight(right + 1); };
  const next = () => { if (i + 1 < qs.length) { setI(i + 1); setGot(null); } else done(right); };
  return <Shell pct={base + (100 - base) * i / qs.length}><p className="mut">{q.lead}</p><p className="q">{q.q}</p>
    <div className="opts">{q.op.map(o => <button key={i + o} disabled={got != null} onClick={() => pick(o)} className={got == null ? "" : o === q.ok ? "yes" : o === got ? "no" : ""}>{o}</button>)}</div>
    <div>{got != null && <><div className="why" role="status"><strong>{got === q.ok ? "Correct!" : "Correct answer: " + q.ok}</strong>{q.why && <p>{q.why}</p>}</div><p style={{ marginTop: 16 }}><button className="btn w" autoFocus onClick={next}>Next</button></p></>}</div></Shell>;
}
export function Words({ d, done }) {
  const [i, setI] = useState(0), w = d.words[i];
  if (!w) return <Mcq base={40} done={r => done({ s: r * 10 }, `${r} out of 10 correct. ${praise(r * 10)}`)} make={() => {
    const bad = (x, f) => shuf(d.words.filter(y => y !== x)).slice(0, 2).map(y => y[f]);
    return [...shuf(d.words).map(x => ({ lead: "What does this word mean?", q: x.w, ok: x.m, bad: bad(x, "m"), why: x.e })),
      ...shuf(d.words).map(x => ({ lead: "Which word fits the blank?", q: x.e.replace(new RegExp("\\b" + x.w + "\\b", "i"), "_____"), ok: x.w, bad: bad(x, "w"), why: x.w + ": " + x.m }))];
  }} />;
  /* First slowly, then at normal speed, then in a sentence, so the pronunciation is easy to follow. */
  return <Shell pct={i * 8}><p className="mut">New word {i + 1} / 5</p><p className="big">{w.w}</p><p className="q">{w.m}</p><p className="why">{w.e}</p><div className="row"><button className="btn w" onClick={() => setI(i + 1)}>{i < 4 ? "Next word" : "Start quiz"}</button><button className="btn g" onClick={() => say([{ text: w.w, slow: true }, w.w, w.e])}>Listen</button></div></Shell>;
}
export function Fix({ d, done }) {
  return <Mcq make={() => shuf(d.fixes).map(f => ({ lead: "Choose the correct sentence", q: "Which one should you say?", ok: f.ok, bad: f.bad, why: f.why }))} done={r => { const s = rnd(r / 3 * 100); done({ s }, `${r} out of 3 correct. ${praise(s)}`); }} />;
}
export function Build({ d, done }) {
  const [i, setI] = useState(0), [sc, setSc] = useState([]);
  return <BuildOne key={i} i={i} text={d.builds[i]} done={v => { const a = [...sc, v]; if (i < 1) { setSc(a); setI(1); } else { const s = rnd(mean(a)); done({ s }, praise(s)); } }} />;
}
function BuildOne({ i, text, done }) {
  const ans = text.split(" "), [bank] = useState(() => { let b = shuf(ans); while (b.join(" ") === text) b = shuf(ans); return b; });
  const [pick, setPick] = useState([]), [tries, setTries] = useState(0), [fb, setFb] = useState(false), [res, setRes] = useState(null);
  const check = () => { const ok = pick.map(p => bank[p]).join(" ") === text, t = tries + 1; setTries(t); if (!ok && t < 2) return setFb(true); setRes({ ok, v: ok ? (t === 1 ? 100 : 60) : 20 }); };
  if (res) return <Shell pct={(i + 1) * 50}><p className="mut">{res.ok ? "Exactly right!" : "The correct sentence is:"}</p><p className="q">{text}</p><div className="row"><button className="btn w" autoFocus onClick={() => done(res.v)}>Next</button><button className="btn g" onClick={() => say(text)}>Listen and repeat</button></div></Shell>;
  return <Shell pct={i * 50}><p className="q">Put the words in the right order</p>
    <div className="chips slot" aria-label="Your sentence">{pick.map((p, j) => <button key={p} onClick={() => { setFb(false); setPick(pick.filter((_, x) => x !== j)); }}>{bank[p]}</button>)}</div>
    <div className="chips">{bank.map((w, j) => <button key={j} disabled={pick.includes(j)} onClick={() => { setFb(false); setPick([...pick, j]); }}>{w}</button>)}</div>
    <div role="status">{fb && <p className="why">The order is a little different. Try once more.</p>}</div><div className="row"><button className="btn w" disabled={pick.length < ans.length} onClick={check}>Check</button></div></Shell>;
}
