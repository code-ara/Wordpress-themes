#!/usr/bin/env node
/**
 * Generic GitHub Pages static exporter for the Next.js shops of this repo.
 *
 *   node .github/scripts/static-export.mjs <shop-path>
 *
 * The shop folder is never modified: everything happens in a temporary copy.
 * Inside that copy the script
 *   1. installs dependencies and creates the database schema (drizzle-kit push),
 *   2. boots `next dev` briefly, renders the home page and every `GET` API route
 *      so the shop seeds its own database, and snapshots the JSON responses,
 *   3. writes those snapshots to `public/api/<route>` so the client-side
 *      `fetch("/api/...")` calls keep working on a static host,
 *   4. injects `generateStaticParams` for dynamic routes (products, posts),
 *      swaps order-tracking pages for a static demo page, drops server-only
 *      routes (API handlers, admin dashboard, middleware),
 *   5. replaces next.config with a static-export config, injects a small
 *      browser-side demo bridge for POST endpoints, and runs `next build`.
 *
 * Env:
 *   SHOP_SLUG              published folder name (defaults to the folder name)
 *   NEXT_PUBLIC_BASE_PATH  e.g. /Wordpress-themes/aria-gold-gallery-9154
 *   OUT_DIR                output folder (defaults to static-out/<slug>)
 *   DATABASE_URL           PostgreSQL used at build time
 */
import { execFileSync, spawn } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";

const repoRoot = process.cwd();
const shopPath = (process.argv[2] ?? "").replace(/\/$/, "");
if (!shopPath) {
  console.error("usage: node .github/scripts/static-export.mjs <shop-path>");
  process.exit(1);
}
const shopDir = path.resolve(repoRoot, shopPath);
const slug = process.env.SHOP_SLUG || path.basename(shopPath);
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || `/Wordpress-themes/${slug}`).replace(/\/$/, "");
const outDir = path.resolve(repoRoot, process.env.OUT_DIR || `static-out/${slug}`);
const databaseUrl = process.env.DATABASE_URL || "";
const PORT = Number(process.env.SNAPSHOT_PORT || 4399);

const log = (...args) => console.log(`[static-export:${slug}]`, ...args);
const run = (cmd, args, cwd, env = {}) =>
  execFileSync(cmd, args, { cwd, stdio: "inherit", env: { ...process.env, ...env } });

const work = mkdtempSync(path.join(tmpdir(), `static-${slug}-`));
log(`staging copy in ${work}`);

/* ------------------------------------------------------------------ 1. copy */
for (const entry of [
  "src",
  "public",
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "postcss.config.mjs",
  "next.config.ts",
  "next.config.mjs",
  "next.config.js",
  "next-env.d.ts",
  "drizzle.config.json",
]) {
  const from = path.join(shopDir, entry);
  if (existsSync(from)) cpSync(from, path.join(work, entry), { recursive: true });
}
if (process.env.SKIP_INSTALL === "1" && existsSync(path.join(shopDir, "node_modules"))) {
  cpSync(path.join(shopDir, "node_modules"), path.join(work, "node_modules"), { recursive: true });
  log("reused local node_modules");
} else {
  run("npm", ["ci", "--no-audit", "--no-fund"], work);
}

/* ------------------------------------------------------- 2. helpers to walk */
function walk(dir, filter) {
  const found = [];
  if (!existsSync(dir)) return found;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walk(full, filter));
    else if (filter(full)) found.push(full);
  }
  return found;
}
const rel = (full) => path.relative(work, full).split(path.sep).join("/");

