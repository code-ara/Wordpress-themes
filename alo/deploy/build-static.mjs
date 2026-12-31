#!/usr/bin/env node
/**
 * Alo — static demo generator for GitHub Pages.
 *
 * Alo is a WordPress/WooCommerce theme (PHP) and cannot run on GitHub Pages.
 * This script renders the theme's front page, shop archives, single product
 * pages and 404 template into plain HTML, reusing the theme's own stylesheet,
 * fonts, product artwork and assets/theme.js, with the demo catalog from
 * inc/catalog.json.
 *
 * Usage:  node alo/deploy/build-static.mjs [outDir]
 */
import { cp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const themeDir = path.resolve(here, "..");
const outDir = path.resolve(process.argv[2] ?? path.join(here, "out"));

const catalog = JSON.parse(await readFile(path.join(themeDir, "inc/catalog.json"), "utf8"));

/* ---------------------------------------------------------------- helpers */

const FA = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const digits = (v) => String(v).replace(/\d/g, (d) => FA[Number(d)]);
const toman = (v) => `${digits(Number(v).toLocaleString("en-US"))} تومان`;
const esc = (v) =>
  String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const imageFor = (product, index = 0) => {
  const color = product.colors?.[index] ?? product.colors?.[0];
  const hex = (color?.hex ?? "#000000").replace("#", "").toLowerCase();
  return `assets/products/${product.slug}-${hex}.webp`;
};
const discountPercent = (p) =>
  p.oldPrice && p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;

const phones = catalog.filter((p) => p.category === "phone");
const accessories = catalog.filter((p) => p.category !== "phone");
const featured = [...phones]
  .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
  .slice(0, 6);
const phonePrices = phones.map((p) => p.price);
const lowBudget = Math.max(5, Math.ceil(Math.min(...phonePrices) / 5000000) * 5);
const highBudget = Math.max(lowBudget + 5, Math.ceil(Math.max(...phonePrices) / 5000000) * 5);
const defaultBudget = Math.min(Math.max(50, lowBudget + 5), highBudget);
const brands = Object.entries(
  catalog.reduce((acc, p) => {
    acc[p.brand] = (acc[p.brand] ?? 0) + 1;
    return acc;
  }, {}),
).sort((a, b) => b[1] - a[1]);

/* ------------------------------------------------------------- fragments */

const header = () => `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#ffc800" />
  <title>__TITLE__</title>
  <meta name="description" content="__DESCRIPTION__" />
  <link rel="stylesheet" href="__ROOT__style.css" />
  <link rel="stylesheet" href="__ROOT__alo-static.css" />
</head>
<body class="alo-demo">
<a class="skip screen-reader-text" href="#main">رفتن به محتوا</a>
<div class="demo-bar">
  <div class="shell">
    <span>دموی استاتیک قالب <strong>الو</strong> روی GitHub Pages</span>
    <span>نسخه‌ی اصلی روی وردپرس + ووکامرس اجرا می‌شود</span>
  </div>
</div>
<header class="site-header">
  <div class="shell">
    <p class="logo"><a href="__ROOT__index.html">الو</a></p>
    <nav class="main-nav" aria-label="اصلی">
      <ul class="menu">
        <li><a href="__ROOT__index.html">خانه</a></li>
        <li><a href="__ROOT__phones.html">گوشی‌ها</a></li>
        <li><a href="__ROOT__accessories.html">شارژر، هدفون، کابل</a></li>
        <li><a href="__ROOT__index.html#brands">برندها</a></li>
      </ul>
    </nav>
    <form class="search" role="search" method="get" action="__ROOT__phones.html">
      <label class="screen-reader-text" for="alo-s">جستجو</label>
      <input id="alo-s" type="search" name="q" placeholder="جستجوی گوشی، برند یا مدل…" />
      <button type="submit">بگرد</button>
    </form>
    <a class="cart-link" href="__ROOT__index.html#cart">سبد خرید <span class="count">۰</span></a>
  </div>
</header>
<main id="main">`;

const footer = () => `</main>
<footer class="site-footer">
  <div class="shell">
    <div>
      <p class="logo">الو</p>
      <p>تهران، خیابان ولیعصر، پلاک ۱۲۴<br />فروشگاه حضوری: شنبه تا پنجشنبه</p>
      <p>۹ صبح تا ۹ شب</p>
      <p class="tel"><bdi dir="ltr">۰۲۱-۹۱۰۰۱۲۳۴</bdi></p>
    </div>
    <nav aria-label="پایین صفحه">
      <ul class="menu">
        <li><a href="__ROOT__phones.html">گوشی‌ها</a></li>
        <li><a href="__ROOT__accessories.html">لوازم جانبی</a></li>
        <li><a href="https://github.com/code-ara/Wordpress-themes/tree/main/alo">کد قالب</a></li>
      </ul>
    </nav>
  </div>
</footer>
<div id="alo-toast" class="alo-toast" role="status" aria-live="polite" hidden></div>
<script src="__ROOT__assets/theme.js"></script>
<script src="__ROOT__alo-static.js"></script>
</body>
</html>`;

const page = ({ title, description, root = "", body }) =>
  `${header()}${body}${footer()}`
    .replace("__TITLE__", esc(title))
    .replace("__DESCRIPTION__", esc(description))
    .replaceAll("__ROOT__", root);

/* ---------------------------------------------------------------- pieces */

const productCard = (product, root = "") => `
      <li class="product" data-slug="${esc(product.slug)}" data-brand="${esc(product.brand)}" data-price="${product.price}" data-name="${esc(`${product.name} ${product.nameEn} ${product.brand}`)}">
        <a href="${root}product/${esc(product.slug)}.html">
          ${discountPercent(product) ? `<span class="onsale">${digits(discountPercent(product))}٪ تخفیف</span>` : ""}
          <img src="${root}${imageFor(product)}" alt="${esc(product.nameEn)}" loading="lazy" />
          <h2 class="woocommerce-loop-product__title">${esc(product.name)}</h2>
          <span class="price">${product.oldPrice ? `<del>${toman(product.oldPrice)}</del> ` : ""}<ins>${toman(product.price)}</ins></span>
        </a>
        <p class="alo-spec-line">${esc(product.specs?.[0]?.value ?? "")} · ${esc(product.specs?.[4]?.value ?? "")}</p>
        <div class="dots">${(product.colors ?? []).map((c) => `<span title="${esc(c.name)}" style="background:${esc(c.hex)}"></span>`).join("")}</div>
      </li>`;

const productGrid = (items, root = "") => `<div class="woocommerce alo-grid-wrap">
    <ul class="products" id="alo-products">${items.map((item) => productCard(item, root)).join("")}
    </ul>
  </div>`;

/* ------------------------------------------------------------------ pages */

const homeBody = () => `
<section class="hero">
  <div class="shell">
    <h1>الو؟<br />گوشی نو می‌خوای؟</h1>
    <div>
      <p>از ویترین انتخاب کن، قیمتش زیر همان گوشی نوشته.</p>
      <a class="btn" href="phones.html">دیدن همه‌ی گوشی‌ها</a>
    </div>
  </div>
  <div class="shelf">
    <ul aria-label="ویترین">
      ${featured
        .map(
          (product) => `<li>
        <a href="product/${esc(product.slug)}.html">
          <img src="${imageFor(product)}" alt="" loading="eager" />
          <span class="tag"><span>${esc(product.name)}</span><strong>${toman(product.price).replace(" تومان", "")}</strong></span>
        </a>
      </li>`,
        )
        .join("\n      ")}
    </ul>
  </div>
</section>

<section class="shell block budget-finder" data-url="phones.html">
  <div>
    <h2>چقدر می‌خوای خرج کنی؟</h2>
    <p class="mute">دسته را بکش؛ بهترین گوشی‌هایی که با این بودجه می‌شود خرید را نشان می‌دهیم.</p>
    <label for="alo-budget">
      <span class="big" aria-hidden="true">تا <output>${digits(defaultBudget)}</output> <small>میلیون تومان</small></span>
    </label>
    <input class="budget" id="alo-budget" type="range" min="${lowBudget}" max="${highBudget}" step="5" value="${defaultBudget}" />
    <a class="btn more" href="phones.html?max_price=${defaultBudget * 1000000}">دیدن همه‌ی این گوشی‌ها</a>
  </div>
  <ul aria-live="polite">
    ${[...phones]
      .sort((a, b) => b.price - a.price)
      .map(
        (product, index) => `<li data-price="${product.price}"${product.price <= defaultBudget * 1000000 && index < 3 ? "" : " hidden"}>
      <span class="pic"><img src="${imageFor(product)}" alt="" /></span>
      <span>
        <a href="product/${esc(product.slug)}.html">${esc(product.name)}</a>
        <span class="price">${toman(product.price)}</span>
      </span>
    </li>`,
      )
      .join("\n    ")}
  </ul>
</section>

<section class="shell block">
  <h2>گوشی‌ها</h2>
  ${productGrid(phones)}
</section>

<section class="shell block">
  <h2>شارژر، هدفون، کابل</h2>
  ${productGrid(accessories)}
</section>

<section class="shell block" id="brands">
  <h2>برندها</h2>
  <ul class="brands">
    ${brands
      .map(
        ([brand, count]) =>
          `<li><a href="phones.html?brand=${encodeURIComponent(brand)}"><strong>${esc(brand)}</strong><span>${digits(count)} کالا</span></a></li>`,
      )
      .join("\n    ")}
  </ul>
</section>`;

const archiveBody = (title, intro, items, activeCategory) => `
<section class="shell page-body">
  <h1>${esc(title)}</h1>
  <p class="mute">${esc(intro)}</p>
  <div class="filters">
    <h2>دسته‌ها</h2>
    <ul>
      <li><a href="phones.html"${activeCategory === "phone" ? ' aria-current="page"' : ""}>گوشی موبایل</a></li>
      <li><a href="accessories.html"${activeCategory !== "phone" ? ' aria-current="page"' : ""}>لوازم جانبی</a></li>
    </ul>
    <h2>برندها</h2>
    <ul>
      ${brands
        .map(([brand]) => `<li><a href="phones.html?brand=${encodeURIComponent(brand)}">${esc(brand)}</a></li>`)
        .join("\n      ")}
    </ul>
  </div>
  <p class="woocommerce-result-count" id="alo-count">${digits(items.length)} محصول</p>
  ${productGrid(items)}
  <p class="alo-demo-note">فیلترها و مرتب‌سازی در این دمو با جاوااسکریپت مرورگر روی همان کاتالوگ استاتیک انجام می‌شوند.</p>
</section>`;

const productBody = (product) => {
  const colors = product.colors ?? [];
  const off = discountPercent(product);
  const related = catalog
    .filter((p) => p.category === product.category && p.slug !== product.slug)
    .slice(0, 4);
  const archive = product.category === "phone" ? "phones" : "accessories";
  return `
<section class="shell page-body">
  <nav class="alo-breadcrumb"><a href="../index.html">خانه</a> / <a href="../${archive}.html">${product.category === "phone" ? "گوشی‌ها" : "لوازم جانبی"}</a> / <span>${esc(product.name)}</span></nav>
  <div class="woocommerce alo-single">
    <div class="alo-gallery">
      <img id="alo-main-image" src="${imageFor(product)}" alt="${esc(product.nameEn)}" />
      <div class="alo-thumbs">
        ${colors
          .map(
            (color, index) =>
              `<button type="button" data-image="${imageFor(product, index)}" title="${esc(color.name)}"><img src="${imageFor(product, index)}" alt="${esc(color.name)}" /></button>`,
          )
          .join("\n        ")}
      </div>
    </div>
    <div class="summary">
      <h1>${esc(product.name)}</h1>
      <p class="alo-en">${esc(product.nameEn)}</p>
      <p class="alo-summary_text">${esc(product.summary)}</p>
      <p class="price">
        ${product.oldPrice ? `<del>${toman(product.oldPrice)}</del> ` : ""}<ins>${toman(product.price)}</ins>
        ${off ? `<span class="onsale">${digits(off)}٪ تخفیف</span>` : ""}
      </p>
      <p class="alo-stock">${product.stock > 0 ? `${digits(product.stock)} عدد در انبار` : "ناموجود"}</p>
      ${
        colors.length
          ? `<div class="alo-block"><h2>رنگ</h2><div class="alo-colors">${colors
              .map(
                (c, index) =>
                  `<button type="button" class="alo-color" data-image="${imageFor(product, index)}"><span style="background:${esc(c.hex)}"></span>${esc(c.name)}</button>`,
              )
              .join("")}</div></div>`
          : ""
      }
      ${
        product.storages?.length
          ? `<div class="alo-block"><h2>حافظه</h2><div class="alo-storages">${product.storages
              .map(
                (s) =>
                  `<span class="alo-chip">${esc(s.label)}${s.delta ? ` <small>+${digits(Number(s.delta).toLocaleString("en-US"))} تومان</small>` : ""}</span>`,
              )
              .join("")}</div></div>`
          : ""
      }
      <button type="button" class="btn alo-buy" data-name="${esc(product.name)}">افزودن به سبد خرید</button>
      <p class="alo-demo-note">پرداخت و سفارش فقط در نسخه‌ی وردپرس/ووکامرس فعال است.</p>
      <table class="alo-specs">
        <caption>مشخصات فنی</caption>
        <tbody>
          ${(product.specs ?? [])
            .map((spec) => `<tr><th scope="row">${esc(spec.label)}</th><td>${esc(spec.value)}</td></tr>`)
            .join("\n          ")}
        </tbody>
      </table>
    </div>
  </div>
</section>
${
  related.length
    ? `<section class="shell block">
  <h2>مدل‌های مشابه</h2>
  ${productGrid(related, "../")}
</section>`
    : ""
}`;
};

/* -------------------------------------------------------------- css / js */

const extraCss = `/* Static demo additions (not part of the WordPress theme). */
.demo-bar { background: #15181e; color: #fff; font-size: .8rem; }
.demo-bar .shell { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .5rem; padding-block: .55rem; }
.demo-bar strong { color: #ffc800; }
.logo a { text-decoration: none; }
.alo-grid-wrap ul.products { grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr)); }
.alo-spec-line { margin: .25rem 0 0; color: var(--mute); font-size: .8rem; }
.alo-demo-note { color: var(--mute); font-size: .8rem; }
.alo-toast { position: fixed; inset-inline: 1rem; bottom: 1.25rem; z-index: 40; max-width: 26rem; margin-inline: auto; padding: .85rem 1.2rem; border-radius: .9rem; background: var(--ink); color: #fff; font-size: .9rem; text-align: center; box-shadow: 0 12px 30px rgb(21 24 30 / .25); }
.alo-breadcrumb { margin-bottom: 1.5rem; color: var(--mute); font-size: .85rem; }
.alo-breadcrumb a { text-decoration: none; }
.alo-single { display: grid; gap: 2.5rem; align-items: start; }
@media (min-width: 55rem) { .alo-single { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
.alo-gallery > img { width: 100%; aspect-ratio: 4 / 5; padding: 2rem; border-radius: 1.25rem; background: var(--fog); object-fit: contain; }
.alo-thumbs { display: flex; flex-wrap: wrap; gap: .6rem; margin-top: 1rem; }
.alo-thumbs button { width: 4.5rem; padding: .35rem; border: 2px solid var(--line); border-radius: .9rem; background: var(--fog); cursor: pointer; }
.alo-thumbs button:hover, .alo-thumbs button[aria-current="true"] { border-color: var(--ink); }
.alo-thumbs img { display: block; width: 100%; height: 4rem; object-fit: contain; }
.alo-single .summary h1 { font-size: clamp(2.2rem, 4vw, 3rem); }
.alo-en { color: var(--mute); direction: ltr; text-align: right; font-size: .85rem; margin-top: -.5rem; }
.alo-summary_text { font-size: 1.05rem; }
.alo-single .price { display: flex; align-items: center; gap: .6rem; flex-wrap: wrap; font: 400 1.9rem/1.4 var(--sign); }
.alo-single .price del { font: 400 .95rem/1.4 Vazirmatn, Tahoma, sans-serif; color: var(--mute); }
.alo-single .price ins { text-decoration: none; }
.alo-single .price .onsale { position: static; }
.alo-stock { color: var(--answer); font-weight: 700; font-size: .9rem; }
.alo-block { margin-top: 1.5rem; }
.alo-block h2 { font: 700 1rem/1.8 Vazirmatn, Tahoma, sans-serif; margin: 0 0 .5rem; }
.alo-colors, .alo-storages { display: flex; flex-wrap: wrap; gap: .5rem; }
.alo-color { display: inline-flex; align-items: center; gap: .5rem; padding: .45rem .9rem; border: 1px solid var(--line); border-radius: 999px; background: #fff; font-size: .85rem; cursor: pointer; }
.alo-color[aria-current="true"] { border-color: var(--ink); background: var(--fog); }
.alo-color span { width: 1rem; height: 1rem; border: 1px solid rgb(21 24 30 / .25); border-radius: 50%; }
.alo-chip { padding: .45rem .9rem; border: 1px solid var(--line); border-radius: .75rem; background: var(--fog); font-size: .85rem; }
.alo-chip small { color: var(--mute); }
.alo-buy { margin-top: 1.75rem; min-width: 14rem; background: var(--answer); }
.alo-buy:hover { background: var(--answer-dark); }
.alo-specs { width: 100%; margin-top: 2rem; border-collapse: collapse; font-size: .9rem; }
.alo-specs caption { padding-bottom: .75rem; font: 400 1.4rem/1.4 var(--sign); text-align: right; }
.alo-specs th, .alo-specs td { padding: .65rem .5rem; border-bottom: 1px solid var(--line); text-align: right; }
.alo-specs th { width: 40%; color: var(--mute); font-weight: 500; }
.alo-empty { padding: 3rem 0; text-align: center; color: var(--mute); }
`;

const extraJs = `/* Alo static demo: URL driven filtering on the archive pages. */
(function () {
  var toast = document.getElementById("alo-toast");
  var show = function (message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(show.timer);
    show.timer = setTimeout(function () { toast.hidden = true; }, 3200);
  };

  var grid = document.getElementById("alo-products");
  if (grid) {
    var items = Array.prototype.slice.call(grid.querySelectorAll("li.product"));
    var params = new URLSearchParams(location.search);
    var q = (params.get("q") || "").trim().toLowerCase();
    var brand = (params.get("brand") || "").trim();
    var maxPrice = Number(params.get("max_price") || 0);
    var sort = params.get("sort") || "";
    var count = document.getElementById("alo-count");

    items.forEach(function (item) {
      var name = (item.dataset.name || "").toLowerCase();
      var price = Number(item.dataset.price || 0);
      var ok = true;
      if (q && name.indexOf(q) === -1) ok = false;
      if (brand && item.dataset.brand !== brand) ok = false;
      if (maxPrice && price > maxPrice) ok = false;
      item.hidden = !ok;
    });

    if (sort === "cheap") items.sort(function (a, b) { return a.dataset.price - b.dataset.price; });
    if (sort === "expensive") items.sort(function (a, b) { return b.dataset.price - a.dataset.price; });
    if (sort === "name") items.sort(function (a, b) { return a.dataset.name.localeCompare(b.dataset.name, "fa"); });
    items.forEach(function (item) { grid.appendChild(item); });

    var shown = items.filter(function (item) { return !item.hidden; }).length;
    if (count) {
      count.textContent = Number(shown).toLocaleString("fa-IR") + " محصول" + (brand ? " از " + brand : "") + (q ? " برای «" + params.get("q") + "»" : "");
    }
    if (!shown) {
      var empty = document.createElement("p");
      empty.className = "alo-empty";
      empty.textContent = "محصولی با این فیلترها پیدا نشد. فیلترها را پاک کنید.";
      grid.parentNode.appendChild(empty);
    }
  }

  var main = document.getElementById("alo-main-image");
  document.querySelectorAll("[data-image]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (main) main.src = button.dataset.image;
      document.querySelectorAll("[data-image]").forEach(function (other) {
        other.setAttribute("aria-current", other === button ? "true" : "false");
      });
    });
  });

  document.querySelectorAll(".alo-buy").forEach(function (button) {
    button.addEventListener("click", function () {
      show("«" + button.dataset.name + "» در نسخه‌ی دمو به سبد اضافه شد. برای خرید واقعی قالب را روی وردپرس/ووکامرس نصب کنید.");
    });
  });
})();
`;

const notFound = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>صفحه پیدا نشد | الو</title>
  <link rel="stylesheet" href="/Wordpress-themes/alo/style.css" />
</head>
<body>
  <main class="shell page-body">
    <h1>این صفحه پیدا نشد</h1>
    <p>آدرس را بررسی کنید یا از صفحه‌ی نخست شروع کنید.</p>
    <p><a class="btn" href="/Wordpress-themes/alo/">بازگشت به فروشگاه</a></p>
  </main>
</body>
</html>`;

/* -------------------------------------------------------------- write out */

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

await cp(path.join(themeDir, "assets"), path.join(outDir, "assets"), { recursive: true });
await cp(path.join(themeDir, "style.css"), path.join(outDir, "style.css"));
await cp(path.join(themeDir, "screenshot.png"), path.join(outDir, "screenshot.png")).catch(() => {});
await writeFile(path.join(outDir, "alo-static.css"), extraCss, "utf8");
await writeFile(path.join(outDir, "alo-static.js"), extraJs, "utf8");

await writeFile(
  path.join(outDir, "index.html"),
  page({
    title: "الو | فروشگاه گوشی موبایل — دموی استاتیک قالب ووکامرس",
    description:
      "دموی استاتیک قالب الو: ویترین قیمت‌دار گوشی‌ها، انتخاب بر اساس بودجه، برندها و محصولات نمونه.",
    body: homeBody(),
  }),
  "utf8",
);

await writeFile(
  path.join(outDir, "phones.html"),
  page({
    title: "گوشی‌های موبایل | الو",
    description: "فهرست گوشی‌های موبایل با قیمت و مشخصات، همراه با فیلتر برند و بودجه.",
    body: archiveBody(
      "گوشی‌های موبایل",
      `${phones.length} گوشی با گارانتی رسمی؛ قیمت‌ها به تومان و شامل مالیات است.`,
      phones,
      "phone",
    ),
  }),
  "utf8",
);

await writeFile(
  path.join(outDir, "accessories.html"),
  page({
    title: "شارژر، هدفون، کابل | الو",
    description: "لوازم جانبی همراه گوشی؛ شارژر سریع، هدفون و پاوربانک.",
    body: archiveBody(
      "شارژر، هدفون، کابل",
      `${accessories.length} لوازم جانبی اصل برای کامل کردن تجربه‌ی گوشی نو.`,
      accessories,
      "accessory",
    ),
  }),
  "utf8",
);

await mkdir(path.join(outDir, "product"), { recursive: true });
for (const product of catalog) {
  await writeFile(
    path.join(outDir, "product", `${product.slug}.html`),
    page({
      title: `${product.name} | الو`,
      description: product.summary,
      root: "../",
      body: productBody(product),
    }),
    "utf8",
  );
}

await writeFile(path.join(outDir, "404.html"), notFound, "utf8");

console.log(
  `[alo] static demo written to ${path.relative(process.cwd(), outDir)} — ${catalog.length} products, ${catalog.length + 4} pages`,
);
