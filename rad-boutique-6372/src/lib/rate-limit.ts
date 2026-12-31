import { headers } from "next/headers";

type Bucket = { count: number; reset: number };

const buckets = new Map<string, Bucket>();

export const TOO_MANY = "تعداد درخواست‌ها زیاد بود. چند دقیقهٔ دیگر دوباره تلاش کنید.";

/**
 * Small in-memory limiter for public server actions (per action and client IP).
 * Enough to stop casual flooding of orders, reviews and order-code guessing on a
 * single-instance deployment.
 */
export async function allow(action: string, max: number, windowMs = 10 * 60 * 1000): Promise<boolean> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  const key = `${action}:${ip}`;
  const now = Date.now();

  const bucket = buckets.get(key);
  if (!bucket || bucket.reset <= now) {
    if (buckets.size > 5000) {
      for (const [k, b] of buckets) if (b.reset <= now) buckets.delete(k);
    }
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (bucket.count >= max) return false;
  bucket.count += 1;
  return true;
}
