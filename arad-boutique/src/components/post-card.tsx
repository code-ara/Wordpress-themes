import Link from "next/link";
import { Clock } from "lucide-react";
import type { Post } from "@/db/schema";
import { asset, formatDate, toFaDigits } from "@/lib/format";

export function readingTime(content: string): number {
  return Math.max(1, Math.round(content.trim().split(/\s+/).length / 180));
}

export function PostCard({ post }: { post: Post }) {
  const href = `/blog/${post.slug}`;
  return (
    <article className="group overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:shadow-xl">
      <Link href={href} className="block aspect-[16/10] overflow-hidden bg-stone-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset(post.cover || "/images/placeholder.svg")}
          alt={post.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
      </Link>
      <div className="p-6">
        <p className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
          <span>{formatDate(post.createdAt)}</span>
          <span className="flex items-center gap-1">
            <Clock size={12} />
            {toFaDigits(readingTime(post.content))} دقیقه مطالعه
          </span>
        </p>
        <h3 className="mt-3 text-lg font-bold leading-8">
          <Link href={href} className="transition hover:text-brand-600">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-7 text-stone-600">{post.excerpt}</p>
        <Link href={href} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
          ادامه مطلب ←
        </Link>
      </div>
    </article>
  );
}
