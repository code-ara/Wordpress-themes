import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { PostData } from "@/data/catalog-data";
import { instagramTiles } from "@/data/catalog-data";
import { Reveal } from "@/components/reveal";

export function JournalInstagram({ posts }: { posts: PostData[] }) {
  return (
    <>
      {/* بلاگ / مجله */}
      <section className="bg-paper py-20 md:py-28">
        <div className="mx-auto max-w-[1360px] px-5 md:px-10">
          <Reveal>
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-xs font-bold tracking-widest text-clay">مجله‌ی آشپزخانه</p>
                <h2 className="mt-3 font-serif text-4xl font-bold md:text-6xl">خوشی از ظروف، از خاطرهای است</h2>
              </div>
              <Link
                href="/blog"
                className="group inline-flex items-center gap-2 border border-ink bg-paper-2 px-5 py-3 text-xs font-bold transition-colors hover:bg-ink hover:text-paper"
              >
                همه‌ی نوشته‌های مجله
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid gap-8 md:grid-cols-3">
            {posts.slice(0, 3).map((post, i) => (
              <Reveal key={post.slug} delay={i * 120}>
                <article className="group flex h-full flex-col border border-ink bg-paper transition-all duration-300 hover:-translate-y-1 hover:hard-shadow-sm">
                  <Link href={`/blog/${post.slug}`} className="block overflow-hidden border-b border-ink">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.image}
                      alt={post.title}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between text-[11px] text-ink-soft">
                      <span className="font-bold text-clay">{post.category}</span>
                      <span>زمان مطالعه: {post.readMinutes}</span>
                    </div>
                    <h3 className="mt-3 font-serif text-2xl font-bold leading-9 group-hover:text-clay">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="mt-3 text-xs leading-6 text-ink-soft">{post.excerpt}</p>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="mt-auto pt-5 text-xs font-bold text-ink underline decoration-clay decoration-2 underline-offset-4"
                    >
                      خواندن یادداشت ←
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* هشتگ‌هایی که ما را می‌شناسند */}
      <section className="border-t border-ink bg-paper-2 py-16 md:py-20">
        <div className="mx-auto max-w-[1360px] px-5 md:px-10">
          <div className="mb-10 flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-right">
            <div>
              <p className="text-xs font-bold tracking-widest text-sage-deep">هشتگ‌هایی که ما را می‌شناسند</p>
              <h2 className="mt-2 font-serif text-3xl font-bold md:text-5xl" dir="ltr">
                #NohasKitchen <span className="text-clay">•</span> #سفره_نحاس
              </h2>
            </div>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="border border-ink bg-paper px-5 py-3 text-xs font-bold transition-colors hover:bg-clay hover:text-paper"
            >
              اینستاگرام ما: @nohas.kitchen ↗
            </a>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
            {instagramTiles.map((tile, i) => (
              <a
                key={i}
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="group relative overflow-hidden border border-ink bg-night"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tile.image}
                  alt={tile.caption}
                  loading="lazy"
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-110 group-hover:opacity-75"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-night/80 px-2 text-center text-paper opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <p className="font-serif text-sm font-bold leading-6">{tile.caption}</p>
                  <p className="mt-1.5 text-[11px] text-gold">♥ {tile.likes} پسند</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
