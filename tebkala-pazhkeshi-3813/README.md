# طب‌کالا — فروشگاه تجهیزات پزشکی (tebkala-pazhkeshi-3813)

 Persian RTL fullstack medical-equipment storefront built with **Next.js App Router, React, Tailwind CSS, Drizzle ORM, and PostgreSQL**.

## Features
- Responsive RTL storefront with hero slider, 8 medical categories, flash-sale timer, featured/product tabs, brand strip, health blog, testimonials, and newsletter signup.
- Searchable/filterable catalog with 24 medical products (Littmann, Omron, Beurer, Philips, Zenith, etc.) and sort options.
- Product detail pages with gallery, specs table, stock status, buy box, and customer reviews persisted to PostgreSQL.
- Persistent localStorage cart drawer + cart page with coupon codes (TEBKALA10 / SALAMAT15) and free-shipping threshold.
- Checkout flow with order creation persisted to PostgreSQL, order tracking, and admin panel (/admin) for orders, inventory, and adding products.

## Run locally
```bash
npm install
cp .env.example .env
# Set DATABASE_URL to your PostgreSQL database
npx drizzle-kit push
npm run dev
```

Seed the 24 demo products, categories, brands, posts, and coupons via `POST /api/seed` or the **انتقال به دیتابیس** button in `/admin`.
