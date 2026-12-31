# بوتیک مردانه آراد (ARAD Men's Boutique) — قالب وردپرس/ووکامرس + دموی تعاملی React

این پوشه شامل دو بخش کامل و هماهنگ است:

1. **فایل‌های واقعی قالب وردپرس و ووکامرس (PHP):**
   - `style.css` (سربرگ استاندارد قالب وردپرس و استایل کامل راست‌چین)
   - `functions.php`، `header.php`، `footer.php`، `front-page.php`، `woocommerce.php`، `index.php`، `single.php`، `page.php`، `404.php`، `searchform.php`
   - `inc/woocommerce-setup.php`، `inc/demo-data.php`، `inc/catalog.json`، `template-parts/product-card.php`، `screenshot.png`
   - برای نصب در وردپرس، این پوشه را در `wp-content/themes/arad-boutique` قرار دهید و از بخش **نمایش ← پوسته‌ها** فعال کنید.

2. **دموی زنده و کامل فروشگاهی (Next.js + Tailwind v4) مناسب GitHub Pages:**
   - لینک زنده: `https://code-ara.github.io/Wordpress-themes/arad-boutique/`
   - شامل ۳۳ محصول در ۷ دسته، فیلتر زنده، انتخاب رنگ و سایز، راهنمای سایز، سبد خرید کشویی، کدهای تخفیف (`ARAD10`، `WELCOME`، `VIP20`)، تسویه حساب، درگاه پرداخت آزمایشی، پیگیری سفارش، علاقه‌مندی‌ها، مجله استایل و پیشخوان نمایشی وردپرس.
   - ساخت مجدد خروجی استاتیک: `node deploy/build-static.mjs`
