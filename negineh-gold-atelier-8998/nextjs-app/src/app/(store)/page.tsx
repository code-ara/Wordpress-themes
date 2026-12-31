import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { NewsletterForm } from "@/components/newsletter-form";
import { getBestSellers, getCategories, getFeatured, getNewest, getPosts, getRate } from "@/lib/data";
import { formatDate, formatToman, toFaDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

const HERO_IMAGE =
  "https://images.pexels.com/photos/13582658/pexels-photo-13582658.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop";

const TRUST = [
  { icon: "🧾", title: "فاکتور رسمی و شناسنامه نگین", text: "هر قطعه با فاکتور رسمی و کد رهگیری ارسال می‌شود." },
  { icon: "⚖️", title: "وزن تضمینی روی ترازو", text: "اختلاف وزن بیش از ۰.۰۵ گرم، فوری بازگردانده می‌شود." },
  { icon: "🚚", title: "ارسال بیمه‌شده سراسر ایران", text: "بسته‌بندی ضد ضربه و بیمه‌ی کامل مرسوله." },
  { icon: "🔁", title: "۷ روز مهلت بازگشت", text: "در صورت عدم استفاده و سلامت پلمب، بدون قید و شرط." },
];

export default async function HomePage() {
  const [categories, featured, bestSellers, newest, posts, rate] = await Promise.all([
    getCategories(),
    getFeatured(8),
    getBestSellers(4),
    getNewest(4),
    getPosts(3),
    getRate(),
  ]);

  const rateRows = [
    { label: "طلای ۱۸ عیار (هر گرم)", value: rate.gram18 },
    { label: "طلای ۲۱ عیار (هر گرم)", value: rate.gram21 },
    { label: "طلای ۲۴ عیار (هر گرم)", value: rate.gram24 },
    { label: "مثقال طلا", value: rate.mesghal },
    { label: "سکه تمام بهار آزادی", value: rate.coin },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink">
        <img
          src={HERO_IMAGE}
          alt="مجموعه طلا و جواهر نگین"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-ink/95 via-ink/80 to-ink/40" />
        <div className="container-shop relative grid items-center gap-10 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:py-24">
          <div className="text-cream">
            <span className="badge border border-gold-500/40 bg-black/30 text-gold-200">
              ✦ مجموعه‌ی جدید فصل
            </span>
            <h1 className="mt-5 text-3xl font-black leading-[1.6] sm:text-4xl lg:text-5xl">
              درخشش <span className="gold-shine">طلای ۱۸ عیار</span>
              <br />
              با قیمت لحظه‌ای بازار
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-8 text-cream/85 sm:text-base">
              بیش از ۲۵ سال تجربه در بازار طلای تهران؛ ساخت و فروش انگشتر، گردنبند، دستبند، سرویس و
              سکه با اجرت منطقی، فاکتور رسمی و ضمانت اصالت. قیمت هر محصول به‌صورت زنده از نرخ روز طلا
              محاسبه می‌شود.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-gold">
                ورود به فروشگاه
              </Link>
              <Link href="/shop?category=seke" className="btn border-white/25 bg-white/10 text-cream">
                سکه و شمش طلا
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-cream/75">
              <span>
                <b className="text-gold-200">{toFaDigits(1240)}</b> سفارش موفق
              </span>
              <span>
                <b className="text-gold-200">{toFaDigits(25)}</b> سال سابقه
              </span>
              <span>
                <b className="text-gold-200">۴.۸/۵</b> امتیاز مشتریان
              </span>
            </div>
          </div>

          <div className="card border-gold-300/30 bg-white/95 p-6">
            <div className="mb-4 flex items-center justify-between border-b border-dashed border-gold-200 pb-3">
              <h2 className="font-black text-gold-800">نرخ روز طلا</h2>
              <span className="badge badge-gold">{formatDate(rate.updatedAt)}</span>
            </div>
            <ul className="divide-y divide-cream-dark text-sm">
              {rateRows.map((row) => (
                <li key={row.label} className="flex items-center justify-between py-2.5">
                  <span className="text-ink-soft">{row.label}</span>
                  <span className="price">{formatToman(row.value)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-xl bg-cream p-3 text-[12px] leading-6 text-ink-soft">
              قیمت محصولات = وزن × نرخ گرم عیار + اجرت ساخت + قیمت نگین + مالیات. برای مشاهده‌ی جزئیات،
              صفحه‌ی هر محصول را ببینید.
            </p>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-cream-dark bg-cream-dark/60">
        <div className="container-shop grid gap-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map((item) => (
            <div key={item.title} className="flex items-start gap-3 rounded-xl bg-white p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-50 text-xl">
                {item.icon}
              </span>
              <div>
                <div className="text-sm font-black text-ink">{item.title}</div>
                <div className="mt-1 text-xs leading-6 text-ink-soft/80">{item.text}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-shop py-14">
        <div className="section-title">دسته‌بندی محصولات</div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/shop?category=${category.slug}`}
              className="card group flex flex-col items-center gap-2 p-5 text-center transition hover:-translate-y-1 hover:border-gold-300"
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-gold-100 to-gold-200 text-2xl">
                {category.icon}
              </span>
              <span className="text-sm font-black text-ink group-hover:text-gold-700">
                {category.name}
              </span>
              <span className="text-[11px] leading-5 text-ink-soft/70">
                {category.description}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="bg-white py-14">
        <div className="container-shop">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="section-title !mb-2">محصولات ویژه</div>
              <p className="text-sm text-ink-soft/80">
                انتخاب سرپرست فروشگاه برای این هفته — با اجرت و نگین مشخص و شفاف
              </p>
            </div>
            <Link href="/shop?sort=popular" className="btn btn-outline">
              مشاهده همه
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard
                key={product.id}
                product={{
                  id: product.id,
                  slug: product.slug,
                  title: product.title,
                  price: product.price,
                  karat: product.karat,
                  weight: product.weight,
                  image: product.images[0] ?? "",
                  stock: product.stock,
                  isNew: product.isNew,
                  rating: product.rating,
                  ratingCount: product.ratingCount,
                  sales: product.sales,
                  shortDesc: product.shortDesc,
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Bestsellers + newest with sidebar look */}
      <section className="container-shop py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="section-title">جدیدترین‌های ویترین</div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {newest.map((product) => (
                <ProductCard
                  key={product.id}
                  product={{
                    id: product.id,
                    slug: product.slug,
                    title: product.title,
                    price: product.price,
                    karat: product.karat,
                    weight: product.weight,
                    image: product.images[0] ?? "",
                    stock: product.stock,
                    isNew: product.isNew,
                    rating: product.rating,
                    ratingCount: product.ratingCount,
                    sales: product.sales,
                    shortDesc: product.shortDesc,
                  }}
                />
              ))}
            </div>
          </div>

          <aside className="space-y-6">
            <div className="widget">
              <div className="widget-title">🔥 پرفروش‌ترین محصولات</div>
              <ol className="space-y-4">
                {bestSellers.map((product, index) => (
                  <li key={product.id} className="flex items-center gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold-100 text-xs font-black text-gold-800">
                      {toFaDigits(index + 1)}
                    </span>
                    <img
                      src={product.images[0] ?? ""}
                      alt={product.title}
                      loading="lazy"
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                    <Link href={`/product/${product.slug}`} className="flex-1">
                      <div className="line-clamp-1 text-[13px] font-bold text-ink hover:text-gold-600">
                        {product.title}
                      </div>
                      <div className="mt-0.5 text-[12px] font-bold text-gold-700">
                        {formatToman(product.price)} تومان
                      </div>
                      <div className="text-[11px] text-ink-soft/70">
                        {toFaDigits(product.sales)} فروش موفق
                      </div>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>

            <div className="widget">
              <div className="widget-title">📚 آخرین مقالات مجله</div>
              <ul className="space-y-4">
                {posts.map((post) => (
                  <li key={post.id} className="flex gap-3">
                    <img
                      src={post.cover}
                      alt={post.title}
                      loading="lazy"
                      className="h-14 w-20 shrink-0 rounded-lg object-cover"
                    />
                    <Link href={`/blog/${post.slug}`} className="flex-1">
                      <div className="line-clamp-2 text-[13px] font-bold leading-6 hover:text-gold-600">
                        {post.title}
                      </div>
                      <div className="mt-1 text-[11px] text-ink-soft/70">
                        {formatDate(post.publishedAt)} · {toFaDigits(post.readMinutes)} دقیقه مطالعه
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="widget bg-gradient-to-br from-gold-800 to-ink text-cream">
              <div className="mb-3 text-lg font-black gold-shine">کد تخفیف WELCOME10</div>
              <p className="text-[13px] leading-6 text-cream/85">
                با ثبت‌نام در خبرنامه و استفاده از کد <b>WELCOME10</b> در صفحه‌ی پرداخت، ۱۰٪ تخفیف
                اولین خرید را دریافت کنید.
              </p>
              <div className="mt-4">
                <NewsletterForm />
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Blog */}
      <section className="bg-white py-14">
        <div className="container-shop">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="section-title !mb-2">مجله‌ی طلا نگین</div>
            <Link href="/blog" className="btn btn-outline">
              همه مقالات
            </Link>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="card group overflow-hidden transition hover:-translate-y-1"
              >
                <img
                  src={post.cover}
                  alt={post.title}
                  loading="lazy"
                  className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="p-5">
                  <span className="badge badge-gold">{post.category}</span>
                  <h3 className="mt-3 line-clamp-2 text-[15px] font-black leading-7 group-hover:text-gold-600">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-6 text-ink-soft/80">
                    {post.excerpt}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-[11px] text-ink-soft/70">
                    <span>{formatDate(post.publishedAt)}</span>
                    <span>{toFaDigits(post.views)} بازدید</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
