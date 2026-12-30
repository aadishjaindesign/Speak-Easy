/* Light API protection: same site only, with a per-minute limit for each IP. */
const hits = new Map();
export function blocked(req, max) {
  const site = req.headers.get("sec-fetch-site"); if (site && site !== "same-origin") return new Response("Not allowed", { status: 403 });
  const k = req.method + new URL(req.url).pathname + (req.headers.get("x-forwarded-for") || "").split(",")[0], now = Date.now();
  if (hits.size > 5000) hits.clear();
  const h = (hits.get(k) || []).filter(t => now - t < 60000); if (h.length >= max) return new Response("Please wait a moment and try again", { status: 429 });
  h.push(now); hits.set(k, h); return null;
}
