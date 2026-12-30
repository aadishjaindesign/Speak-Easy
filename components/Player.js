"use client";
import { useEffect, useRef, useState } from "react";
import { STAGES, rec } from "@/lib/scoring";
import { useRouter } from "next/navigation";
import { useApp } from "./App";
import { Build, Fix, Words } from "./Stages";
import { Speak, Talk } from "./Speaking";
import { Filler, Match, Rush, Spin } from "./GamePlay";

export function Shell({ pct = 0, cls = "", children }) {
  const { close } = useApp();
  return <><div className="pt"><button className="x" onClick={close} aria-label="Close">×</button><div className="bar"><i style={{ width: pct + "%" }} /></div></div><div className={"pb " + cls}>{children}</div></>;
}
function End({ score, line, extra, label, next, later }) {
  const { close } = useApp();
  return <Shell pct={100} cls="end"><div className="num">{score}</div><p className="q">{line}</p>{extra}<div className="row" style={{ justifyContent: "center" }}><button className="btn w" autoFocus onClick={next}>{label}</button>{later && <button className="btn g" onClick={close}>Later</button>}</div></Shell>;
}
const STAGE = { words: Words, fix: Fix, build: Build, talk: Talk, speak: Speak }, GAME = { rush: Rush, match: Match, spin: Spin, filler: Filler };

export default function Player({ play }) {
  const { close, open, start, finish, gameDone, setSel } = useApp(), router = useRouter(), [end, setEnd] = useState(null), box = useRef(null);
  useEffect(() => { box.current.scrollTop = 0; }, [end]);
  useEffect(() => {
    const key = e => {
      if (e.key === "Escape") return close(); if (e.key !== "Tab") return;
      const p = box.current, f = [...p.querySelectorAll("button:not(:disabled),textarea")], a = document.activeElement; if (!f.length) return;
      if (!p.contains(a)) { e.preventDefault(); f[0].focus(); } else if (e.shiftKey && a === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener("keydown", key); return () => document.removeEventListener("keydown", key);
  }, [close]);
  const { k, n } = play;
  const stageDone = (r, line, extra) => {
    const st = finish(n, k, r), nx = STAGES.find(([x]) => !rec(st, n)[x]);
    if (nx) return setEnd({ score: r.s, line, extra, later: true, label: "Next: " + nx[1], next: () => start(nx[0], n) });
    setEnd({ score: r.s, line: `Day ${n} complete! ${line}`, extra, later: true, ...(n < 30 ? { label: `See Day ${n + 1}`, next: () => { setSel(n + 1); close(); } } : { label: "See final report", next: () => { close(); router.push("/report"); } }) });
  };
  const gameOver = (v, line, extra) => { const best = gameDone(k, v); setEnd({ score: v, line: line + (best ? " New best!" : ""), extra, later: true, label: "Play again", next: () => open({ type: "game", k }) }); };
  const C = play.type === "game" ? GAME[k] : STAGE[k];
  return <div id="play" role="dialog" aria-modal="true" aria-label="Practice" ref={box}>{end ? <End {...end} /> : <C d={play.d} done={play.type === "game" ? gameOver : stageDone} />}</div>;
}
