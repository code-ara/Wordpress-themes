# نُحاس — فروشگاه وسایل آشپزخانه

A complete Persian (RTL) kitchenware store built with **Next.js (App Router)**, **TypeScript**,
**Tailwind CSS v4** and **PostgreSQL via Drizzle ORM**, with a WooCommerce-style REST endpoint
(`/wp-json/wc/v3/products`).

## Features

- Storefront: cinematic hero, six category doors, typography wall, signature knife with color variants and macro lens, bestsellers, stats, workshop story, testimonials, journal and Instagram grid
- Shop archive with live filters (category, price cap, sale only, search, sorting) synced to the URL
- Product pages with gallery & lightbox, color swatches, tabs (specs, care, story, reviews), related products
- Reviews stored in PostgreSQL (rating average updated automatically)
- Cart drawer and cart page with coupons and a free-shipping progress bar; wishlist (localStorage)
- 3-step checkout with server-side price calculation, order success page, order tracking by code
- Blog with article pages, WordPress/WooCommerce integration notes, custom 404
- Catalog auto-seeds on first run (24 products, 6 categories, reviews, blog posts)

## Run locally (live mode, PostgreSQL)

```bash
npm install
cp .env.example .env        # adjust DATABASE_URL to your PostgreSQL instance
npx drizzle-kit push        # create tables
npm run dev                 # http://localhost:3000
```

Demo coupons: `NOHAS10` (10%), `SOFREH15` (15%).

## GitHub Pages (static demo)

The live server features (orders, reviews, database) cannot run on GitHub Pages, so the
Pages build is a static demo of the storefront: catalog, filters, cart, wishlist, product
pages and blog all work; placing orders and reviews show a demo notice.

```bash
node scripts/build-static.mjs   # output: _site/nohas/ (+ landing page at _site/index.html)
```

The workflow in `.github/workflows/pages.yml` runs this script on every push that touches
`nohas/` and deploys `_site` to GitHub Pages.
