import type { Metadata } from "next";
import Link from "next/link";
import { ClockIcon, UserIcon } from "@/components/icons";
import { formatDate, formatNumber } from "@/lib/format";
import { listPosts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مجله برقام — راهنمای خرید لوازم خانگی",
  description:
    "راهنمای خرید، مقایسه محصولات و نکات نگهداری لوازم خانگی برقی؛ از انتخاب ظرفیت لباسشویی تا محاسبه ظرفیت کولر گازی.",
};

export default async function BlogPage() {
  const posts = await listPosts();
  const topics = Array.from(new Set(posts.map((p) => p.topic)));

  return (
    <div className="container-x py-8">
      <header className="mb-8 overflow-hidden rounded-3xl bg-brand-950 p-6 text-sand-100 md:p-9">
        <span className="chip bg-accent-400 text-brand-950">مجله تخصصی برقام</span>
        <h1 className="mt-4 text-2xl font-black text-sand-50 md:text-3xl">
          راهنمای خرید و نگهداری لوازم خانگی
        </h1>
        <p className="mt-3 max-w-2xl text-[13px] leading-8 text-sand-300">
          پیش از خرید یخچال، لباسشویی یا کولر گازی، این مقالات را بخوانید. کارشناسان فنی
          برقام تجربه ۱۲ ساله فروش و نصب را به زبان ساده نوشته‌اند تا انتخاب درستی داشته
          باشید و هزینه اضافی نپردازید.
        </p>
      </header>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href="/blog"
          className="chip bg-brand-800 px-4 py-2 text-[12px] text-sand-50"
        >
          همه موضوعات
        </Link>
        {topics.map((t) => (
          <Link
            key={t}
            href={`/blog?topic=${encodeURIComponent(t)}`}
            className="chip bg-white px-4 py-2 text-[12px] text-ink-soft ring-1 ring-sand-200 transition hover:bg-brand-50 hover:text-brand-800"
          >
            {t}
          </Link>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {posts.map((p, i) => (
          <article
            key={p.id}
            className="card-soft group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-[0_26px_50px_-32px_rgba(15,47,44,0.6)]"
          >
            <Link href={`/blog/${p.slug}`} className="relative block h-48 overflow-hidden bg-sand-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.image}
                alt={p.title}
                loading={i === 0 ? "eager" : "lazy"}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="chip absolute right-3 top-3 bg-white/92 text-brand-800">
                {p.topic}
              </span>
            </Link>
            <div className="flex flex-1 flex-col p-5">
              <p className="flex items-center gap-3 text-[11px] text-ink-soft">
                <span className="flex items-center gap-1">
                  <UserIcon className="h-3.5 w-3.5" />
                  {p.author}
                </span>
                <span>{formatDate(p.publishedAt)}</span>
              </p>
              <h2 className="mt-2 line-clamp-2 text-[15px] font-extrabold leading-7 text-ink group-hover:text-brand-700">
                <Link href={`/blog/${p.slug}`}>{p.title}</Link>
              </h2>
              <p className="mt-2 line-clamp-3 flex-1 text-[12.5px] leading-7 text-ink-soft">
                {p.excerpt}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-dashed border-sand-200 pt-3">
                <span className="flex items-center gap-1.5 text-[11px] text-ink-soft">
                  <ClockIcon className="h-3.5 w-3.5" />
                  {formatNumber(p.readingMinutes)} دقیقه مطالعه
                </span>
                <Link
                  href={`/blog/${p.slug}`}
                  className="text-[12px] font-bold text-brand-700 hover:underline"
                >
                  ادامه مطلب ←
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
