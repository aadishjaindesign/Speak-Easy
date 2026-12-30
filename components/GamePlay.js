"use client";
import { useEffect, useRef, useState } from "react";
import { clamp, praise, rnd, today } from "@/lib/scoring";
import { addFillers, fillerBases, goesWith, shuf, topicPool, wordPool, wrongFor } from "@/lib/games";
import { useApp } from "./App";
import { Shell } from "./Player";
import { SpeakBox } from "./Speaking";
const W = x => x.w;

/* Picks content once when a game opens, even in StrictMode. */
function useOnce(make) { const r = useRef(null), [v, set] = useState(null); useEffect(() => { r.current ||= make(); set(r.current); }, []); return [v, set]; } // eslint-disable-line react-hooks/exhaustive-deps

export function Rush({ done }) {
  const { getMe, fresh, live } = useApp(), pool = useRef(null), st = useRef({ score: 0, life: 3 }), no = useRef(0);
  const draw = () => { pool.current ||= wordPool(today(getMe()), live("words")); const [w] = fresh("words", pool.current, 1, W); return { id: ++no.current, w, op: shuf([w, ...wrongFor(w, pool.current)]) }; };
  const [q, setQ] = useOnce(() => { return draw(); });
  if (!q) return <Shell pct={100} />;
  const { score, life } = st.current;
  return <Shell pct={100 * life / 3}><RushOne key={q.id} q={q} score={score} life={life} onEnd={ok => { if (ok) st.current.score += 10; else st.current.life--; }} next={() => st.current.life ? setQ(draw()) : done(st.current.score, `${st.current.score / 10} words caught.`)} /></Shell>;
}
function RushOne({ q, score, life, onEnd, next }) {
  const [got, setGot] = useState(null), b = useRef(null), sky = useRef(null), raf = useRef(0), tm = useRef(0), over = useRef(false), cb = useRef({}); cb.current = { onEnd, next };
  const end = (ok, o) => { if (over.current) return; over.current = true; cancelAnimationFrame(raf.current); cb.current.onEnd(ok); setGot(o || {}); tm.current = setTimeout(() => cb.current.next(), ok ? 380 : 1500); };
  useEffect(() => {
    const H = sky.current.clientHeight - b.current.offsetHeight, dur = Math.max(4500, 9000 - score * 18), t0 = performance.now();
    const step = t => { const p = Math.min(1, Math.max(0, (t - t0) / dur)); b.current.style.transform = `translateY(${H * p}px)`; if (p >= 1) end(false); else raf.current = requestAnimationFrame(step); };
    raf.current = requestAnimationFrame(step); return () => { cancelAnimationFrame(raf.current); clearTimeout(tm.current); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <><div className="row" style={{ justifyContent: "space-between" }}><strong>Score {score}</strong><span>{life} {life === 1 ? "life" : "lives"} left</span></div><div className="sky" ref={sky}><b ref={b}>{q.w.w}</b></div>
    <div className="opts">{q.op.map(o => <button key={o.w} disabled={!!got} className={!got ? "" : o === q.w ? "yes" : o === got ? "no" : ""} onClick={() => end(o === q.w, o)}>{o.m}</button>)}</div></>;
}
export function Match({ done }) {
  const { getMe, fresh, live } = useApp(), [up, setUp] = useState([]), [got, setGot] = useState([]), mv = useRef(0), tm = useRef(0);
  const [C] = useOnce(() => {
    const L = fresh("words", wordPool(today(getMe()), live("words")), 6, W, goesWith);
    return shuf(L.flatMap((w, i) => [[i, w.w], [i, w.m]]));
  });
  useEffect(() => () => clearTimeout(tm.current), []);
  if (!C) return <Shell />;
  const tap = i => {
    if (up.length === 2 || up.includes(i) || got.includes(C[i][0])) return; const now = [...up, i]; setUp(now); if (now.length < 2) return; mv.current++;
    if (C[now[0]][0] !== C[i][0]) { tm.current = setTimeout(() => setUp([]), 1100); return; }
    const g = [...got, C[i][0]]; setGot(g); setUp([]); if (g.length === 6) tm.current = setTimeout(() => done(rnd(clamp(100 - (mv.current - 6) * 5, 20)), `${mv.current} moves for 6 pairs.`), 600);
  };
  return <Shell pct={got.length / 6 * 100}><p className="q">Match each word with its meaning</p><div className="match">{C.map((c, i) => { const g = got.includes(c[0]), u = up.includes(i); return <button key={i} aria-label={g || u ? c[1] : "Card " + (i + 1)} className={g ? "got" : u ? "up" : ""} onClick={() => tap(i)}>{g || u ? c[1] : "?"}</button>; })}</div></Shell>;
}
export function Spin({ done }) {
  const { fresh, live } = useApp(), [show, setShow] = useState(""), [stop, setStop] = useState(false), [go, setGo] = useState(false), pool = useRef([]);
  const [topic, setTopic] = useOnce(() => { pool.current = topicPool(live("topics")); return fresh("topics", pool.current, 1)[0]; });
  useEffect(() => {
    if (!topic) return; setStop(false); const L = shuf(pool.current).slice(0, 15); let i = 0; setShow(L[0]);
    const iv = setInterval(() => { if (++i > 14) { clearInterval(iv); setShow(topic); setStop(true); } else setShow(L[i]); }, matchMedia("(prefers-reduced-motion:reduce)").matches ? 20 : 90); return () => clearInterval(iv);
  }, [topic]);
  if (go) return <SpeakBox topic={topic} G={45} done={(r, ex) => done(r.s, praise(r.s), ex)} />;
  return <Shell><p className="mut">Your topic</p><p className="big" id="tp" style={{ minHeight: "3.3em" }}>{show}</p><div className="row"><button className="btn w" disabled={!stop} onClick={() => setGo(true)}>Speak on this</button><button className="btn g" disabled={!stop} onClick={() => setTopic(fresh("topics", pool.current, 1)[0])}>Another topic</button></div></Shell>;
}
export function Filler({ done }) {
  const { fresh, live } = useApp(), [i, setI] = useState(0), [hit, setHit] = useState([]), sum = useRef({ good: 0, bad: 0 });
  const [R] = useOnce(() => { return fresh("filler", fillerBases(live("filler")), 3).map(addFillers); });
  if (!R) return <Shell />;
  const T = R[i], next = () => {
    for (const j of hit) T[j].f ? sum.current.good++ : sum.current.bad++;
    if (i < 2) { setHit([]); return setI(i + 1); }
    const tot = R.flat().filter(x => x.f).length, { good, bad } = sum.current; done(rnd(clamp((good - bad * .5) / tot * 100)), `You caught ${good} of ${tot} fillers.`);
  };
  return <Shell pct={i / 3 * 100}><p className="q">Tap the useless words</p><p className="mut">This line has {T.filter(x => x.f).length} fillers.</p><div className="fill">{T.map((x, j) => <button key={i + "-" + j} disabled={hit.includes(j)} className={!hit.includes(j) ? "" : x.f ? "hit" : "bad"} onClick={() => setHit([...hit, j])}>{x.w === "you-know" ? "you know" : x.w}</button>)}</div><div className="row"><button className="btn w" onClick={next}>Next</button></div></Shell>;
}
