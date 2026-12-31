import Link from "next/link";
import { getBestSellers, getPosts, getRate } from "@/lib/data";
import { formatDate, formatToman, toFaDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const [posts, bestSellers, rate] = await Promise.all([getPosts(), getBestSellers(4), getRate()]);
  const [featured, ...rest] = posts;

  return (
    <div className="container-shop py-10">
      <nav className="mb-6 flex items-center gap-2 text-[12px] text-ink-soft/70">
        <Link href="/" className="hover:text-gold-600">
          خانه
        </Link>
        <span>/</span>
        <span className="font-bold text-ink">مجله‌ی طلا</span>
      </nav>

      <div className="mb-8 card overflow-hidden">
        <div className="bg-gradient-to-l from-gold-800 to-ink p-7 text-cream">
          <h1 className="text-2xl font-black">مجله‌ی تخصصی طلا و جواهر نگین</h1>
          <p className="mt-2 text-sm text-cream/85">
            راهنمای خرید، محاسبه‌ی قیمت، نگهداری و تحلیل بازار طلا — به قلم کارشناسان فروشگاه.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          {featured ? (
            <Link
              href={`/blog/${featured.slug}`}
              className="card group mb-8 grid overflow-hidden md:grid-cols-2"
            >
              <img
                src={featured.cover}
                alt={featured.title}
                className="h-64 w-full object-cover transition duration-500 group-hover:scale-105 md:h-full"
              />
              <div className="p-6">
                <span className="badge badge-gold">{featured.category}</span>
                <h2 className="mt-3 text-xl font-black leading-8 group-hover:text-gold-600">
                  {featured.title}
                </h2>
                <p className="mt-3 text-[13px] leading-7 text-ink-soft/85">{featured.excerpt}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-ink-soft/70">
                  <span>✍ {featured.author}</span>
                  <span>📅 {formatDate(featured.publishedAt)}</span>
                  <span>👁 {toFaDigits(featured.views)}</span>
                  <span>⏱ {toFaDigits(featured.readMinutes)} دقیقه</span>
                </div>
              </div>
            </Link>
          ) : null}

          <div className="grid gap-6 sm:grid-cols-2">
            {rest.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="card group overflow-hidden transition hover:-translate-y-1"
              >
                <img
                  src={post.cover}
                  alt={post.title}
                  loading="lazy"
                  className="h-40 w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="p-5">
                  <span className="badge badge-gold">{post.category}</span>
                  <h2 className="mt-3 line-clamp-2 text-[15px] font-black leading-7 group-hover:text-gold-600">
                    {post.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-6 text-ink-soft/80">{post.excerpt}</p>
                  <div className="mt-4 flex items-center justify-between text-[11px] text-ink-soft/70">
                    <span>{formatDate(post.publishedAt)}</span>
                    <span>{toFaDigits(post.readMinutes)} دقیقه</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <aside className="space-y-6">
          <div className="widget">
            <div className="widget-title">📁 دسته‌بندی مقالات</div>
            <ul className="space-y-2 text-[13px]">
              {Array.from(new Set(posts.map((post) => post.category))).map((category) => (
                <li key={category} className="flex items-center justify-between">
                  <span className="font-bold text-ink">{category}</span>
                  <span className="text-ink-soft/60">
                    {toFaDigits(posts.filter((post) => post.category === category).length)} مقاله
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="widget">
            <div className="widget-title">💰 نرخ روز طلا</div>
            <ul className="divide-y divide-cream-dark text-[13px]">
              {[
                { label: "طلای ۱۸ عیار", value: rate.gram18 },
                { label: "طلای ۲۴ عیار", value: rate.gram24 },
                { label: "سکه تمام", value: rate.coin },
              ].map((row) => (
                <li key={row.label} className="flex items-center justify-between py-2">
                  <span className="text-ink-soft">{row.label}</span>
                  <span className="price">{formatToman(row.value)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="widget">
            <div className="widget-title">🛍️ پیشنهاد فروشگاه</div>
            <ul className="space-y-4">
              {bestSellers.map((product) => (
                <li key={product.id} className="flex gap-3">
                  <img
                    src={product.images[0] ?? ""}
                    alt={product.title}
                    loading="lazy"
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                  <Link href={`/product/${product.slug}`} className="flex-1">
                    <div className="line-clamp-2 text-[13px] font-bold leading-6 hover:text-gold-600">
                      {product.title}
                    </div>
                    <div className="text-[12px] font-bold text-gold-700">
                      {formatToman(product.price)} تومان
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
