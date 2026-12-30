"use client";
import { useRef, useState } from "react";
import { backupName, makeBackup, restore } from "@/lib/backup";
import { SKILLS, full, makeDemo, mean, rnd, skills } from "@/lib/scoring";
import { useApp } from "./App";
import { Report, useCopy } from "./Report";
export default function Teacher() {
  const { S, update, toast } = useApp(), pick = useRef(null), copy = useCopy(), [kill, setKill] = useState(""), [see, setSee] = useState("");
  const real = Object.values(S.students), L = real.length ? real : [makeDemo(30), makeDemo(11)].map((s, i) => ({ ...s, id: "demo" + i, name: "Sample " + (i + 1) }));
  if (see && S.students[see]) return <Report st={S.students[see]} />;
  const rows = L.map(s => ({ s, k: skills(s) })).sort((a, b) => (b.k.all ?? -1) - (a.k.all ?? -1));
  const avg = SKILLS.map(([x, t]) => [t, mean(rows.map(r => r.k[x]?.v).filter(v => v != null))]).filter(a => a[1] != null).sort((a, b) => a[1] - b[1]);
  const del = id => { if (kill !== id) return setKill(id); setKill(""); update(s => { delete s.students[id]; if (s.seen) delete s.seen[id]; if (s.cur === id) s.cur = null; }); };
  const q = v => { v = String(v ?? "").replace(/[\t\n]/g, " "); return /^[=+\-@]/.test(v) ? "'" + v : v; };
  const csv = () => copy([["Student", "Batch", "Goal", "Days done", "Overall", ...SKILLS.map(x => x[1])].join("\t"), ...real.map(s => { const k = skills(s); return [q(s.name), q(s.batch), q(s.goal), full(s), k.all ?? "", ...SKILLS.map(([x]) => k[x]?.v ?? "")].join("\t"); })].join("\n"));
  const save = () => {
    const url = URL.createObjectURL(new Blob([makeBackup(S)], { type: "application/json" })), a = document.createElement("a"); a.href = url; a.download = backupName(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
    update(s => { s.saved = Date.now(); }); toast("Backup saved in your Downloads folder");
  };
  const load = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return; let r = null; const text = await f.text().catch(() => ""); update(s => { r = restore(s, text); });
    toast(!r ? "This is not a Speak Easy backup file" : r.added + r.updated ? `Backup restored: ${r.added} added, ${r.updated} updated` : "Nothing to restore. Everything here is already up to date");
  };
  return <section className="sec pad"><div className="wrap"><h1>{avg[0] ? "Your class needs work on " + avg[0][0] : "Your class is about to start"}</h1>
    <p className="mut" style={{ margin: "12px 0 20px" }}>{real.length ? real.length + (real.length === 1 ? " student" : " students") : "No students yet, so this is a sample"}{avg[0] ? ` · class average ${rnd(avg[0][1])}/100 in this skill` : ""}. Data is stored on this device only.</p>
    <div className="scroll"><table><thead><tr><th>Student</th><th>Batch</th><th>Days</th><th>Overall</th>{SKILLS.map(x => <th key={x[0]}>{x[1]}</th>)}<th /></tr></thead><tbody>{rows.map(({ s, k }) => <tr key={s.id}><td>{real.length ? <button onClick={() => { setSee(s.id); scrollTo(0, 0); }}>{s.name}</button> : s.name}</td><td>{s.batch}</td><td>{full(s)}/30</td><td><strong>{k.all ?? "–"}</strong></td>{SKILLS.map(([x]) => <td key={x} className={k[x] && k[x].v < 50 ? "low" : ""}>{k[x]?.v ?? "–"}</td>)}<td>{real.length > 0 && <button onClick={() => del(s.id)}>{kill === s.id ? "Really remove?" : "Remove"}</button>}</td></tr>)}</tbody></table></div>
    <p className="mut sm" style={{ margin: "14px 0" }}>Red box: score below 50.</p>
    <div className="row"><button className="btn w" onClick={csv}>Copy for Excel</button><label className="check"><input type="checkbox" checked={!!S.open} onChange={e => { const v = e.target.checked; update(s => { s.open = v; }); }} />Unlock all 30 days on this device</label></div>
    <h2 style={{ marginTop: 44 }}>Backup</h2><p className="mut" style={{ margin: "10px 0 18px", maxWidth: "70ch" }}>Save all students and scores in one file, once a week. If the browser data is ever lost, choose that file to get everything back. {S.saved ? "Last backup: " + new Date(S.saved).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) + "." : "No backup saved yet."}</p>
    <div className="row"><button className="btn w" disabled={!real.length} onClick={save}>Save backup</button><button className="btn g" onClick={() => pick.current.click()}>Restore backup</button><input ref={pick} type="file" accept=".json,application/json" hidden aria-label="Backup file" onChange={load} /></div></div></section>;
}
