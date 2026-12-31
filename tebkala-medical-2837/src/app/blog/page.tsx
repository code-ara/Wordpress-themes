import React from "react";
import Link from "next/link";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { desc } from "drizzle-orm";
import { formatDateFa, toPersianDigits } from "@/lib/format";
import { BookOpen, Clock, User, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  await ensureSeeded();

  const allPosts = await db
    .select()
    .from(posts)
    .orderBy(desc(posts.publishedAt));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-gradient-to-l from-teal-800 to-slate-900 rounded-3xl p-7 sm:p-10 text-white">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-teal-200 text-xs font-bold mb-3">
          <BookOpen className="w-4 h-4" />
          <span>مجله تخصصی سلامت و تجهیزات پزشکی (وبلاگ وردپرسی طب‌کالا)</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black leading-snug">
          راهنمای تخصصی خرید و استفاده صحیح از دستگاه‌های پزشکی
        </h1>
        <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-7">
          مقالات علمی و کاربردی نگارش شده توسط تیم مهندسین پزشکی و پزشکان
          مشاور طب‌کالا برای انتخاب آگاهانه و نگهداری استاندارد تجهیزات درمانی.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {allPosts.map((post) => (
          <article
            key={post.id}
            className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden flex flex-col hover:border-teal-300 hover:shadow-md transition-all"
          >
            <Link
              href={`/blog/${post.slug}`}
              className="h-52 bg-slate-50 p-5 flex items-center justify-center relative overflow-hidden"
            >
              <img
                src={post.imageUrl}
                alt={post.title}
                className="w-full h-full object-contain hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 right-3 px-3 py-1 rounded-xl bg-teal-700 text-white text-xs font-bold">
                {post.category}
              </span>
            </Link>

            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-3 text-[11px] text-slate-400 mb-2">
                <span className="inline-flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  {post.authorName}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {toPersianDigits(post.readTimeMinutes)} دقیقه
                </span>
              </div>

              <Link
                href={`/blog/${post.slug}`}
                className="text-lg font-extrabold text-slate-900 hover:text-teal-700 transition-colors leading-8"
              >
                {post.title}
              </Link>

              <p className="text-sm text-slate-600 leading-7 mt-3 line-clamp-3">
                {post.excerpt}
              </p>

              <div className="mt-auto pt-5 flex items-center justify-between border-t border-slate-100 text-xs">
                <span className="text-slate-400">
                  {formatDateFa(post.publishedAt)}
                </span>
                <Link
                  href={`/blog/${post.slug}`}
                  className="font-bold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
                >
                  <span>مطالعه کامل</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
