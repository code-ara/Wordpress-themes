import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ClockIcon, UserIcon } from "@/components/icons";
import { formatDate, formatNumber } from "@/lib/format";
import { getPost, listPosts } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "مقاله پیدا نشد" };
  return { title: post.title, description: post.excerpt };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const all = await listPosts();
  const related = all.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <article className="container-x py-8">
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-ink-soft">
        <Link href="/" className="hover:text-brand-700">
          خانه
        </Link>
        <span>/</span>
        <Link href="/blog" className="hover:text-brand-700">
          مجله برقام
        </Link>
        <span>/</span>
        <span className="font-bold text-ink">{post.topic}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
        <div>
          <header className="mb-6">
            <span className="chip bg-brand-50 text-brand-700">{post.topic}</span>
            <h1 className="mt-3 text-2xl font-black leading-snug text-ink md:text-[1.9rem]">
              {post.title}
            </h1>
            <p className="mt-3 flex flex-wrap items-center gap-4 text-[11.5px] text-ink-soft">
              <span className="flex items-center gap-1.5">
                <UserIcon className="h-3.5 w-3.5" />
                {post.author}
              </span>
              <span>{formatDate(post.publishedAt)}</span>
              <span className="flex items-center gap-1.5">
                <ClockIcon className="h-3.5 w-3.5" />
                {formatNumber(post.readingMinutes)} دقیقه مطالعه
              </span>
            </p>
          </header>

          <div className="mb-7 overflow-hidden rounded-3xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.image}
              alt={post.title}
              className="h-64 w-full object-cover md:h-80"
            />
          </div>

          <p className="rounded-2xl border-r-4 border-accent-400 bg-sand-100 p-4 text-[13.5px] font-semibold leading-8 text-ink">
            {post.excerpt}
          </p>

          <div className="mt-7 space-y-7">
            {post.body.map((block, i) => (
              <section key={i}>
                {block.heading && (
                  <h2 className="mb-3 flex items-center gap-2.5 text-[17px] font-extrabold text-ink">
                    <span className="h-5 w-1 rounded-full bg-brand-600" />
                    {block.heading}
                  </h2>
                )}
                {block.text && (
                  <p className="text-[13.5px] leading-9 text-ink-soft">{block.text}</p>
                )}
              </section>
            ))}
          </div>

          <div className="mt-9 rounded-3xl bg-brand-950 p-6 text-sand-200">
            <h2 className="text-[15px] font-extrabold text-sand-50">
              نیاز به مشاوره تخصصی دارید؟
            </h2>
            <p className="mt-2 text-[12.5px] leading-7 text-sand-300">
              کارشناسان برقام بر اساس متراژ منزل، تعداد نفرات و بودجه شما، مدل مناسب را
              پیشنهاد می‌دهند و قیمت نهایی با نصب را اعلام می‌کنند.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href="tel:02191009200" dir="ltr" className="btn btn-accent h-10 px-5 text-[12.5px]">
                ۰۲۱-۹۱۰۰۹۲۰۰
              </a>
              <Link href="/contact" className="btn h-10 border border-white/15 bg-white/8 px-5 text-[12.5px] text-sand-50">
                ارسال پیام
              </Link>
            </div>
          </div>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-32">
          <div className="card-soft p-4">
            <h3 className="mb-3 text-[13.5px] font-extrabold text-ink">مطالب مرتبط</h3>
            <ul className="space-y-3">
              {related.map((r) => (
                <li key={r.id}>
                  <Link href={`/blog/${r.slug}`} className="group flex gap-3">
                    <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={r.image}
                        alt=""
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-[12px] font-bold leading-5 text-ink group-hover:text-brand-700">
                        {r.title}
                      </span>
                      <span className="mt-1 block text-[10.5px] text-ink-soft">
                        {formatNumber(r.readingMinutes)} دقیقه مطالعه
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/blog"
            className="btn btn-ghost h-11 w-full gap-2 text-[12.5px]"
          >
            <ArrowLeft className="h-4 w-4" />
            بازگشت به مجله
          </Link>
        </aside>
      </div>
    </article>
  );
}
