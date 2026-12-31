#!/usr/bin/env node
/**
 * Builds a static GitHub Pages preview alongside the real WooCommerce theme.
 * Does not modify the PHP theme files. Output: barghineh/deploy/out/
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const themeDir = path.resolve(__dirname, "..");
const outDir = path.resolve(__dirname, "out");

const catalog = JSON.parse(readFileSync(path.join(themeDir, "demo/catalog.json"), "utf8"));
mkdirSync(path.join(themeDir, "preview"), { recursive: true });
writeFileSync(path.join(themeDir, "preview/catalog.js"), `window.BARGINEH_CATALOG = ${JSON.stringify(catalog, null, 2)};\n`, "utf8");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

for (const dir of ["assets", "demo", "preview"]) {
  cpSync(path.join(themeDir, dir), path.join(outDir, dir), { recursive: true });
}
if (existsSync(path.join(themeDir, "screenshot.png"))) {
  cpSync(path.join(themeDir, "screenshot.png"), path.join(outDir, "screenshot.png"));
}

// Archive only the installable WordPress theme (exclude preview and deploy tooling).
const python = `
import os, sys, zipfile
out, root = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for dirpath, dirnames, filenames in os.walk(root):
        rel = os.path.relpath(dirpath, root)
        if rel == '.':
            dirnames[:] = [d for d in dirnames if d not in ('preview', 'deploy')]
        elif rel.split(os.sep)[0] in ('preview', 'deploy'):
            dirnames[:] = []
            continue
        dirnames.sort()
        for name in sorted(filenames):
            if rel == '.' and name == 'README.md':
                continue
            full = os.path.join(dirpath, name)
            z.write(full, os.path.join('barghineh', os.path.relpath(full, root)))
`;
execFileSync("python3", ["-c", python, path.join(outDir, "barghineh.zip"), themeDir], { stdio: "inherit" });

writeFileSync(path.join(outDir, ".nojekyll"), "");
writeFileSync(path.join(outDir, "index.html"), `<!doctype html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=./preview/"><title>برقینه</title></head>
<body style="font-family:Tahoma,sans-serif;background:#f4f3ef;color:#0e2a2b;padding:48px;text-align:center"><h1>برقینه</h1><p>در حال بارگذاری پیش‌نمایش قالب…</p><p><a href="./preview/">ورود به پیش‌نمایش</a> · <a href="./barghineh.zip" download>دانلود قالب وردپرس</a></p></body></html>\n`, "utf8");

console.log("[barghineh] static preview and installable theme zip ready at", outDir);
