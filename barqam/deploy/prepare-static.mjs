#!/usr/bin/env node
/**
 * Barqam — static-export preparation (GitHub Pages).
 *
 * Called automatically by .github/scripts/prepare-static.mjs inside CI, on the
 * CI checkout only (the committed source is never modified):
 *
 *   1. removes everything that needs a Node.js server (API routes, admin panel,
 *      order invoice pages, sitemap/robots, instrumentation seeding)
 *   2. swaps in static-friendly versions of the pages that read `searchParams`
 *      (deploy/templates/*.tpl) and adds /catalog.json (the browser-side data bridge)
 *   3. appends generateStaticParams() to the dynamic product / blog routes
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

export default async function prepare({ shopRoot }) {
  const tpl = (name) => readFile(path.join(shopRoot, "deploy", "templates", name), "utf8");
  const abs = (rel) => path.join(shopRoot, rel);

  /* 1 ─ server-only files */
  for (const rel of [
    "src/app/api",
    "src/app/admin",
    "src/app/order",
    "src/app/sitemap.ts",
    "src/app/robots.ts",
    "src/instrumentation.ts",
  ]) {
    await rm(abs(rel), { recursive: true, force: true });
    console.log(`[barqam] removed ${rel}`);
  }

  /* 2 ─ static page variants + catalog bridge */
  await writeFile(abs("src/app/products/page.tsx"), await tpl("products-page.tsx.tpl"), "utf8");
  await writeFile(abs("src/app/checkout/page.tsx"), await tpl("checkout-page.tsx.tpl"), "utf8");
  await mkdir(abs("src/app/catalog.json"), { recursive: true });
  await writeFile(abs("src/app/catalog.json/route.ts"), await tpl("catalog-route.ts.tpl"), "utf8");
  console.log("[barqam] installed static products/checkout pages and /catalog.json route");

  /* 3 ─ dynamic routes need generateStaticParams */
  const withParams = (table, column) => `

// ── added by deploy/prepare-static.mjs (static export) ──
export const dynamicParams = false;

export async function generateStaticParams() {
  const { ensureSeeded } = await import("@/db/seed");
  await ensureSeeded();
  const { db } = await import("@/db");
  const { ${table} } = await import("@/db/schema");
  const rows = await db.select({ slug: ${table}.${column} }).from(${table});
  return rows.map((row) => ({ slug: row.slug }));
}
`;
  for (const [rel, table] of [
    ["src/app/product/[slug]/page.tsx", "products"],
    ["src/app/blog/[slug]/page.tsx", "posts"],
  ]) {
    const file = abs(rel);
    const source = await readFile(file, "utf8");
    if (!source.includes("generateStaticParams")) {
      await writeFile(file, source + withParams(table, "slug"), "utf8");
    }
    console.log(`[barqam] generateStaticParams -> ${rel}`);
  }
}
