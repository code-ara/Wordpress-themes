# راد | بوتیک مردانه (فروشگاه Next.js)

فروشگاه اینترنتی بوتیک پوشاک مردانه «راد»: کت‌وشلوار، پیراهن، پالتو، بافت، شلوار،
کفش چرم و اکسسوری با اصلاح سایز رایگان و ارسال به سراسر ایران.

## نسخهٔ اصلی (Next.js + PostgreSQL)

این پوشه شامل کد کامل فروشگاه Next.js است:

- `src/app/(store)/` — صفحهٔ نخست، فروشگاه، محصول، سبد خرید، تسویه‌حساب، پیگیری سفارش و درباره
- `src/app/admin/` — پنل مدیریت محصولات، سفارش‌ها، دیدگاه‌ها و مشتریان
- `src/lib/` — اتصال PostgreSQL با Drizzle، داده‌های نمونه، سبد خرید و تنظیمات فروشگاه
- `public/images/` — تصاویر هیرو و آتلیه

برای اجرا:

```bash
npm install
npx drizzle-kit push --force
npm run dev
```

متغیرهای محیطی در `.env.example` آمده‌اند. پنل مدیریت با `ADMIN_USERNAME` و
`ADMIN_PASSWORD` محافظت می‌شود.

## دموی استاتیک روی GitHub Pages

GitHub Pages نمی‌تواند Next.js یا PostgreSQL اجرا کند، بنابراین
`deploy/pages/index.html` کنار کد فروشگاه قرار دارد و فقط یک **نمای بصری** از
فروشگاه است. ورکفلوی `.github/workflows/deploy-pages.yml` با اجرای
`node rad-boutique-6372/deploy/build-static.mjs` خروجی را در `deploy/out` جمع
می‌کند و زیر `https://code-ara.github.io/Wordpress-themes/rad-boutique-6372/`
منتشر می‌کند.

دمو فقط نمایشی است: سبد خرید، پرداخت، دیدگاه‌ها و خبرنامه در نسخهٔ استاتیک کار
نمی‌کنند؛ برای فروش واقعی، نسخهٔ Next.js را روی Vercel یا یک VPS با PostgreSQL
استقرار دهید.