/* ------------------------------------------------------- 3. database schema */
const schemaFile = path.join(work, "src/db/schema.ts");
const dbEnv = databaseUrl ? { DATABASE_URL: databaseUrl } : {};
if (databaseUrl && existsSync(schemaFile)) {
  const tables = [...readFileSync(schemaFile, "utf8").matchAll(/pgTable\(\s*"([a-z_]+)"/g)].map((m) => m[1]);
  log("tables:", tables.join(", ") || "none");
  run(
    "npx",
    ["drizzle-kit", "push", "--force", "--dialect", "postgresql", "--schema", "./src/db/schema.ts", "--url", databaseUrl],
    work,
  );
}

/* ------------------------------------------------- 4. discover GET API routes */
const apiDir = path.join(work, "src/app/api");
const apiRoutes = [];
for (const file of walk(apiDir, (f) => f.endsWith("route.ts"))) {
  const routePath = rel(file).replace(/^src\/app/, "").replace(/\/route\.ts$/, "");
  if (routePath.includes("[")) continue;
  const source = readFileSync(file, "utf8");
  if (!/export (async )?function GET|export const GET/.test(source)) continue;
  apiRoutes.push(routePath);
}
apiRoutes.sort((a, b) => a.localeCompare(b));
log("GET api routes:", apiRoutes.join(", ") || "none");

/* ------------------------------------------------------- 5. seed + snapshot */
const snapshots = new Map();
const serverHook = { proc: null };

async function waitForServer(timeoutMs = 240000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/`, { signal: AbortSignal.timeout(15000) });
      if (res.status < 500) return true;
    } catch {
      /* still booting */
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  return false;
}

async function tryFetch(route) {
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}${route}`, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(60000),
    });
    const text = await res.text();
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok) return null;
    try {
      JSON.parse(text);
      return text;
    } catch {
      return type.includes("json") ? text : null;
    }
  } catch {
    return null;
  }
}

if (apiRoutes.length > 0 || existsSync(path.join(work, "src/app/page.tsx"))) {
  try {
    serverHook.proc = spawn("npx", ["next", "dev", "-p", String(PORT)], {
      cwd: work,
      env: { ...process.env, ...dbEnv, NEXT_TELEMETRY_DISABLED: "1" },
      stdio: ["ignore", "pipe", "pipe"],
      detached: true,
    });
    serverHook.proc.stdout?.on("data", () => {});
    serverHook.proc.stderr?.on("data", () => {});

    const up = await waitForServer();
    log("dev server:", up ? "up" : "did not answer in time");
    if (up) {
      // Rendering the home page makes lazily seeding shops create their rows.
      await tryFetch("/");
      for (const seedRoute of ["/api/seed", "/api/seed/all"]) {
        if (apiRoutes.includes(seedRoute)) {
          await tryFetch(seedRoute);
          await fetch(`http://127.0.0.1:${PORT}${seedRoute}`, { method: "POST" }).catch(() => {});
        }
      }
      for (const route of apiRoutes) {
        if (route.includes("seed")) continue;
        let body = await tryFetch(route);
        if (!body) body = await tryFetch(route); // one retry, some shops seed on first call
        if (body) snapshots.set(route, body);
      }
      log(`snapshotted ${snapshots.size}/${apiRoutes.length} api routes`);
    }
  } finally {
    if (serverHook.proc?.pid) {
      try {
        process.kill(-serverHook.proc.pid, "SIGKILL");
      } catch {
        try {
          serverHook.proc.kill("SIGKILL");
        } catch {
          /* already gone */
        }
      }
    }
  }
}

for (const [route, body] of snapshots) {
  const target = path.join(work, "public", route.replace(/^\//, ""));
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, body, "utf8");
}

/* --------------------------------------------- 6. enumerate dynamic segments */
function rowsFor(entity) {
  const keys = [...snapshots.keys()];
  const wanted = keys
    .filter((key) => (entity === "posts" ? /post|blog|article/i : /product|item|shop/i).test(key))
    .sort((a, b) => a.length - b.length);
  for (const key of wanted) {
    try {
      const parsed = JSON.parse(snapshots.get(key));
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.items)
          ? parsed.items
          : Array.isArray(parsed?.products)
            ? parsed.products
            : Array.isArray(parsed?.posts)
              ? parsed.posts
              : Array.isArray(parsed?.data)
                ? parsed.data
                : null;
      if (list && list.length) return list;
    } catch {
      /* not json */
    }
  }
  return [];
}

