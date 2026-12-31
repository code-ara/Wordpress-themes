import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ArrowLeft, ClockIcon, SparkleIcon } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import { getPost, getPosts, searchProducts } from "@/lib/queries";
import { toProductData } from "@/lib/types";
import { gregorianToJalali } from "@/lib/utils";

export const dynamic = "force-dynamic";

// لازم برای خروجی استاتیک (GitHub Pages): همه‌ی نوشته‌ها از پیش ساخته می‌شوند.
export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "مقاله یافت نشد" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const [allPosts, related] = await Promise.all([
    getPosts(),
    searchProducts({ sort: "bestselling", perPage: 4 }),
  ]);

  const others = allPosts.filter((row) => row.slug !== post.slug).slice(0, 3);

  return (
    <article className="container-x py-10">
      <nav className="flex items-center gap-2 text-[12px] text-plum-500">
        <Link href="/" className="hover:text-brand-600">
          خانه
        </Link>
        <ArrowLeft className="size-3.5 opacity-40" />
        <Link href="/blog" className="hover:text-brand-600">
          مجله زیبایی
        </Link>
        <ArrowLeft className="size-3.5 opacity-40" />
        <span className="line-clamp-1 font-bold text-plum-800">{post.title}</span>
      </nav>

      <div className="mt-6 grid gap-9 lg:grid-cols-[1fr_18rem]">
        <div>
          <header>
            <span className="chip bg-brand-50 text-brand-700">
              <SparkleIcon className="size-3.5" />
              {post.topic}
            </span>
            <h1 className="mt-4 text-[clamp(1.5rem,3.6vw,2.3rem)] font-black leading-snug text-plum-950">
              {post.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-plum-100 pb-5 text-[12px] text-plum-500">
              <span className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-full bg-plum-100 text-[12px] font-black text-plum-700">
                  {post.author.slice(0, 1)}
                </span>
                <span className="font-bold text-plum-700">{post.author}</span>
              </span>
              <span>{gregorianToJalali(post.createdAt)}</span>
              <span className="flex items-center gap-1">
                <ClockIcon className="size-3.5" />
                {post.readMinutes.toLocaleString("fa-IR")} دقیقه مطالعه
              </span>
            </div>
          </header>

          <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-[2rem]">
            <Image
              src={post.image}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 700px"
              className="object-cover"
            />
          </div>

          <div className="mt-7 space-y-5 text-[14px] leading-9 text-plum-700">
            <p className="rounded-2xl border-r-4 border-brand-400 bg-brand-50/60 p-4 text-[13.5px] font-semibold leading-8 text-plum-800">
              {post.excerpt}
            </p>
            {post.content.split(/\n{2,}/).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="card mt-8 flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="text-[14px] font-extrabold text-plum-950">
                محصولات مرتبط با این مقاله را ببینید
              </p>
              <p className="mt-1 text-[12px] text-plum-500">
                پرفروش‌ترین محصولات رُژان با ضمانت اصالت و ارسال سریع.
              </p>
            </div>
            <Link href="/shop" className="btn btn-primary h-11 px-6 text-[13px]">
              رفتن به فروشگاه
              <ArrowLeft className="size-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.items.map((item) => (
              <ProductCard key={item.slug} product={toProductData(item)} />
            ))}
          </div>
        </div>

        <aside className="lg:sticky lg:top-36 lg:self-start">
          <div className="card p-5">
            <h2 className="text-[14px] font-extrabold text-plum-950">مقاله‌های دیگر</h2>
            <div className="mt-4 space-y-3">
              {others.map((row) => (
                <Link key={row.slug} href={`/blog/${row.slug}`} className="group flex gap-3">
                  <Image
                    src={row.image}
                    alt={row.title}
                    width={160}
                    height={160}
                    className="size-16 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-[12.5px] font-bold leading-6 text-plum-800 transition group-hover:text-brand-700">
                      {row.title}
                    </p>
                    <p className="mt-1 text-[11px] text-plum-400">
                      {row.readMinutes.toLocaleString("fa-IR")} دقیقه مطالعه
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="card mt-4 bg-gradient-to-br from-brand-600 to-plum-800 p-5 text-white">
            <SparkleIcon className="size-7 text-gold-300" />
            <p className="mt-3 text-[14px] font-extrabold">مشاوره رایگان پوست و مو</p>
            <p className="mt-2 text-[12px] leading-6 text-cream-100/75">
              کارشناسان رُژان بر اساس نوع پوست و بودجه شما، روتین مناسب را پیشنهاد می‌دهند.
            </p>
            <Link
              href="/contact"
              className="btn mt-4 h-11 w-full bg-white/15 text-[13px] text-white ring-1 ring-white/25 transition hover:bg-white/25"
            >
              درخواست مشاوره
            </Link>
          </div>
        </aside>
      </div>
    </article>
  );
}
