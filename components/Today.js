"use client";
import { useEffect, useRef } from "react";
import { DAYS, WEEKS } from "@/lib/days";
import { STAGES, dayScore, did, full, goalSec, isOpen, rec, skills, today } from "@/lib/scoring";
import { useApp } from "./App";
import Icon from "./Icon";
export default function Today() {
  const { S, me: st, sel, setSel, start, loadSets, bank, toast } = useApp(), wave = useRef(null);
  const now = today(st), day = sel && isOpen(st, sel, S.open) ? sel : now, d = DAYS[day - 1], next = st.q?.["d" + day]?.next || {}, coming = k => (bank[day]?.find(s => s.id === next[k]) || d)[k], r = rec(st, day), nx = STAGES.find(([k]) => !r[k]), sk = skills(st);
  useEffect(() => { const w = wave.current, b = w.querySelector(".sel"); w.scrollLeft = b.offsetLeft - w.clientWidth / 2 + 22; }, [day]);
  useEffect(() => { loadSets(day); }, [day, st.id, loadSets]);
  const pick = n => isOpen(st, n, S.open) ? setSel(n) : toast(`First finish 3 tasks from day ${n - 1}`);
  const go = k => { setSel(day); start(k, day); };
  return <><section className="hero"><div className="pad"><div className="wrap hd"><div className="num" aria-label={"Day " + day}>{day}</div>
    <div><p className="sm">{WEEKS.find(w => day >= w.from && day <= w.to).name}</p><h1>{d.title}</h1><p>{d.goal}</p></div>
    <button className="btn w" onClick={() => go(nx ? nx[0] : "talk")}>{nx ? (did(st, day) ? "Continue" : "Start") : "Talk again"}</button></div></div>
    <div className="wave pad" id="wave" ref={wave}>{DAYS.map(x => {
      const s = dayScore(st, x.n), o = isOpen(st, x.n, S.open), h = s != null ? 18 + s * .8 : 24 + 40 * Math.abs(Math.sin(x.n * 1.1));
      return <button key={x.n} className={`${did(st, x.n) === 5 ? "done" : x.n === now ? "now" : ""} ${x.n === day ? "sel" : ""}`} onClick={() => pick(x.n)} aria-label={`Day ${x.n}, ${x.title}${s != null ? ", score " + s : o ? "" : ", locked"}`}><i style={{ "--h": Math.round(h) + "%" }} /><span>{x.n}</span></button>;
    })}</div></section>
    <div className="pad"><div className="wrap"><div className="stats"><span><b>{full(st)}/30</b>days done</span><span><b>{st.streak || 0}</b>day streak</span><span><b>{sk.all ?? "–"}</b>overall score</span><span><b>{st.xp || 0}</b>XP</span></div>
      <div className="steps">{STAGES.map(([k, t, p]) => <button key={k} onClick={() => go(k)} className={r[k] ? "ok" : nx && nx[0] === k ? "next" : ""}><Icon k={k} /><span><strong>{t}</strong><span className="mut">{k === "talk" ? coming("talk").role : k === "speak" ? goalSec(day) + " seconds: " + coming("speak") : p}</span></span><span className="sc">{r[k] ? r[k].s : ""}</span></button>)}</div>
      {st.demo && <p className="mut sm" style={{ paddingBottom: 30 }}>This is sample data. Nothing is saved in the demo.</p>}</div></div></>;
}