function valuesFromDb(table, column) {
  if (!databaseUrl) return [];
  try {
    const require = createRequire(path.join(work, "package.json"));
    const { Client } = require("pg");
    return { Client, table, column };
  } catch {
    return [];
  }
}

async function dbValues(table, column) {
  const handle = valuesFromDb(table, column);
  if (!handle || Array.isArray(handle)) return [];
  const client = new handle.Client({ connectionString: databaseUrl });
  try {
    await client.connect();
    const res = await client.query(`select distinct "${column}" as v from "${table}"`);
    return res.rows.map((row) => row.v).filter((v) => v !== null && v !== undefined);
  } catch {
    return [];
  } finally {
    await client.end().catch(() => {});
  }
}

const DEMO_ORDER_VIEW = `"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Static demo view: the real order tracking needs the Node.js server. */
export default function DemoOrderView() {
  const [code, setCode] = useState("");
  useEffect(() => {
    const parts = window.location.pathname.split("/").filter(Boolean);
    setCode(decodeURIComponent(parts[parts.length - 1] ?? ""));
  }, []);
  return (
    <main dir="rtl" style={{ maxWidth: 640, margin: "0 auto", padding: "72px 20px", textAlign: "center" }}>
      <h1 style={{ fontSize: 24, fontWeight: 800 }}>نسخه‌ی نمایشی GitHub Pages</h1>
      <p style={{ lineHeight: 2, opacity: 0.8 }}>
        کد سفارش: <strong>{code || "—"}</strong>
        <br />
        این نسخه به‌صورت استاتیک منتشر شده است؛ ثبت و پیگیری سفارش واقعی به سرور Node.js و
        PostgreSQL نیاز دارد.
      </p>
      <Link href="/" style={{ display: "inline-block", marginTop: 24, fontWeight: 700 }}>
        بازگشت به فروشگاه
      </Link>
    </main>
  );
}
`;

const DEMO_ORDER_PAGE = `import DemoOrderView from "./_order-demo";

export const dynamicParams = false;

/** The static demo bridge always answers orders with this code. */
export function generateStaticParams() {
  return [{ code: "${"DEMO-100001"}" }];
}

export default function OrderPage() {
  return <DemoOrderView />;
}
`;

const dynamicPages = walk(path.join(work, "src/app"), (f) => f.endsWith(`${path.sep}page.tsx`))
  .filter((f) => /\[[^\]]+\]/.test(rel(f)))
  .filter((f) => !rel(f).includes("/admin/"));

for (const file of dynamicPages) {
  const route = rel(file).replace(/^src\/app/, "").replace(/\/page\.tsx$/, "");
  const segments = route.split("/");
  const dynamicSegment = segments.find((s) => /^\[[^\]]+\]$/.test(s)) ?? "";
  const param = dynamicSegment.replace(/^\[(\.\.\.)?/, "").replace(/\]$/, "");
  const isOrder = /order|track|payment|received/i.test(route);

  if (isOrder || param === "code") {
    writeFileSync(path.join(path.dirname(file), "_order-demo.tsx"), DEMO_ORDER_VIEW, "utf8");
    writeFileSync(file, DEMO_ORDER_PAGE, "utf8");
    log("order page -> static demo:", route);
    continue;
  }

  const entity = /blog|post|article/i.test(route) ? "posts" : "products";
  let values = rowsFor(entity)
    .map((row) => row?.[param])
    .filter((v) => v !== null && v !== undefined && v !== "");
  if (values.length === 0) {
    values = await dbValues(entity, param);
  }
  const unique = [...new Set(values.map((v) => String(v)))].filter((v) => v.length < 120);
  const literal = JSON.stringify(unique.map((v) => ({ [param]: v })));

  const source = readFileSync(file, "utf8");
  const injectedConfig = `\n// --- injected by .github/scripts/static-export.mjs (static GitHub Pages build) ---\nexport const dynamicParams = false;\nexport function generateStaticParams() {\n  return ${literal} as { ${param}: string }[];\n}\n// --- end of injected block ---\n`;

  if (/^\s*["']use client["']/.test(source)) {
    // Route segment config / generateStaticParams may not live in a client
    // component, so the client page becomes a view and a server page renders it.
    const viewFile = path.join(path.dirname(file), "_view.tsx");
    writeFileSync(viewFile, source, "utf8");
    writeFileSync(
      file,
      `import View from "./_view";

${injectedConfig}
export default function Page({ params }: { params: Promise<Record<string, string>> }) {
  return <View params={params as never} />;
}
`,
      "utf8",
    );
    log(`dynamic route ${route}: client page wrapped for ${unique.length} ${param} value(s)`);
  } else if (!source.includes("generateStaticParams")) {
    const lastImport = [...source.matchAll(/^import[\s\S]*?;$/gm)].pop();
    const index = lastImport ? (lastImport.index ?? 0) + lastImport[0].length : 0;
    writeFileSync(file, source.slice(0, index) + "\n" + injectedConfig + source.slice(index), "utf8");
    log(`dynamic route ${route}: ${unique.length} ${param} value(s)`);
  }
}

