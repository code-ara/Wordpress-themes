#!/usr/bin/env node
/**
 * Prepares a Next.js shop folder for a static export that can be served from
 * GitHub Pages (no Node.js server, no PostgreSQL).
 *
 *   node .github/scripts/prepare-static.mjs <shop-folder>
 *
 * What it does:
 *   1. Deletes route handlers that need a server (API routes, admin dashboard,
 *      order lookup pages) — the browser-side demo bridge replaces them.
 *   2. Removes `export const dynamic = "force-dynamic"` / `revalidate` lines,
 *      which are incompatible with `output: "export"`.
 *   3. Rewrites filter/pagination pages so they render the whole catalog from
 *      static data instead of reading `searchParams` per request.
 *
 * The script is idempotent and only touches files inside the given shop folder.
 */
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const shop = process.argv[2];
if (!shop) {
  console.error("usage: node .github/scripts/prepare-static.mjs <shop-folder>");
  process.exit(1);
}

const repoRoot = process.env.REPO_ROOT ?? process.cwd();
const shopRoot = path.resolve(repoRoot, shop);

/** Routes that cannot exist in a static build. */
const REMOVE = {
  nohas: ["src/app/api", "src/app/wp-json"],
  "luna-boutique": ["src/app/api"],
  "mobile-shop-7467": ["src/app/api", "src/app/admin", "src/app/(shop)/order"],
  "rojan-beauty-shop": ["src/app/api", "src/app/admin", "src/app/order"],
};

/** Source rewrites: [file, find, replace]. */
const PATCHES = {
  "mobile-shop-7467": [
    [
      "src/app/(shop)/products/page.tsx",
      `export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;`,
      `export default async function ProductsPage() {
  // Static export: GitHub Pages ignores query strings, so the whole catalog is
  // rendered once and the demo filters live in the browser.
  const params: SearchParams = {};`,
    ],
    ["src/app/(shop)/products/page.tsx", "const perPage = 9;", "const perPage = 200;"],
  ],
  "rojan-beauty-shop": [
    [
      "src/app/shop/page.tsx",
      `export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, SearchParamValue>>;
}) {
  const sp = await searchParams;`,
      `export default async function ShopPage() {
  // Static export: GitHub Pages ignores query strings, so the whole catalog is
  // rendered once and the demo filters live in the browser.
  const sp: Record<string, SearchParamValue> = {};`,
    ],
    ["src/app/shop/page.tsx", "perPage: 12,", "perPage: 200,"],
  ],
};

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next" || entry.name === "out") continue;
      files.push(...(await walk(full)));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

/* 1. remove server-only routes */
for (const rel of REMOVE[shop] ?? []) {
  await rm(path.join(shopRoot, rel), { recursive: true, force: true });
  console.log(`[prepare-static] removed ${shop}/${rel}`);
}

/* 2. strip route segment config that blocks static export */
const files = await walk(path.join(shopRoot, "src"));
let stripped = 0;
for (const file of files) {
  const source = await readFile(file, "utf8");
  const next = source.replace(
    /^export const (dynamic|revalidate|fetchCache)\s*=\s*.*;\s*$\n?/gm,
    () => {
      stripped += 1;
      return "";
    },
  );
  if (next !== source) await writeFile(file, next, "utf8");
}
console.log(`[prepare-static] stripped ${stripped} dynamic/revalidate declarations in ${shop}`);

/* 3. static-friendly filter pages */
for (const [rel, find, replace] of PATCHES[shop] ?? []) {
  const file = path.join(shopRoot, rel);
  const source = await readFile(file, "utf8");
  if (source.includes(replace)) continue;
  if (!source.includes(find)) {
    console.error(`[prepare-static] patch target not found in ${shop}/${rel}`);
    process.exit(1);
  }
  await writeFile(file, source.replace(find, replace), "utf8");
  console.log(`[prepare-static] patched ${shop}/${rel}`);
}

/* 4. optional shop-specific hook: <shop>/deploy/prepare-static.mjs (default export) */
const hook = path.join(shopRoot, "deploy", "prepare-static.mjs");
if (existsSync(hook)) {
  const mod = await import(pathToFileURL(hook).href);
  await mod.default?.({ shop, shopRoot });
}
