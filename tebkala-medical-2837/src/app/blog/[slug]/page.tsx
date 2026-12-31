import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { eq } from "drizzle-orm";
import { formatDateFa, toPersianDigits } from "@/lib/format";
import { Calendar, Clock, User, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureSeeded();
  const { slug } = await params;

  const [post] = await db
    .select()
    .from(posts)
    .where(eq(posts.slug, slug))
    .limit(1);

  if (!post) {
    notFound();
  }

  const paragraphs = post.content.split("\n\n");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-800 mb-6"
      >
        <ArrowRight className="w-4 h-4" />
        <span>بازگشت به مجله سلامت</span>
      </Link>

      <article className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
        <div className="bg-slate-50 border-b border-slate-100 h-64 sm:h-80 p-6 flex items-center justify-center">
          <img
            src={post.imageUrl}
            alt={post.title}
            className="w-full h-full object-contain"
          />
        </div>

        <div className="p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 font-bold">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-teal-600" />
              {post.authorName}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-teal-600" />
              {formatDateFa(post.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-teal-600" />
              {toPersianDigits(post.readTimeMinutes)} دقیقه مطالعه
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
            {post.title}
          </h1>

          <p className="text-base text-slate-600 leading-8 bg-teal-50/50 border-r-4 border-teal-600 p-4 rounded-xl">
            {post.excerpt}
          </p>

          <div className="space-y-4 text-slate-700 text-sm sm:text-base leading-8 pt-2">
            {paragraphs.map((block, i) => {
              if (block.startsWith("### ")) {
                return (
                  <h2
                    key={i}
                    className="text-lg font-extrabold text-slate-900 pt-3"
                  >
                    {block.replace("### ", "")}
                  </h2>
                );
              }
              if (block.includes("\n- ")) {
                const lines = block.split("\n");
                return (
                  <ul key={i} className="list-disc pr-5 space-y-2">
                    {lines.map((line, j) => (
                      <li key={j}>{line.replace(/^- /, "")}</li>
                    ))}
                  </ul>
                );
              }
              return (
                <p key={i} className="whitespace-pre-line">
                  {block}
                </p>
              );
            })}
          </div>

          <div className="pt-8 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-500">
              نیاز به مشاوره تخصصی برای خرید این تجهیزات دارید؟
            </div>
            <Link
              href="/shop"
              className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold"
            >
              مشاهده محصولات مرتبط در فروشگاه ←
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
