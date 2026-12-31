// Builds a static copy of the شاپ for GitHub Pages.
// - copies the project (without node_modules, .env, build output) into .static-build/
// - removes server-only code (API routes, /wp-json endpoint, force-dynamic markers)
// - runs `next build` with STATIC_EXPORT=1 and the Pages base path
// - writes the result to _site/<shop>/ with a landing page at _site/index.html
import { cp, rm, mkdir, readdir, readFile, writeFile, symlink } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const repoName = process.env.REPO_NAME || "Wordpress-themes";
const shopSlug = "nohas";
const basePath = `/${repoName}/${shopSlug}`;
const work = path.join(root, ".static-build");
const siteRoot = path.join(root, "_site");
const shopOut = path.join(siteRoot, shopSlug);

const SKIP = new Set([
  "node_modules",
  ".next",
  ".static-build",
  "_site",
  "out",
  ".env",
  ".git",
]);

function run(cmd, args, cwd, extraEnv) {
  const r = spawnSync(cmd, args, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
  });
  if (r.status !== 0) {
    console.error(`Command failed: ${cmd} ${args.join(" ")}`);
    process.exit(r.status ?? 1);
  }
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...(await walk(p)));
    else files.push(p);
  }
  return files;
}

const TEXT_FILE = /\.(html|js|css|txt|json)$/i;
const ROOT_ASSET = /(["'(])\/(images|fonts)\//g;

const landing = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>فروشگاه‌های قالب وردپرس</title>
</head>
<body style="font-family: Tahoma, sans-serif; background: #f3ede2; color: #211e1a; padding: 48px;">
  <h1>فروشگاه‌های قالب وردپرس</h1>
  <ul>
    <li><a href="nohas/">نُحاس — فروشگاه وسایل آشپزخانه</a></li>
  </ul>
</body>
</html>
`;

async function main() {
  await rm(work, { recursive: true, force: true });
  await mkdir(work, { recursive: true });

  for (const entry of await readdir(root)) {
    if (SKIP.has(entry)) continue;
    await cp(path.join(root, entry), path.join(work, entry), { recursive: true });
  }
  await symlink(path.join(root, "node_modules"), path.join(work, "node_modules"), "dir");

  // Static hosting cannot run API routes or request-time rendering.
  await rm(path.join(work, "src/app/api"), { recursive: true, force: true });
  await rm(path.join(work, "src/app/wp-json"), { recursive: true, force: true });
  for (const f of await walk(path.join(work, "src"))) {
    if (!/\.(tsx|ts)$/.test(f)) continue;
    const src = await readFile(f, "utf8");
    const next = src.replace(/export const dynamic = "force-dynamic";\s*/g, "");
    if (next !== src) await writeFile(f, next);
  }

  run(
    "npx",
    ["next", "build"],
    work,
    {
      STATIC_EXPORT: "1",
      NEXT_PUBLIC_STATIC_DEMO: "1",
      NEXT_PUBLIC_BASE_PATH: basePath,
      NEXT_TELEMETRY_DISABLED: "1",
    },
  );

  // Next rewrites its own assets for basePath, but hard-coded "/images/..." and
  // "/fonts/..." references from the catalog data and CSS must be prefixed here.
  const out = path.join(work, "out");
  for (const f of await walk(out)) {
    if (!TEXT_FILE.test(f)) continue;
    const src = await readFile(f, "utf8");
    const next = src.replace(ROOT_ASSET, (_m, q, dir) => `${q}${basePath}/${dir}/`);
    if (next !== src) await writeFile(f, next);
  }

  await rm(siteRoot, { recursive: true, force: true });
  await mkdir(shopOut, { recursive: true });
  await cp(out, shopOut, { recursive: true });
  await writeFile(path.join(siteRoot, ".nojekyll"), "");
  await writeFile(path.join(siteRoot, "index.html"), landing);
  console.log(`Static site ready at ${shopOut} (base path ${basePath})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
