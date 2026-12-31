#!/usr/bin/env node
/**
 * ARAD Men's Boutique — Static GitHub Pages builder.
 *
 * Builds the full interactive React/Next.js storefront into:
 *   arad-boutique/deploy/out/
 *
 * All source files in arad-boutique/ (including the real WordPress/WooCommerce
 * PHP theme files) remain completely untouched during the build.
 */
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const shopDir = path.resolve(__dirname, "..");
const outDir = path.resolve(__dirname, "out");
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "/Wordpress-themes/arad-boutique";

const work = mkdtempSync(path.join(tmpdir(), "arad-static-"));
console.log(`[arad] staging build in ${work} (basePath=${basePath})`);

try {
  for (const entry of ["src", "public", "package.json", "package-lock.json", "tsconfig.json", "postcss.config.mjs", "next.config.ts"]) {
    const srcPath = path.join(shopDir, entry);
    if (existsSync(srcPath)) {
      cpSync(srcPath, path.join(work, entry), { recursive: true });
    }
  }

  console.log("[arad] installing dependencies with npm ci...");
  execSync("npm ci --no-audit --no-fund", { cwd: work, stdio: "inherit" });

  // Swap server-only pages for static-export client pages
  cpSync(path.join(__dirname, "static-pages/shop-page.tsx"), path.join(work, "src/app/(shop)/shop/page.tsx"));
  cpSync(path.join(__dirname, "static-pages/track-page.tsx"), path.join(work, "src/app/(shop)/track/page.tsx"));

  rmSync(path.join(work, "src/app/api"), { recursive: true, force: true });
  rmSync(path.join(work, "src/app/payment"), { recursive: true, force: true });
  rmSync(path.join(work, "src/app/(shop)/order-received"), { recursive: true, force: true });
  rmSync(path.join(work, "src/app/admin"), { recursive: true, force: true });
  rmSync(path.join(work, "src/app/admin/actions.ts"), { force: true });
  rmSync(path.join(work, "src/app/admin/post-actions.ts"), { force: true });
  rmSync(path.join(work, "src/components/admin"), { recursive: true, force: true });

  mkdirSync(path.join(work, "src/app/payment"), { recursive: true });
  mkdirSync(path.join(work, "src/app/(shop)/order-received"), { recursive: true });
  mkdirSync(path.join(work, "src/app/admin"), { recursive: true });

  cpSync(path.join(__dirname, "static-pages/payment-page.tsx"), path.join(work, "src/app/payment/page.tsx"));
  cpSync(path.join(__dirname, "static-pages/order-received-page.tsx"), path.join(work, "src/app/(shop)/order-received/page.tsx"));
  cpSync(path.join(__dirname, "static-pages/admin-page.tsx"), path.join(work, "src/app/admin/page.tsx"));

  // Strip `export const dynamic = ...` lines from src/
  function walk(dir) {
    const out = [];
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) out.push(...walk(full));
      else if (/\.(ts|tsx)$/.test(e.name)) out.push(full);
    }
    return out;
  }
  let stripped = 0;
  for (const file of walk(path.join(work, "src"))) {
    const src = readFileSync(file, "utf8");
    const next = src.replace(/^export const (dynamic|revalidate|fetchCache)\s*=\s*.*;\s*$\n?/gm, () => {
      stripped += 1;
      return "";
    });
    if (next !== src) writeFileSync(file, next, "utf8");
  }
  console.log(`[arad] stripped ${stripped} dynamic exports`);

  execSync("npx next build", {
    cwd: work,
    stdio: "inherit",
    env: {
      ...process.env,
      STATIC_EXPORT: "1",
      NEXT_PUBLIC_STATIC_EXPORT: "1",
      NEXT_PUBLIC_BASE_PATH: basePath,
      NEXT_TELEMETRY_DISABLED: "1",
      DATABASE_URL: process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db",
    },
  });

  const exported = path.join(work, "out");
  if (!existsSync(path.join(exported, "index.html"))) {
    throw new Error("Static export did not produce out/index.html");
  }
  rmSync(outDir, { recursive: true, force: true });
  cpSync(exported, outDir, { recursive: true });
  writeFileSync(path.join(outDir, ".nojekyll"), "");
  console.log(`[arad] static export ready at ${outDir}`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
