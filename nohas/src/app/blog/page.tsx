import type { Metadata } from "next";
import Link from "next/link";
import { getPosts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مجله آشپزخانه نُحاس",
  description:
    "یادداشت‌هایی درباره ظروف مسی، هنر سفره گستردن، نگهداری چاقوهای دمشق و مراسم چای ایرانی.",
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <div className="bg-paper pb-24">
      <div className="border-b border-ink bg-paper-2 py-16 md:py-24">
        <div className="mx-auto max-w-[1240px] px-5 md:px-10">
          <p className="text-xs font-bold text-clay">بلاگ • مجله آشپزخانه</p>
          <h1 className="mt-3 font-serif text-5xl font-bold md:text-7xl">مجله آشپزخانه نُحاس</h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-ink-soft md:text-base">
            نوشته‌هایی که برای کند شدن با عطر چای نوشتیم؛ درباره خاک، مس، چوب و تیغه.
          </p>
        </div>
      </div>

      <div className="mx-auto mt-14 max-w-[1240px] px-5 md:px-10">
        <div className="grid gap-10 md:grid-cols-2">
          {posts.map((p) => (
            <article
              key={p.slug}
              className="group flex flex-col border border-ink bg-paper transition-all hover:-translate-y-1 hover:hard-shadow-sm"
            >
              <Link href={`/blog/${p.slug}`} className="block overflow-hidden border-b border-ink">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image}
                  alt={p.title}
                  className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </Link>
              <div className="flex flex-1 flex-col p-7">
                <div className="flex items-center justify-between text-xs text-ink-soft">
                  <span className="font-bold text-clay">{p.category}</span>
                  <span>{p.publishedAt} • {p.readMinutes} دقیقه مطالعه</span>
                </div>
                <h2 className="mt-3 font-serif text-3xl font-bold leading-[1.4] group-hover:text-clay">
                  <Link href={`/blog/${p.slug}`}>{p.title}</Link>
                </h2>
                <p className="mt-3 text-sm leading-7 text-ink-soft">{p.excerpt}</p>
                <Link
                  href={`/blog/${p.slug}`}
                  className="mt-6 w-fit border-b-2 border-clay pb-1 text-xs font-bold"
                >
                  ادامه مطلب ←
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
