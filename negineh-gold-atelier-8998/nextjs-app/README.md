# Negineh Gold Atelier — Fullstack Storefront

This is the Next.js App Router + PostgreSQL/Drizzle version bundled with the WordPress theme in the parent folder.

## Quick start
```bash
npm install
cp .env.example .env.local
npx drizzle-kit push
npm run dev
```

- Storefront: `/`
- Shop: `/shop`
- Admin: `/admin` (default password `negin1404`, configurable via `ADMIN_PASSWORD`)
- Health: `/api/health`
