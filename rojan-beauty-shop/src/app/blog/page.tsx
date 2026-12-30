import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

import { ArrowLeft, ClockIcon, SparkleIcon } from "@/components/Icons";
import { getPosts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مجله زیبایی رُژان",
  description:
    "مقاله‌های آموزشی آرایشی و مراقبت از پوست و مو؛ راهنمای انتخاب محصول، روتین پوستی و ترفندهای آرایش حرفه‌ای.",
};

export default async function BlogPage() {
  const posts = await getPosts();
  const [featured, ...rest] = posts;

  return (
    <div className="container-x py-10">
      <nav className="flex items-center gap-2 text-[12px] text-plum-500">
        <Link href="/" className="hover:text-brand-600">
          خانه
        </Link>
        <ArrowLeft className="size-3.5 opacity-40" />
        <span className="font-bold text-plum-800">مجله زیبایی</span>
      </nav>

      <header className="mt-6 max-w-2xl">
        <p className="kicker">مجله زیبایی رُژان</p>
        <h1 className="mt-2 text-[clamp(1.6rem,4vw,2.4rem)] font-black leading-snug text-plum-950">
          همه چیزی که برای مراقبت از خودت لازم داری
        </h1>
        <p className="mt-3 text-[13.5px] leading-8 text-plum-600">
          راهنمای انتخاب محصول، روتین‌های پوستی تخصصی، ترفندهای آرایش حرفه‌ای و نکات خرید کالای
          اصل — نوشته‌شده توسط کارشناسان پوست، مو و آرایش رُژان.
        </p>
      </header>

      {featured && (
        <Link
          href={`/blog/${featured.slug}`}
          className="card group mt-9 grid overflow-hidden transition hover:shadow-lift lg:grid-cols-2"
        >
          <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto">
            <Image
              src={featured.image}
              alt={featured.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-9">
            <span className="chip w-fit bg-brand-50 text-brand-700">
              <SparkleIcon className="size-3.5" />
              {featured.topic}
            </span>
            <h2 className="mt-4 text-[clamp(1.2rem,2.5vw,1.7rem)] font-black leading-snug text-plum-950 transition group-hover:text-brand-700">
              {featured.title}
            </h2>
            <p className="mt-3 text-[13px] leading-8 text-plum-600">{featured.excerpt}</p>
            <div className="mt-5 flex items-center gap-4 text-[11.5px] text-plum-400">
              <span className="font-bold text-plum-600">{featured.author}</span>
              <span className="flex items-center gap-1">
                <ClockIcon className="size-3.5" />
                {featured.readMinutes.toLocaleString("fa-IR")} دقیقه مطالعه
              </span>
            </div>
          </div>
        </Link>
      )}

      <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lift"
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <Image
                src={post.image}
                alt={post.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="chip absolute right-3 top-3 bg-white/90 text-brand-700 backdrop-blur">
                {post.topic}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-[15px] font-extrabold leading-7 text-plum-950 transition group-hover:text-brand-700">
                {post.title}
              </h3>
              <p className="mt-2 line-clamp-3 flex-1 text-[12.5px] leading-7 text-plum-500">
                {post.excerpt}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-plum-100 pt-3 text-[11.5px] text-plum-400">
                <span className="font-bold text-plum-600">{post.author}</span>
                <span className="flex items-center gap-1">
                  <ClockIcon className="size-3.5" />
                  {post.readMinutes.toLocaleString("fa-IR")} دقیقه
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
