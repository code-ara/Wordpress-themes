import type { Metadata } from "next";
import { PostCard } from "@/components/post-card";
import { PageHeader } from "@/components/ui";
import { getPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "مجله استایل آراد" };

export default async function BlogPage() {
  const list = await getPosts();
  return (
    <>
      <PageHeader title="مجله استایل آراد" crumbs={[{ label: "خانه", href: "/" }, { label: "مجله آراد" }]}>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-stone-600">
          راهنمای خرید، اصول ست کردن لباس و نکات نگهداری؛ هر آنچه یک مرد خوش‌پوش باید بداند.
        </p>
      </PageHeader>
      <div className="container-x py-12">
        {list.length ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-stone-50 p-8 text-center text-stone-500">هنوز نوشته‌ای منتشر نشده است.</p>
        )}
      </div>
    </>
  );
}
