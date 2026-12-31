import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// The static (GitHub Pages) build never connects to the database; it only needs
// a syntactically valid placeholder so the module can load during prerendering.
const isStaticExport = process.env.STATIC_EXPORT === "1";

const databaseUrl =
  process.env.DATABASE_URL ??
  (isStaticExport ? "postgresql://static:static@127.0.0.1:5432/static" : undefined);

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
