import Link from "next/link";
import { notFound } from "next/navigation";
import { getBestSellers, getPostBySlug, getPosts } from "@/lib/data";
import { formatDate, formatToman, toFaDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const [posts, bestSellers] = await Promise.all([getPosts(), getBestSellers(4)]);
  const related = posts.filter((row) => row.slug !== post.slug).slice(0, 3);

  return (
    <div className="container-shop py-10">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-[12px] text-ink-soft/70">
        <Link href="/" className="hover:text-gold-600">
          خانه
        </Link>
        <span>/</span>
        <Link href="/blog" className="hover:text-gold-600">
          مجله طلا
        </Link>
        <span>/</span>
        <span className="font-bold text-ink">{post.category}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <article className="card overflow-hidden">
          <img src={post.cover} alt={post.title} className="h-72 w-full object-cover" />
          <div className="p-7">
            <span className="badge badge-gold">{post.category}</span>
            <h1 className="mt-4 text-2xl font-black leading-10 text-ink">{post.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-dashed border-cream-dark pb-5 text-[12px] text-ink-soft/75">
              <span>✍ {post.author}</span>
              <span>📅 {formatDate(post.publishedAt)}</span>
              <span>👁 {toFaDigits(post.views)} بازدید</span>
              <span>⏱ {toFaDigits(post.readMinutes)} دقیقه مطالعه</span>
            </div>

            <p className="mt-6 rounded-xl bg-gold-50 p-4 text-[13px] font-bold leading-8 text-gold-800">
              {post.excerpt}
            </p>

            <div className="prose-fa mt-6 text-[15px] leading-9 text-ink-soft">
              {post.content
                .split("\n")
                .filter(Boolean)
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-cream p-5">
              <div className="text-[13px] font-bold text-ink-soft">
                این مطلب مفید بود؟ آن را با دوستان خود به اشتراک بگذارید.
              </div>
              <div className="flex gap-2">
                <Link href="/shop" className="btn btn-gold !py-2 !text-[13px]">
                  خرید از فروشگاه
                </Link>
                <Link href="/contact" className="btn btn-outline !py-2 !text-[13px]">
                  مشاوره خرید
                </Link>
              </div>
            </div>
          </div>
        </article>

        <aside className="space-y-6">
          <div className="widget">
            <div className="widget-title">📚 مقالات مرتبط</div>
            <ul className="space-y-4">
              {related.map((row) => (
                <li key={row.id} className="flex gap-3">
                  <img
                    src={row.cover}
                    alt={row.title}
                    loading="lazy"
                    className="h-14 w-20 rounded-lg object-cover"
                  />
                  <Link href={`/blog/${row.slug}`} className="flex-1">
                    <div className="line-clamp-2 text-[13px] font-bold leading-6 hover:text-gold-600">
                      {row.title}
                    </div>
                    <div className="mt-1 text-[11px] text-ink-soft/70">
                      {formatDate(row.publishedAt)}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="widget">
            <div className="widget-title">🛍️ از ویترین فروشگاه</div>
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

          <div className="widget bg-gradient-to-br from-gold-800 to-ink text-cream">
            <div className="mb-2 text-base font-black gold-shine">مشاوره‌ی رایگان خرید طلا</div>
            <p className="text-[13px] leading-7 text-cream/85">
              کارشناسان ما هر روز از ۹ صبح تا ۹ شب آماده‌ی پاسخ‌گویی به سؤالات شما درباره‌ی عیار،
              اجرت و انتخاب طرح هستند.
            </p>
            <a href="tel:02155667788" className="btn btn-gold mt-4 w-full">
              ☎ ۰۲۱-۵۵۶۶۷۷۸۸
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
