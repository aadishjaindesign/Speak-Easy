/* Google Gemini, free models only. The key stays on the server (GEMINI_API_KEY in .env.local).
   Every model has its own free limit. When one is used up, the next one is tried. Never add a model without a free tier.
   Gemma is also free, but it was tried and left out: it often marked correct English as wrong. */
export const FAST = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
export const SMART = ["gemini-3.8-flash", "gemini-3.6-flash"];
export const hasAI = () => !!process.env.GEMINI_API_KEY;
const wait = globalThis.__geminiWait ||= new Map();
/* Free daily limits reset at midnight in California. */
const untilReset = () => { const p = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })); return (86400 - p.getHours() * 3600 - p.getMinutes() * 60 - p.getSeconds() + 60) * 1000; };
export const freeAt = models => Math.min(...models.map(m => wait.get(m) || 0));

/* For live talk: if the first model is slow, the next one is asked too and the quicker answer wins. After about 6 seconds the app asks its own next question. */
export function quick(system, contents, { after = 1200, timeout = 4500 } = {}) {
  const models = FAST.filter(m => freeAt([m]) <= Date.now()), stop = new AbortController(), one = m => gemini(system, contents, { models: [m], timeout });
  if (!models.length) return Promise.reject(new Error("All free Gemini limits are used up for now"));
  const first = one(models[0]), second = models[1] ? new Promise((ok, no) => {
    let asked = false; const go = () => { clearTimeout(tm); if (!asked && !stop.signal.aborted && (asked = true)) one(models[1]).then(ok, no); }, tm = setTimeout(go, after); first.then(() => clearTimeout(tm), go);
  }) : first;
  return Promise.any([first, second]).finally(() => stop.abort());
}

export async function gemini(system, contents, { json = false, temperature = 0.8, models = FAST, timeout = 20000 } = {}) {
  let last = new Error("All free Gemini limits are used up for now");
  for (const model of models) {
    if ((wait.get(model) || 0) > Date.now()) continue;
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST", signal: AbortSignal.timeout(timeout), headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: { temperature, ...(/lite/.test(model) ? {} : { thinkingConfig: { thinkingLevel: "low" } }), ...(json ? { responseMimeType: "application/json" } : {}) } })
      });
      if (!r.ok) {
        const t = await r.text(), day = /PerDay/i.test(t), s = +(t.match(/"retryDelay":\s*"(\d+)/)?.[1] || 60);
        wait.set(model, Date.now() + (r.status === 429 ? (day ? untilReset() : (s + 1) * 1000) : r.status >= 500 ? 15000 : 3600000));
        throw new Error(`${model} ${r.status}${day ? " daily free limit reached" : ""}`);
      }
      const t = ((await r.json()).candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || "").join("").trim();
      if (!t) throw new Error(model + " gave an empty answer");
      return json ? JSON.parse(t.replace(/^```(?:json)?|```$/g, "")) : t;
    } catch (e) { last = e; if (e.name === "TimeoutError") wait.set(model, Date.now() + 120000); }
  }
  throw last;
}
