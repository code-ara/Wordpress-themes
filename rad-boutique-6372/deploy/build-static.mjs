#!/usr/bin/env node
/**
 * راد — static GitHub Pages preview builder for the Next.js shop.
 *
 * GitHub Pages cannot run Next.js or PostgreSQL. The committed
 * `deploy/pages/index.html`, `style.css` and `screenshot.png` are a visual hint
 * of the shop; this script assembles them into `deploy/out`, which
 * `.github/workflows/deploy-pages.yml` publishes at
 * https://code-ara.github.io/Wordpress-themes/rad-boutique-6372/
 *
 * Usage: node rad-boutique-6372/deploy/build-static.mjs [outDir]
 */
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(process.argv[2] ?? path.join(here, "out"));

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

for (const file of ["index.html", "style.css", "screenshot.png"]) {
  await cp(path.join(here, "pages", file), path.join(outDir, file));
}

const preview = await readFile(path.join(outDir, "index.html"), "utf8");
if (!preview.includes("<html") || preview.includes("<?php")) {
  throw new Error("rad-boutique-6372 static preview is invalid");
}
await writeFile(path.join(outDir, ".nojekyll"), "", "utf8");
console.log(`[rad-boutique-6372] built static preview in ${outDir}`);
