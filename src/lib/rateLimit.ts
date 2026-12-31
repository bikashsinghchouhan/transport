// In-memory limiter. Enough for a single container; counts reset on restart.
const hits = new Map<string, { count: number; resetAt: number }>();

export function clientIp(req: Request): string {
  // The last x-forwarded-for entry is the one added by our own proxy.
  return (
    req.headers.get('x-real-ip') ||
    req.headers.get('x-forwarded-for')?.split(',').pop()?.trim() ||
    'unknown'
  );
}

export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
  }
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}
