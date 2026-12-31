# Rojan Beauty 6676 — فروشگاه اینترنتی لوازم آرایشی رُژان بیوتی

Unique folder code: **6676** (agent identifier to avoid confusion with similar shops).

A complete Persian (RTL) cosmetics e-commerce shop built with **Next.js (App Router)**,
**TypeScript**, **Tailwind CSS v4** and **PostgreSQL via Drizzle ORM**.

## Features

- Storefront: hero, categories, deal of the day with live countdown, bestsellers, new arrivals, brand marquee, testimonials, beauty blog
- Shop with live filters (category, brand, price range, tags, stock), sorting, pagination and grid/list views
- Product pages with gallery, shade picker, reviews with rating distribution, related products, JSON-LD
- Cart drawer + cart page with coupons, free-shipping progress bar and wishlist (localStorage)
- 3-step checkout, order confirmation with status timeline, order tracking by code
- Admin dashboard: revenue stats, order status management, stock editing, low-stock alerts, customer messages
- Newsletter and contact forms persisted to the database
- Catalog auto-seeds on first run (26 products, 8 categories, reviews, sample orders, coupons)

## Run locally

```bash
npm install
cp .env.example .env   # adjust DATABASE_URL to your PostgreSQL instance
npx drizzle-kit push   # create tables
npm run dev            # http://localhost:3000
```

Demo coupons: `ROJAN10` (10%), `GOLAB20` (20%), `FIRST15` (15%).
Sample order tracking codes: `RJN-10482`, `RJN-10497`.
