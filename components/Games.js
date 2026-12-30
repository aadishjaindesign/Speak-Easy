"use client";
import { useEffect } from "react";
import { useApp } from "./App";
const L = [
  ["rush", "a", "Word Rush", "Choose the meaning before the word falls.", <><rect x="70" y="4" width="120" height="34" rx="12" fill="#fff" /><path d="M130 48v22m-10-9 10 10 10-10" stroke="#fff" strokeWidth="5" fill="none" /><path d="M60 98h140" stroke="#0D0D0D" strokeWidth="10" /></>],
  ["match", "b", "Match the Pairs", "Remember each word and its meaning.", <><rect x="66" y="6" width="58" height="78" rx="12" fill="#0D0D0D" /><rect x="134" y="18" width="58" height="78" rx="12" fill="#E31B23" /></>],
  ["spin", "", "Topic Spinner", "A surprise topic. Speak for 45 seconds.", <><circle cx="146" cy="54" r="48" fill="#E31B23" /><path d="M146 54V6a48 48 0 0 1 42 24zM146 54l42 24a48 48 0 0 1-42 24zM146 54 104 78a48 48 0 0 1 0-48z" fill="#fff" /></>],
  ["filler", "a", "Filler Hunt", "\"Um\", \"like\" and more: catch the useless words.", <><text x="196" y="50" textAnchor="end" fontFamily="Poppins,sans-serif" fontWeight="700" fontSize="44" fill="#fff">um</text><path d="M108 36h92" stroke="#0D0D0D" strokeWidth="8" /><text x="196" y="102" textAnchor="end" fontFamily="Poppins,sans-serif" fontWeight="700" fontSize="34" fill="#0D0D0D">like</text></>]
];
export default function Games() {
  const { me, open, loadGames } = useApp(), g = me?.games || {};
  useEffect(() => { loadGames(); }, [loadGames]);
  return <section className="sec pad"><div className="wrap"><h1>Learn while you play</h1><p className="mut" style={{ marginTop: 10 }}>New words, new sentences and new topics every time.</p>
    <div className="games">{L.map(([k, c, t, p, pic]) => <button key={k} className={c} onClick={() => open({ type: "game", k })}><svg className="pic" viewBox="0 0 200 110" aria-hidden="true">{pic}</svg><h2>{t}</h2><span className="mut">{p}</span><span className="sm">{g[k] ? "Best: " + g[k] : "Not played yet"}</span></button>)}</div></div></section>;
}
