# Negineh Gold Atelier — WordPress / WooCommerce Jewelry Storefront + Fullstack Demo

Unique export folder: `negineh-gold-atelier-8998`

This folder contains two coordinated implementations of the **گالری طلا نگین (Negineh Gold & Jewelry)** Persian RTL luxury gold shop:

## 1. Installable WordPress / WooCommerce Theme (folder root)
- `style.css` — WordPress theme header and full RTL styling
- `functions.php` — WooCommerce support, transparent gold price calculation, Toman currency, live pricing filter, cart drawer AJAX, shortcodes, newsletter signup
- `header.php`, `footer.php`, `front-page.php`, `page.php`, `single.php`, `index.php`, `woocommerce.php`, `404.php`, `searchform.php`
- `inc/gold-rates.php` — Appearance → نرخ طلا نگین admin page, shortcodes `[negineh_gold_rates]` and `[negineh_catalog]`, AJAX + REST `/wp-json/negineh/v1/rates`
- `inc/demo-import.php` — Appearance → راه‌اندازی نگین one-click demo importer (20 products, 6 categories, 3 articles, 4 pages; also imports WooCommerce products when WC is active)
- `inc/catalog.json` — Localized product/category/article catalog with Pexels product imagery
- `assets/js/theme.js` — Category filtering, image gallery, live rate refresh, cart drawer
- `screenshot.png` — Theme preview screenshot

### WordPress installation
1. Copy `negineh-gold-atelier-8998` into `wp-content/themes/` (or zip the WordPress theme root files).
2. In WP Admin, open **Appearance → Themes** and activate **Negineh Gold Atelier**.
3. Install and activate **WooCommerce** for full checkout, cart and payments (the theme also displays its catalog without WooCommerce).
4. Open **Appearance → راه‌اندازی نگین** and click **ساخت فروشگاه نمونه نگین**.
5. Open **Appearance → نرخ طلا نگین** to update the daily gram-18 and coin rates; product prices recalculate automatically.

## 2. Fullstack Next.js + PostgreSQL Preview (`nextjs-app/`)
- App Router storefront and WordPress-style admin (`/admin`, default demo password `negin1404`)
- Dynamic pricing from live gold rates, filtering, product reviews, blog, checkout, coupons, order tracking, newsletter and contact forms
- Drizzle ORM + PostgreSQL schema (`src/db/schema.ts`) and automatic first-request seeding (`src/db/seed.ts`)

```bash
cd nextjs-app
cp .env.example .env.local
npm install
npx drizzle-kit push
npm run dev
```

Set `DATABASE_URL` and `ADMIN_PASSWORD` in `.env.local`. Product photos are served from Pexels; no API key is required.