/* ------------------------------------------- 7. drop server-only + dynamic? */
for (const target of [
  "src/app/api",
  "middleware.ts",
  "src/middleware.ts",
  "src/app/_actions",
  "src/app/actions.ts",
]) {
  rmSync(path.join(work, target), { recursive: true, force: true });
}
for (const adminDir of walk(path.join(work, "src"), (f) => f.endsWith(`${path.sep}page.tsx`))
  .map((f) => path.dirname(f))
  .filter((d) => rel(d).split("/").includes("admin"))) {
  rmSync(adminDir, { recursive: true, force: true });
}
const removedAdmins = walk(path.join(work, "src"), (f) => f.endsWith(".tsx"))
  .filter((f) => rel(f).split("/").includes("admin"));
for (const file of removedAdmins) rmSync(file, { force: true });

/* --------------------------------------------- 8. strip route segment config */
let stripped = 0;
for (const file of walk(path.join(work, "src"), (f) => /\.(ts|tsx)$/.test(f))) {
  const source = readFileSync(file, "utf8");
  const next = source.replace(/^export const (dynamic|revalidate|fetchCache|runtime)\s*=\s*.*;\s*$\n?/gm, () => {
    stripped += 1;
    return "";
  });
  if (next !== source) writeFileSync(file, next, "utf8");
}
log(`stripped ${stripped} route-segment declarations`);

/* ------------------------------------------------ 9. searchParams -> static */
let searchParamPages = 0;
for (const file of walk(path.join(work, "src/app"), (f) => f.endsWith("page.tsx"))) {
  const source = readFileSync(file, "utf8");
  if (!source.includes("searchParams")) continue;
  const next = source.replace(
    /const\s+(\w+)\s*=\s*await\s+searchParams\s*;/g,
    "const $1: any = {}; // static export: query strings are ignored on GitHub Pages",
  );
  if (next !== source) {
    writeFileSync(file, next, "utf8");
    searchParamPages += 1;
  }
}
log(`rewrote searchParams in ${searchParamPages} page(s)`);

