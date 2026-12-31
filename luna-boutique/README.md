# لونا بوتیک — فروشگاه پوشاک زنانه (Luna Boutique)

A complete Persian (RTL) women's boutique built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4** and **PostgreSQL via Drizzle ORM**.

**Live demo (GitHub Pages):** https://code-ara.github.io/Wordpress-themes/luna-boutique/

## Features

- Editorial Persian storefront with warm cream/olive palette, local Vazirmatn font and generated fashion imagery
- Product grid with category filters, sorting, live search, favorites and quick product dialog
- Product details with color swatches, size selection, size guide, quantity and care notes
- Database-backed cart with free-shipping progress, checkout with cash-on-delivery and private order tracking
- Newsletter signup stored in PostgreSQL
- Responsive mobile layout with drawer navigation and accessible overlays

## Run locally (full-stack mode)

```bash
npm install
cp .env.example .env        # point DATABASE_URL to your PostgreSQL instance
npx drizzle-kit push        # create tables
npm run dev                 # http://localhost:3000
```

## Static demo for GitHub Pages

GitHub Pages only serves static files, so the shop ships with an opt-in static mode. In this mode the catalog, filters, favorites and product dialog are fully functional, while cart, orders, tracking and newsletter signup are simulated and stored in the visitor's browser (localStorage).

```bash
# base path = /<repository>/<folder>
STATIC_EXPORT=1 NEXT_PUBLIC_STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/Wordpress-themes/luna-boutique \
  bash -c 'rm -rf src/app/api && npx next build'   # output in ./out
```

(Remove the API folder only in a throw-away checkout — the CI workflow does this automatically.)

### Automatic publishing

`deploy/pages-workflow.yml` is the GitHub Actions workflow that builds this folder and publishes it together with the landing page in `deploy/pages-site/index.html`:

1. Make sure the workflow exists at `.github/workflows/deploy-pages.yml` in the repository root (copy it from `luna-boutique/deploy/pages-workflow.yml` if it is not there yet — pushing workflow files requires a token with the `workflow` scope).
2. In **Settings → Pages**, set **Source** to **GitHub Actions** (the workflow also tries to enable this automatically). Pages on a *private* repository requires GitHub Pro/Team; on the Free plan make the repository public.
3. In **Settings → Actions → General → Workflow permissions**, keep "Read and write" or leave the default — the workflow declares its own `pages: write` / `id-token: write` permissions.
4. Push to `main` (or run the workflow manually). The site is published at `https://code-ara.github.io/Wordpress-themes/` with the shop at `.../Wordpress-themes/luna-boutique/`.
