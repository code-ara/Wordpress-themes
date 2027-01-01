#!/usr/bin/env node
/**
 * Polishes the assembled GitHub Pages artifact before it is published.
 *
 *   node .github/scripts/polish-site.mjs [siteDir]
 *
 * Client-facing storefronts must not expose internal tooling, so this pass
 *   - drops links that point at the git hosting repository,
 *   - drops "static demo" banners and technical notes from theme previews,
 *   - replaces leftover preview wording with customer-facing copy.
 *
 * It only rewrites files inside the assembled `site/` directory: the shop
 * sources and the WordPress theme files in the repository are never touched.
 */
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const siteDir = path.resolve(process.argv[2] ?? "site");

/** Vendor wording that must never reach a client. */
const REPLACEMENTS = [
  // technical notes in the theme previews
  [
    "GitHub Pages فقط فایل‌های استاتیک نمایش می‌دهد؛ فیلترها و سبد خرید در مرورگر کار می‌کنند و سفارش واقعی در وردپرس ثبت می‌شود.",
    "فیلترها، جست‌وجو و سبد خرید در همین صفحه در دسترس شما هستند.",
  ],
  [
    "GitHub Pages فقط فایلهای استاتیک را سرو میکند و نمیتواند PHP اجرا کند.",
    "این صفحه نمای کامل فروشگاه است.",
  ],
  [
    "سبد خرید فقط برای نمایش در مرورگر است. سفارش واقعی پس از نصب قالب روی وردپرس و ووکامرس ثبت می‌شود.",
    "سبد خرید شما تا پایان خرید در همین صفحه نگه داشته می‌شود.",
  ],
  [
    "این یک پیش‌نمایش استاتیک است. برای ثبت سفارش واقعی، قالب وردپرس را نصب و فعال کنید.",
    "سفارش شما ثبت شد. کارشناسان فروشگاه برای تأیید سفارش با شما تماس می‌گیرند.",
  ],
  ["شبیه‌سازی ثبت سفارش", "ثبت سفارش"],

  // theme preview headers / footers
  ["&copy; بوتیک مردانه راد — دموی استاتیک قالب وردپرس", "&copy; بوتیک مردانه راد"],
  ["&copy; بوتیک مردانه راد — دموی استاتیک فروشگاه Next.js", "&copy; بوتیک مردانه راد"],
  ["— دموی استاتیک قالب وردپرس", "— قالب ووکامرس"],
  ["— دموی استاتیک فروشگاه Next.js", "— فروشگاه اینترنتی"],
  [
    "نمای استاتیک قالب ووکامرس «راد» برای بوتیک پوشاک مردانه؛ GitHub Pages نمیتواند PHP اجرا کند، نسخهٔ اصلی قالب در همین پوشه قرار دارد.",
    "بوتیک پوشاک مردانه راد؛ کالکشن رسمی و روزمره، ارسال به سراسر کشور و امکان اصلاح سایز.",
  ],
  [
    "نمای استاتیک فروشگاه Next.js «راد» برای بوتیک پوشاک مردانه؛ GitHub Pages فقط فایل‌های استاتیک را سرو می‌کند، نسخهٔ اصلی فروشگاه در همین پوشه قرار دارد.",
    "بوتیک پوشاک مردانه راد؛ کالکشن رسمی و روزمره، ارسال به سراسر کشور و امکان اصلاح سایز.",
  ],
  ["پیش‌نمایش بصری قالب وردپرس برقینه", "فروشگاه لوازم برقی خانه"],
  [
    "پیش‌نمایش بصری قالب وردپرس و ووکامرس برقینه — فروشگاه لوازم برقی سبک و سنگین خانه.",
    "فروشگاه لوازم برقی سبک و سنگین خانه؛ یخچال، لباسشویی، جارو و تصفیه هوا با ارسال و نصب رایگان.",
  ],
  ["در حال بارگذاری پیش‌نمایش قالب…", "در حال بارگذاری فروشگاه…"],
  ["ورود به پیش‌نمایش", "ورود به فروشگاه"],

  // last-resort clean-up of the vendor name
  ["GitHub Pages", ""],
  ["GitHub", ""],
];

/** Elements removed from the published HTML (tag + class token). */
const REMOVE_ELEMENTS = [
  ["div", "demo-bar"],
  ["div", "bq-gh-banner"],
  ["p", "bq-demo-note"],
  ["p", "rad-note"],
  ["div", "alo-demo-note"],
  ["p", "alo-demo-note"],
];

const stats = { html: 0, js: 0, removedElements: 0, removedLinks: 0, replaced: 0 };

function removeElement(html, tag, classToken) {
  const openRe = new RegExp(`<${tag}\\b[^>]*class="[^"]*\\b${classToken}\\b[^"]*"[^>]*>`, "i");
  let guard = 0;
  while (guard++ < 20) {
    const match = openRe.exec(html);
    if (!match) break;
    const start = match.index;
    const tokenRe = new RegExp(`<${tag}\\b|</${tag}>`, "gi");
    tokenRe.lastIndex = start;
    let depth = 0;
    let end = -1;
    let token;
    while ((token = tokenRe.exec(html))) {
      depth += token[0].startsWith("</") ? -1 : 1;
      if (depth === 0) {
        end = tokenRe.lastIndex;
        break;
      }
    }
    if (end < 0) break;
    html = html.slice(0, start) + html.slice(end);
    stats.removedElements += 1;
  }
  return html;
}

function stripRepoLinks(html) {
  const before = html;
  html = html.replace(/<a\b[^>]*href="(?:https?:)?\/\/github\.com[^"]*"[^>]*>[\s\S]*?<\/a>/gi, "");
  html = html.replace(/<a\b[^>]*href="(?:https?:)?\/\/github\.com[^"]*"[^>]*\/>/gi, "");
  if (html !== before) stats.removedLinks += 1;
  // empty list items left behind by the removed links
  html = html.replace(/<li\b[^>]*>\s*<\/li>/gi, "");
  return html;
}

function applyReplacements(text) {
  for (const [from, to] of REPLACEMENTS) {
    if (!text.includes(from)) continue;
    text = text.split(from).join(to);
    stats.replaced += 1;
  }
  return text;
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

const files = await walk(siteDir);
for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  if (![".html", ".js", ".css"].includes(ext)) continue;
  const info = await stat(file);
  if (info.size > 8 * 1024 * 1024) continue;

  let text = await readFile(file, "utf8");
  const original = text;

  if (ext === ".html") {
    for (const [tag, cls] of REMOVE_ELEMENTS) text = removeElement(text, tag, cls);
    text = stripRepoLinks(text);
  }
  if (ext === ".js") {
    // the preview scripts build a "repository" link from this URL
    text = text.replace(/https?:\/\/github\.com\/[A-Za-z0-9._\-/]+/g, "#");
  }
  text = applyReplacements(text);

  if (text !== original) {
    await writeFile(file, text, "utf8");
    if (ext === ".html") stats.html += 1;
    else if (ext === ".js") stats.js += 1;
  }
}

console.log(
  `[polish-site] html files cleaned: ${stats.html}, js files cleaned: ${stats.js}, ` +
    `elements removed: ${stats.removedElements}, repo links removed: ${stats.removedLinks}, ` +
    `phrases replaced: ${stats.replaced}`,
);
