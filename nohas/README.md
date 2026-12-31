# نُحاس — فروشگاه وسایل آشپزخانه (Nohas Kitchenware Shop)

A complete Persian (RTL) luxury kitchenware store built with **Next.js (App Router)**, **TypeScript**,
**Tailwind CSS v4** and **PostgreSQL via Drizzle ORM**, with a WooCommerce-compatible REST endpoint
(`/wp-json/wc/v3/products`) and WordPress/WooCommerce integration notes (`/wordpress`).

**Live demo (GitHub Pages):** https://code-ara.github.io/Wordpress-themes/nohas/

## Features

- Storefront: cinematic "fire room" hero with a rotating Persian rug, six arched category doors, typography wall with floating product cards, three poetic panels, signature knife with three handle finishes and a macro lens, bestsellers, counters, dark workshop story, testimonial ticker, journal and Instagram grid
- Shop archive with live filters (category, price cap, sale only, search, sorting) synced to the URL
- Product pages: gallery with hover zoom and keyboard lightbox, color swatches, tabs (specs, care, story, reviews), sticky add-to-cart, related products
- Cart drawer (right side) with free-shipping progress, toast notifications, full cart page with coupons, wishlist
- 3-step checkout with Persian digit validation and server-side price calculation, order success page, order tracking
- Reviews stored in PostgreSQL (average rating updated automatically)
- Blog with article pages, custom 404, `prefers-reduced-motion` support
- Catalog auto-seeds on first run (24 products, 6 categories, reviews, 4 blog posts)

Demo coupons: `NOHAS10` (10%), `SOFREH15` (15%).

## Run locally (full-stack mode)

```bash
npm install
cp .env.example .env        # point DATABASE_URL to your PostgreSQL instance
npx drizzle-kit push        # create tables
npm run dev                 # http://localhost:3000
```

## Static demo for GitHub Pages

GitHub Pages only serves static files, so the shop ships with an opt-in static mode. In this mode the
catalog, filters, cart, wishlist, blog and product pages are fully functional, while orders, reviews
and order tracking are simulated and stored in the visitor's browser (localStorage).

```bash
# base path = /<repository>/<folder>
STATIC_EXPORT=1 NEXT_PUBLIC_STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/Wordpress-themes/nohas \
  bash -c 'rm -rf src/app/api src/app/wp-json && npx next build'   # output in ./out
```

(Remove the API folders only in a throw-away checkout — the CI workflow does this automatically.)

### Automatic publishing

`deploy/pages-workflow.yml` is the GitHub Actions workflow that builds this folder and publishes it
together with the landing page in `deploy/pages-site/index.html`:

1. Make sure the workflow exists at `.github/workflows/deploy-pages.yml` in the repository root
   (copy it from `nohas/deploy/pages-workflow.yml` if it is not there yet — pushing workflow files
   requires a token with the `workflow` scope).
2. In **Settings → Pages**, set **Source** to **GitHub Actions** (the workflow also tries to enable this
   automatically). Pages on a *private* repository requires GitHub Pro/Team; on the Free plan make the
   repository public.
3. In **Settings → Actions → General → Workflow permissions**, keep "Read and write" or leave the
   default — the workflow declares its own `pages: write` / `id-token: write` permissions.
4. Push to `main` (or run the workflow manually). The site is published at
   `https://code-ara.github.io/Wordpress-themes/` with the shop at `.../Wordpress-themes/nohas/`.
