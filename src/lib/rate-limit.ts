/**
 * Rate limiter in memoria a finestra fissa.
 * Best-effort: su piattaforme serverless ogni istanza ha la propria memoria,
 * quindi limita gli abusi ma non è una garanzia assoluta.
 */
const MAX_BUCKETS = 10_000;
const buckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now()
): { allowed: boolean; retryAfterSeconds: number } {
  const bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > MAX_BUCKETS) {
      for (const [k, b] of buckets) if (now >= b.resetAt) buckets.delete(k);
      // Ancora troppi: scarta i più vecchi, così la memoria resta limitata.
      for (const k of buckets.keys()) {
        if (buckets.size <= MAX_BUCKETS * 0.9) break;
        buckets.delete(k);
      }
    }
    return { allowed: true, retryAfterSeconds: 0 };
  }

  bucket.count++;
  if (bucket.count > limit) {
    return { allowed: false, retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetRateLimit(key: string) {
  buckets.delete(key);
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}
