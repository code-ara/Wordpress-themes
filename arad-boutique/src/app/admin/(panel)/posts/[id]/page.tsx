import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { PostForm } from "@/components/admin/post-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ویرایش نوشته" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditPostPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const postId = Number(id);
  if (!Number.isInteger(postId) || postId <= 0) notFound();
  const [post] = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  if (!post) notFound();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="wp-h1">ویرایش نوشته</h1>
        <Link href="/admin/posts/new" className="wp-btn">
          افزودن نوشته
        </Link>
      </div>
      {sp.saved && (
        <div className="wp-notice wp-notice-success mb-4">
          نوشته به‌روزرسانی شد.{" "}
          {post.status === "publish" && (
            <Link href={`/blog/${post.slug}`} target="_blank" className="wp-link">
              نمایش نوشته
            </Link>
          )}
        </div>
      )}
      <PostForm
        key={post.updatedAt.toISOString()}
        viewHref={post.status === "publish" ? `/blog/${post.slug}` : undefined}
        initial={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          cover: post.cover,
          author: post.author,
          status: post.status === "draft" ? "draft" : "publish",
        }}
      />
    </div>
  );
}
