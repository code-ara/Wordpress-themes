#!/usr/bin/env node
/**
 * راد — static GitHub Pages preview builder.
 *
 * WordPress (PHP) cannot run on GitHub Pages. The committed `index.html`,
 * `style.css` and `screenshot.png` in this theme folder are a visual hint of
 * what the theme looks like; this script assembles them into `deploy/out`,
 * which `.github/workflows/deploy-pages.yml` publishes at
 * https://code-ara.github.io/Wordpress-themes/rad-atelier-4441/
 *
 * Usage: node rad-atelier-4441/deploy/build-static.mjs [outDir]
 */
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const themeDir = path.resolve(here, "..");
const outDir = path.resolve(process.argv[2] ?? path.join(here, "out"));

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

// Only static assets — never copy PHP into the Pages artifact.
for (const file of ["index.html", "style.css", "screenshot.png"]) {
  await cp(path.join(themeDir, file), path.join(outDir, file));
}
await mkdir(path.join(outDir, "assets"), { recursive: true });
await cp(path.join(themeDir, "assets/theme.js"), path.join(outDir, "assets/theme.js"));
await mkdir(path.join(outDir, "inc"), { recursive: true });
await cp(path.join(themeDir, "inc/catalog.json"), path.join(outDir, "inc/catalog.json"));

// Sanity check: the preview must not depend on the PHP runtime.
const preview = await readFile(path.join(outDir, "index.html"), "utf8");
if (!preview.includes("<html") || preview.includes("<?php")) {
  throw new Error("rad-atelier-4441 static preview is invalid");
}
await writeFile(path.join(outDir, ".nojekyll"), "", "utf8");
console.log(`[rad-atelier-4441] built static preview in ${outDir}`);
