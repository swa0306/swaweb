import "server-only";
import { createHash } from "node:crypto";

/**
 * Lightweight per-instance sliding-window limiter. On serverless each instance
 * has its own memory, so this is a first line of defence only; the authoritative
 * limits (per-email, duplicate content) are enforced against the database.
 * For stricter global limiting, swap this for Upstash Redis (see README).
 */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return { ok: true, retryAfter: 0 };
}

export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
