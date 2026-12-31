# طلای آریا — Aria Gold Gallery (`aria-gold-gallery-9154`)

فروشگاه اینترنتی طلا و جواهر به سبک ووکامرس — کاملاً فارسی و راست‌چین (RTL).

**امکانات:** نوار قیمت لحظه‌ای طلا/سکه/دلار، محاسبه‌گر قیمت طلا (اجرت + سود ۷٪ + مالیات ۹٪)،
۱۶ محصول (گردنبند، انگشتر، دستبند، گوشواره، النگو، سرویس) با فیلتر دسته‌بندی/عیار/قیمت و مرتب‌سازی،
صفحه جزئیات محصول با جدول شفاف قیمت، سبد خرید کشویی، صفحه سبد، تسویه حساب و ثبت سفارش در PostgreSQL.

## Stack
Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Drizzle ORM · PostgreSQL · lucide-react · Vazirmatn font

## Run locally
```bash
cp .env.example .env        # set DATABASE_URL
npm install
npx drizzle-kit push        # create tables
npm run dev                 # http://localhost:3000
```
Products are seeded automatically on the first request to `/api/products`.

## Routes
- `/` — home, categories, gold calculator, shop with filters
- `/product/[id]` — product details & price breakdown
- `/cart`, `/checkout` — cart and checkout (orders saved to DB)
- `/api/products`, `/api/orders`, `/api/gold-price`, `/api/health`
