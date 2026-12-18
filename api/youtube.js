import { requestYoutube } from "../server/youtube.js";
const clients = new Map();
export default async function handler(req, res) {
  if (req.method !== "GET")
    return res
      .setHeader("Allow", "GET")
      .status(405)
      .json({ error: "Use GET." });
  const ip = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0];
  const now = Date.now();
  if (clients.size > 1000) clients.clear();
  const entry = clients.get(ip);
  const counter =
    !entry || now - entry.start > 60000 ? { start: now, count: 0 } : entry;
  clients.set(ip, counter);
  if (++counter.count > 90) {
    res.setHeader("Retry-After", "60");
    return res
      .status(429)
      .json({ error: "Too many requests. Please wait a moment." });
  }
  const { resource, ...params } = req.query;
  if (Object.values(req.query).some((value) => typeof value !== "string"))
    return res.status(400).json({ error: "Invalid request." });
  const result = await requestYoutube(resource, params);
  if (result.status === 200)
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=120, stale-while-revalidate=300",
    );
  res.status(result.status).json(result.body);
}
