import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// در حالت استاتیک (GitHub Pages) دیتابیسی وجود ندارد؛ اتصال ناموفق می‌شود و
// لایهٔ queries به داده‌های کاتالوگ داخلی برمی‌گردد.
const databaseUrl =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/app_db";

if (!process.env.DATABASE_URL) {
  console.warn("[nohas] DATABASE_URL is not set — using local default (seed fallback active).");
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
    connectionTimeoutMillis: 4000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
