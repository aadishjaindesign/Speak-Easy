"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DAYS } from "@/lib/days";
import { baseSet, mostUsed, plan, remix, take } from "@/lib/sets";
import { finish as finishDay, makeDemo } from "@/lib/scoring";
import { takeFresh } from "@/lib/games";
import { hush, warm } from "@/lib/voice";
import { mic } from "@/lib/mic";
import Login from "./Login";
import Player from "./Player";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
const KEY = "speakeasy.v1", EMPTY = { students: {}, cur: null, open: false, seen: {} };

export default function App({ children }) {
  const [S, setS] = useState(null), [demo, setDemo] = useState(null), [sel, setSel] = useState(0), [play, setPlay] = useState(null), [msg, setMsg] = useState("");
  const now = useRef(EMPTY), demoNow = useRef(null), tm = useRef(0), last = useRef(null), runs = useRef(0), games = useRef({}), known = useRef({}), [bank, setBank] = useState({});
  const path = usePathname(), router = useRouter();

  useEffect(() => {
    let v = {}; try { v = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch {}
    now.current = { ...EMPTY, ...v }; setS(now.current);
  }, []);
  const update = useCallback(fn => {
    const n = structuredClone(now.current); fn(n); now.current = n; setS(n);
    try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {}
  }, []);
  const putDemo = useCallback(d => { demoNow.current = d; setDemo(d); }, []);
  const toast = useCallback(t => { setMsg(t); clearTimeout(tm.current); tm.current = setTimeout(() => setMsg(""), 3200); }, []);
  useEffect(() => { mic.on.msg = toast; }, [toast]);

  const api = useMemo(() => {
    const getMe = () => demoNow.current || now.current.students[now.current.cur];
    const change = fn => { if (demoNow.current) { const d = structuredClone(demoNow.current); fn(d); putDemo(d); } else update(s => { const st = s.students[s.cur]; if (st) { fn(st); st.upd = Date.now(); } }); };
    const close = () => { hush(); mic.stop(true); setPlay(null); };
    const open = p => { last.current ||= document.activeElement; setPlay({ ...p, run: ++runs.current }); };
    /* Sets of a day from this computer's bank. If the server does not answer, the sets it sent last time are used, or the built-in set. */
    const loadSets = async n => {
      let sets = known.current[n] || [baseSet(n)];
      try { const r = await fetch(`/api/sets?day=${n}&used=${mostUsed(Object.values(now.current.students), n)}`, { signal: AbortSignal.timeout(3000) }); if (r.ok) known.current[n] = sets = (await r.json()).sets; } catch {}
      setBank(b => ({ ...b, [n]: sets })); const st = getMe(), ids = sets.map(s => s.id);
      if (st && Object.values(plan(structuredClone(st), n, ids, []).next).join() !== Object.values(st.q?.["d" + n]?.next || {}).join()) change(x => { plan(x, n, ids, Object.values(now.current.students)); });
      return sets;
    };
    return {
      getMe, update, toast, setSel, close,
      open,
      finish: (n, k, r) => { change(st => finishDay(st, n, k, r)); return getMe(); },
      gameDone: (k, v) => { const nb = v > (getMe().games?.[k] || 0); change(st => { st.games ||= {}; if (nb) st.games[k] = v; st.xp = (st.xp || 0) + v; }); return nb; },
      /* Remembers what each student and the whole class have already seen, so games always bring something new. */
      fresh: (kind, pool, n, key, fits) => {
        const id = getMe()?.id || "x", old = now.current.seen || {}, r = takeFresh(pool, n, old[id]?.[kind], old.class?.[kind], key, fits);
        update(s => { for (const [who, list] of [[id, r.mine], ["class", r.all]]) { (s.seen ||= {})[who] ||= {}; s.seen[who][kind] = list; } }); return r.items;
      },
      live: kind => games.current[kind] || [],
      /* Loads the newest game content from the question bank. */
      loadGames: async () => { try { const r = await fetch("/api/game", { signal: AbortSignal.timeout(3000) }); if (r.ok) games.current = await r.json(); } catch {} },
      loadSets,
      /* Opens a task with a set of questions this student has not seen. */
      start: async (k, n) => {
        const sets = await loadSets(n), ids = sets.map(s => s.id), all = Object.values(now.current.students); let id = "base"; const old = getMe()?.q?.["d" + n]?.seen?.[k] || [];
        change(st => { id = take(st, n, k, ids, all); });
        const one = sets.find(s => s.id === id), set = old.includes(id) ? remix(one, sets, k) : one, got = getMe().q["d" + n].learned, learned = sets.find(s => s.id === got) || set, base = DAYS[n - 1];
        const d = { ...base, ...set, words: k === "words" ? set.words : learned.words };
        warm(k === "words" ? d.words.flatMap(w => [w.w, w.e]) : k === "build" ? d.builds : k === "talk" ? d.talk.lines.slice(0, 1) : []);
        open({ type: "stage", k, n, d });
      },
      login: id => { putDemo(null); update(s => { s.cur = id; }); setSel(0); router.push("/"); },
      join: st => { putDemo(null); update(s => { s.students[st.id] = st; s.cur = st.id; }); setSel(1); router.push("/"); },
      startDemo: n => { putDemo(makeDemo(n)); setSel(0); router.push(n === 30 ? "/report" : "/"); },
      logout: () => { putDemo(null); update(s => { s.cur = null; }); setSel(0); router.push("/"); }
    };
  }, [putDemo, router, toast, update]);

  useEffect(() => { api.close(); scrollTo(0, 0); }, [path, api]);
  useEffect(() => { document.body.style.overflow = play ? "hidden" : ""; if (!play && last.current) { if (last.current.isConnected) last.current.focus?.({ preventScroll: true }); last.current = null; } }, [play]);

  const me = demo || S?.students[S.cur] || null, teach = path === "/teacher";
  const tabs = [["/", "Today"], ["/games", "Games"], ["/report", "Report"], ["/teacher", "Teacher"]];
  return <Ctx.Provider value={{ ...api, S, me, sel, bank }}>
    <header id="top">{S && <div className="in pad"><b>Speak Easy</b>
      {(me || teach) && <nav aria-label="Main">{tabs.map(([h, t]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined}>{t}</Link>)}</nav>}
      {me ? <button className="sm" onClick={api.logout} style={{ minHeight: 44, padding: "0 8px", textDecoration: "underline" }}>Switch</button> : !teach && <Link href="/teacher" className="sm" style={{ color: "#fff", padding: "12px 4px" }}>Teacher</Link>}
    </div>}</header>
    <main id="app">{!S ? <p className="boot">Opening Speak Easy…</p> : me || teach ? children : <Login />}</main>
    {play && me && <Player key={play.run} play={play} />}
    <div id="toast" role="status" aria-live="polite">{msg}</div>
  </Ctx.Provider>;
}
