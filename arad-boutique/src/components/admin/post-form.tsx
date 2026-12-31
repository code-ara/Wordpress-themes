"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { savePostAction } from "@/app/admin/post-actions";
import type { PostInput } from "@/lib/admin-types";

export function PostForm({ initial, viewHref }: { initial: PostInput; viewHref?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [excerpt, setExcerpt] = useState(initial.excerpt);
  const [content, setContent] = useState(initial.content);
  const [cover, setCover] = useState(initial.cover);
  const [author, setAuthor] = useState(initial.author);
  const [status, setStatus] = useState<"publish" | "draft">(initial.status);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const res = await savePostAction({ id: initial.id, title, slug, excerpt, content, cover, author, status });
      if (!res.ok || !res.id) {
        setError(res.error ?? "خطا در ذخیره نوشته.");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      router.push(`/admin/posts/${res.id}?saved=1`);
      router.refresh();
    });
  };

  return (
    <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[1fr_280px]">
      <div className="space-y-4">
        {error && <div className="wp-notice wp-notice-error">{error}</div>}
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="افزودن عنوان"
          className="wp-input min-h-11 text-[1.4em]"
          aria-label="عنوان نوشته"
        />
        <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#646970]">
          <span>پیوند یکتا (نامک انگلیسی):</span>
          <span dir="ltr">/blog/</span>
          <input value={slug} onChange={(e) => setSlug(e.target.value)} dir="ltr" placeholder="my-post" className="wp-input w-64" />
        </div>
        <section className="wp-box">
          <h2 className="wp-box-title">متن نوشته</h2>
          <div className="p-3">
            <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={16} className="wp-input leading-8" />
            <p className="mt-2 text-[12px] text-[#646970]">
              برای زیرعنوان، خط را با «## » شروع کنید. پاراگراف‌ها را با یک خط خالی از هم جدا کنید.
            </p>
          </div>
        </section>
        <section className="wp-box">
          <h2 className="wp-box-title">چکیده</h2>
          <div className="p-3">
            <textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={3} className="wp-input leading-7" />
          </div>
        </section>
      </div>

      <div className="space-y-5">
        <section className="wp-box">
          <h2 className="wp-box-title">انتشار</h2>
          <div className="space-y-3 p-3 text-[13px]">
            <label className="flex items-center justify-between gap-2">
              <span>وضعیت:</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value === "draft" ? "draft" : "publish")}
                className="wp-input w-auto"
              >
                <option value="publish">منتشر شده</option>
                <option value="draft">پیش‌نویس</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block">نویسنده:</span>
              <input value={author} onChange={(e) => setAuthor(e.target.value)} className="wp-input" />
            </label>
            {viewHref && (
              <Link href={viewHref} target="_blank" className="wp-link block">
                مشاهده نوشته ↗
              </Link>
            )}
          </div>
          <div className="flex justify-end border-t border-[#dcdcde] bg-[#f6f7f7] p-3">
            <button disabled={pending} className="wp-btn wp-btn-primary">
              {pending ? "در حال ذخیره…" : initial.id ? "به‌روزرسانی" : "انتشار"}
            </button>
          </div>
        </section>
        <section className="wp-box">
          <h2 className="wp-box-title">تصویر شاخص</h2>
          <div className="space-y-2 p-3">
            <input value={cover} onChange={(e) => setCover(e.target.value)} dir="ltr" placeholder="https://…" className="wp-input text-[12px]" />
            {cover && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} alt="" className="aspect-[16/10] w-full rounded-sm object-cover" />
            )}
          </div>
        </section>
      </div>
    </form>
  );
}
