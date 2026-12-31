import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug, getPosts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const all = await getPosts();
  return all.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "نوشته یافت نشد" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const posts = await getPosts();
  const others = posts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <article className="bg-paper pb-24">
      <header className="border-b border-ink bg-paper-2 py-14 md:py-20">
        <div className="mx-auto max-w-4xl px-5 text-center md:px-10">
          <p className="text-xs font-bold text-clay">
            <Link href="/blog" className="underline">
              مجله نُحاس
            </Link>{" "}
            / {post.category}
          </p>
          <h1 className="mt-4 font-serif text-4xl font-bold leading-[1.3] md:text-6xl">{post.title}</h1>
          <p className="mt-5 text-xs text-ink-soft">
            {post.publishedAt} • زمان مطالعه: {post.readMinutes} دقیقه
          </p>
        </div>
      </header>

      <div className="mx-auto mt-12 max-w-4xl px-5 md:px-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={post.image}
          alt={post.title}
          className="aspect-[16/9] w-full border border-ink object-cover hard-shadow-clay"
        />

        <div className="mx-auto mt-14 max-w-3xl space-y-7">
          <p className="font-serif text-2xl font-bold leading-10 text-ink">{post.excerpt}</p>
          {post.body.map((block, i) => (
            <div key={i}>
              {block.heading && (
                <h2 className="mb-4 mt-10 font-serif text-3xl font-bold text-clay">{block.heading}</h2>
              )}
              <p className="text-base leading-9 text-ink md:text-lg md:leading-10">{block.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-20 border-t border-ink pt-10">
          <h3 className="font-serif text-2xl font-bold">نوشته‌های دیگر مجله</h3>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {others.map((p) => (
              <Link
                key={p.slug}
                href={`/blog/${p.slug}`}
                className="border border-ink bg-paper-2 p-4 transition-colors hover:bg-sage/15"
              >
                <p className="text-[11px] font-bold text-clay">{p.category}</p>
                <p className="mt-2 font-serif text-lg font-bold leading-8">{p.title}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
