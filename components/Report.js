"use client";
import { SKILLS, TIPS, band, full, rec, repText, skills } from "@/lib/scoring";
import { DAYS } from "@/lib/days";
import { useApp } from "./App";
export const useCopy = () => { const { toast } = useApp(); return async t => { try { await navigator.clipboard.writeText(t); toast("Copied"); } catch { toast("Could not copy. Please try again"); } }; };
export function MyReport() { return <Report st={useApp().me} />; }
export function Report({ st }) {
  const copy = useCopy(); if (!st) return null;
  const k = skills(st), have = SKILLS.filter(([x]) => k[x]), hi = [...have].sort((a, b) => k[b[0]].v - k[a[0]].v), n = full(st), done = n === 30, sp = DAYS.map(d => rec(st, d.n).speak).filter(x => x?.wpm);
  return <><section className="red sec pad"><div className="wrap rep"><div><p>{st.name} · {st.batch}</p><div className="num">{k.all ?? "–"}</div><h1 style={{ fontSize: "clamp(24px,3.4vw,38px)", marginTop: 14 }}>{band(k.all, n)}</h1><p style={{ marginTop: 8 }}>{done ? "30 days complete. This is your final score." : n + (n === 1 ? " day" : " days") + " complete. Your final report comes on day 30."}</p></div>
    <div className="skills">{SKILLS.map(([x, t]) => { const s = k[x]; return <div className="sk" key={x}><strong>{t}</strong><span>{s ? <>{s.v}{s.n > 3 && <> <span className="sm">(started at {s.a}, now {s.z})</span></>}</> : "No data yet"}</span><div className="t">{s && <><i style={{ width: s.v + "%" }} />{s.n > 3 && <u style={{ left: s.a + "%" }} />}</>}</div></div>; })}
      {have.some(([x]) => k[x].n > 3) && <p className="sm">Black line: average of the first 3 attempts.</p>}</div></div></section>
    <section className="sec pad"><div className="wrap">{done && <div className="cert"><p>Jains Computer, Jhotwara, Jaipur</p><h2>{st.name} has completed 30 days of Speak Easy</h2><p>Overall score {k.all}/100 · {band(k.all, n)}{hi[0] ? " · Strongest skill: " + hi[0][1] : ""}</p></div>}
      <div className="two"><div><h2>Your strengths</h2>{hi.length ? <ul>{hi.slice(0, 2).map(([x, t]) => <li key={x}>{t}: {k[x].v}/100</li>)}</ul> : <p className="mut">Finish your first day and your strengths will show here.</p>}
        {sp.length > 1 && <p style={{ marginTop: 14 }}>Speaking speed: from {sp[0].wpm} to {sp.at(-1).wpm} words per minute.</p>}</div>
        <div><h2>What to work on next</h2>{hi.length > 2 ? <ul>{hi.slice(-2).reverse().map(([x, t]) => <li key={x}><strong>{t} ({k[x].v}):</strong> {TIPS[x]}</li>)}</ul> : <p className="mut">Practise a little more to get suggestions.</p>}</div></div>
      <div className="row" style={{ marginTop: 28 }}><button className="btn w" onClick={() => copy(repText(st))}>Copy for WhatsApp</button></div>
      <p className="mut sm" style={{ marginTop: 18, maxWidth: "70ch" }}>In each skill, your last 5 attempts count for 60% and the whole month for 40%. This is a practice estimate, not a certified English test. Pronunciation is not checked yet.{st.demo ? " This is sample data." : ""}</p></div></section></>;
}