/* --------------------------------------------------- 10. browser demo bridge */
const bridge = `"use client";

import { useEffect } from "react";

/**
 * Demo bridge for the static GitHub Pages build (injected by
 * .github/scripts/static-export.mjs). There is no server on Pages, so:
 *   - GET  /api/*  -> the snapshotted JSON files next to the app
 *   - POST /api/*  -> a small in-browser stub (orders, coupons, reviews, ...)
 */
const BASE = ${JSON.stringify(basePath)};

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export function DemoBridge() {
  useEffect(() => {
    const w = window as Window & { __staticDemoBridge?: boolean };
    if (w.__staticDemoBridge) return;
    w.__staticDemoBridge = true;
    const original = window.fetch.bind(window);

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      const path = raw.replace(/^[a-z]+:\\/\\/[^/]+/i, "");
      if (!path.startsWith("/api/")) return original(input, init);
      const rest = path.replace(/^\\/Wordpress-themes\\/[^/]+/, "");
      const method = (init?.method ?? "GET").toUpperCase();

      let body: Record<string, unknown> = {};
      if (typeof init?.body === "string") {
        try {
          body = JSON.parse(init.body) as Record<string, unknown>;
        } catch {
          body = {};
        }
      }

      if (method === "GET") {
        try {
          const res = await original(BASE + rest, { ...init, method: "GET" });
          if (res.ok) return res;
        } catch {
          /* fall through */
        }
        return json(rest.includes("coupon") ? { ok: true, coupon: null } : { ok: true, items: [] });
      }

      if (rest.startsWith("/api/orders")) {
        // deterministic code: the exported /order/[code] page exists for it
        const code = "DEMO-100001";
        return json({ ok: true, code, order: { code, status: "processing", total: 0, items: [] } });
      }
      if (rest.includes("coupon")) {
        const code = String(body.code ?? body.coupon ?? "").trim().toUpperCase();
        return code.length >= 4
          ? json({ ok: true, coupon: { code, percent: 10, discount: 10, maxDiscount: 300000, type: "percent", value: 10 } })
          : json({ ok: false, message: "کد تخفیف را وارد کنید." });
      }
      return json({ ok: true, message: "در نسخه‌ی نمایشی ثبت شد." });
    };

    return () => {
      window.fetch = original;
    };
  }, []);

  return null;
}
`;
writeFileSync(path.join(work, "src/components/demo-bridge.tsx"), bridge, "utf8");

const layoutCandidates = ["src/app/layout.tsx", "src/app/(store)/layout.tsx"].filter((p) =>
  existsSync(path.join(work, p)),
);
if (layoutCandidates.length > 0) {
  const layoutFile = path.join(work, "src/app/layout.tsx");
  if (existsSync(layoutFile)) {
    let source = readFileSync(layoutFile, "utf8");
    if (!source.includes("demo-bridge")) {
      const lastImport = [...source.matchAll(/^import[\s\S]*?;$/gm)].pop();
      const index = lastImport ? (lastImport.index ?? 0) + lastImport[0].length : 0;
      source =
        source.slice(0, index) +
        '\nimport { DemoBridge } from "@/components/demo-bridge";\n' +
        source.slice(index);
      if (source.includes("</body>")) {
        source = source.replace("</body>", "  <DemoBridge />\n      </body>");
      }
      writeFileSync(layoutFile, source, "utf8");
      log("injected demo bridge into src/app/layout.tsx");
    }
  }
}

/* ------------------------------------------------------- 11. next.config.ts */
writeFileSync(
  path.join(work, "next.config.ts"),
  `import type { NextConfig } from "next";

// Generated by .github/scripts/static-export.mjs for the GitHub Pages build.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim() || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  ...(basePath ? { basePath } : {}),
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
`,
  "utf8",
);
rmSync(path.join(work, "next.config.mjs"), { force: true });
rmSync(path.join(work, "next.config.js"), { force: true });

/* ---------------------------------------------------------------- 12. build */
log("running next build (static export)");
run("npx", ["next", "build"], work, {
  ...dbEnv,
  STATIC_EXPORT: "1",
  NEXT_PUBLIC_STATIC_EXPORT: "1",
  NEXT_PUBLIC_BASE_PATH: basePath,
  NEXT_TELEMETRY_DISABLED: "1",
});

const built = path.join(work, "out");
if (!existsSync(built)) {
  console.error(`[static-export:${slug}] next build produced no out/ directory`);
  process.exit(1);
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
cpSync(built, outDir, { recursive: true });
log(`published ${readdirSync(outDir).length} entries to ${path.relative(repoRoot, outDir)}`);
