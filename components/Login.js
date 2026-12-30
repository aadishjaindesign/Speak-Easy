"use client";
import { full } from "@/lib/scoring";
import { useApp } from "./App";
export default function Login() {
  const { S, login, join, startDemo } = useApp(), list = Object.values(S.students).sort((a, b) => (b.upd || 0) - (a.upd || 0));
  const submit = e => {
    e.preventDefault(); const f = new FormData(e.currentTarget), name = f.get("name").trim(); if (!name) return;
    const at = Date.now();
    join({ id: "s" + at.toString(36) + Math.random().toString(36).slice(2, 6), name, batch: f.get("batch").trim() || "No batch", goal: f.get("goal"), days: {}, xp: 0, streak: 0, last: "", at, upd: at });
  };
  return <section className="login pad"><div className="wrap"><div>
    <h1>Speak Easy</h1><p className="lead">30 days, about 20 minutes a day. Speak, play, make mistakes, and watch your voice grow.</p>
    <div className="art" aria-hidden="true">{Array.from({ length: 30 }, (_, i) => <i key={i} style={{ "--h": Math.round(22 + 74 * Math.abs(Math.sin(i * .9) * Math.cos(i * .23 + .4))) + "%", "--t": -(i % 9) * .21 + "s" }} />)}</div>
    <p className="sm" style={{ marginTop: 14 }}>Jains Computer, Jhotwara, Jaipur</p></div>
    <form className="card" id="join" onSubmit={submit}>
      {list.length > 0 && <><h2>Choose your name</h2><div className="plist">{list.map(s => <button type="button" key={s.id} onClick={() => login(s.id)}><span>{s.name}</span><span className="mut sm">{s.batch} · {full(s)}/30</span></button>)}</div></>}
      <h2>{list.length ? "Or add a new student" : "Get started"}</h2>
      <label>Name<input name="name" required maxLength={40} autoComplete="off" /></label>
      <label>Batch<input name="batch" maxLength={30} placeholder="For example: January, 10 AM" autoComplete="off" /></label>
      <label>Goal<select name="goal"><option>Job interview</option><option>Speaking at the office</option><option>Talking to customers</option><option>Confidence</option></select></label>
      <button className="btn">Start Day 1</button>
      <p className="mut sm">Want a look first? Try it with sample data:</p>
      <div className="row"><button type="button" className="btn g sm" onClick={() => startDemo(11)}>Day 12 demo</button><button type="button" className="btn g sm" onClick={() => startDemo(30)}>Final report demo</button></div>
    </form></div></section>;
}
