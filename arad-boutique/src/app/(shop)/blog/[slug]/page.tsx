import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, PenLine } from "lucide-react";
import { PostCard, readingTime } from "@/components/post-card";
import { Breadcrumbs, SectionHeading } from "@/components/ui";
import { getOtherPosts, getPostBySlug } from "@/lib/blog";
import { seedPosts } from "@/lib/seed-data";

export async function generateStaticParams() {
  return IS_STATIC ? seedPosts.map((p) => ({ slug: p.slug })) : [];
}
import { asset, formatDate, IS_STATIC, toFaDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(decodeURIComponent(slug));
  return post ? { title: post.title, description: post.excerpt } : { title: "نوشته یافت نشد" };
}

function renderContent(content: string) {
  return content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, i) => {
      if (block.startsWith("## ")) {
        const [heading, ...rest] = block.split("\n");
        return (
          <section key={i}>
            <h2 className="mb-3 mt-10 text-xl font-extrabold text-ink">{heading.slice(3)}</h2>
            {rest.length > 0 && <p className="leading-9 text-stone-700">{rest.join(" ")}</p>}
          </section>
        );
      }
      return (
        <p key={i} className="mt-5 leading-9 text-stone-700">
          {block}
        </p>
      );
    });
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(decodeURIComponent(slug));
  if (!post) notFound();
  const others = await getOtherPosts(post.id, 3);

  return (
    <>
      <div className="border-b border-stone-200 bg-cream">
        <div className="container-x py-4">
          <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "مجله آراد", href: "/blog" }, { label: post.title }]} />
        </div>
      </div>

      <article className="container-x max-w-3xl py-12">
        <h1 className="text-2xl font-black leading-[1.7] sm:text-3xl sm:leading-[1.6]">{post.title}</h1>
        <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-stone-500">
          <span className="flex items-center gap-1.5">
            <PenLine size={15} />
            {post.author}
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarDays size={15} />
            {formatDate(post.createdAt)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={15} />
            {toFaDigits(readingTime(post.content))} دقیقه مطالعه
          </span>
        </p>
        {post.cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset(post.cover)} alt={post.title} className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover" />
        )}
        {post.excerpt && (
          <p className="mt-8 rounded-xl border-s-4 border-brand-500 bg-cream p-5 leading-8 text-stone-700">{post.excerpt}</p>
        )}
        <div className="mt-2">{renderContent(post.content)}</div>

        <div className="mt-14 flex flex-col items-center gap-4 rounded-2xl bg-ink p-8 text-center text-white">
          <h2 className="text-xl font-bold">استایل خود را با آراد کامل کنید</h2>
          <p className="text-sm text-stone-400">محصولات منتخب ما را با ارسال سریع و ضمانت بازگشت ۷ روزه تهیه کنید.</p>
          <Link href="/shop" className="btn btn-brand px-8">
            مشاهده فروشگاه
          </Link>
        </div>
      </article>

      {others.length > 0 && (
        <section className="container-x mt-6">
          <SectionHeading title="مطالب دیگر مجله" href="/blog" />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
