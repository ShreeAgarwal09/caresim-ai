import type { NextFunction, Request, Response } from "express";

const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 30;
const rateBuckets = new Map<string, { startedAt: number; count: number }>();

export function careSimRateLimit(req: Request, res: Response, next: NextFunction) {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const existing = rateBuckets.get(key);
  const bucket = !existing || now - existing.startedAt >= RATE_WINDOW_MS
    ? { startedAt: now, count: 0 }
    : existing;

  bucket.count += 1;
  rateBuckets.set(key, bucket);

  if (bucket.count > RATE_LIMIT) {
    const retryAfter = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - bucket.startedAt)) / 1000));
    res
      .set("Retry-After", String(retryAfter))
      .status(429)
      .json({ ok: false, code: "RATE_LIMITED", message: "Too many CareSim requests. Please wait and try again." });
    return;
  }

  next();
}
