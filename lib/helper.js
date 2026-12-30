/* Runs heavy work (making and hearing speech) in processes of their own, so pages never freeze.
   A helper starts with its first job, and stops with the server or after 15 quiet minutes to free memory. */
import path from "node:path";
import { spawn } from "node:child_process";
const all = globalThis.__helpers ||= {}, QUIET = 15 * 60000;
function helper(name) {
  const box = all[name] ||= { proc: null, waiting: new Map(), last: 0, timer: 0 };
  if (box.proc) return box;
  const file = path.join(/* turbopackIgnore: true */ process.cwd(), "scripts", name + ".mjs");
  const p = box.proc = spawn(process.execPath, [file], { stdio: ["ignore", "inherit", "inherit", "ipc"] });
  const lost = () => { if (box.proc !== p) return; box.proc = null; for (const x of box.waiting.values()) x.no(new Error(name + " stopped")); box.waiting.clear(); };
  p.on("message", m => { const x = box.waiting.get(m.id); box.waiting.delete(m.id); if (x) m.error ? x.no(new Error(m.error)) : x.ok(m.out); });
  p.on("error", lost); p.on("exit", lost);
  return box;
}
export const ask = (name, job) => new Promise((ok, no) => {
  const box = helper(name), id = ++box.last; box.waiting.set(id, { ok, no });
  clearTimeout(box.timer); box.timer = setTimeout(() => { if (!box.waiting.size) box.proc?.kill(); }, QUIET); box.timer.unref?.();
  box.proc.send({ id, job }, e => { if (e) { box.waiting.delete(id); no(e); } });
});
