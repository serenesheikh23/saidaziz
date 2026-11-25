/**
 * Best-effort, in-memory rate limiting.
 *
 * NOTE: this state lives in the Node process only. On serverless platforms each
 * instance keeps its own counters, so the limit is approximate (and resets when
 * the instance recycles). For a single admin site this is acceptable; for a
 * high-traffic public form, swap in a shared store (Redis/Upstash).
 */

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

const MAX_BUCKETS = 10_000;

function sweep(now: number): void {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (now > bucket.resetAt) buckets.delete(key);
  }
  // Hard cap so memory cannot grow without bound.
  if (buckets.size > MAX_BUCKETS) {
    const keys = [...buckets.keys()].slice(0, buckets.size - MAX_BUCKETS);
    for (const key of keys) buckets.delete(key);
  }
}

/**
 * Record a hit against `key`.
 * Returns true when the call is allowed, false when the limit is exceeded.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): boolean {
  const now = Date.now();
  sweep(now);

  const bucket = buckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (bucket.count >= limit) {
    return false;
  }

  bucket.count += 1;
  return true;
}

/**
 * Clear all counters. Used by tests and the local dev login form.
 */
export function resetRateLimits(): void {
  buckets.clear();
}

/**
 * Best-effort client IP from proxy headers.
 */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip") ?? "unknown";
}
