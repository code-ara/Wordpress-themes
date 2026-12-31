import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { formatDate, toFaDigits } from "@/lib/format";
import { deletePostAction } from "../../post-actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "نوشته‌ها" };

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const rows = await db.select().from(posts).orderBy(desc(posts.createdAt));

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h1 className="wp-h1">نوشته‌ها</h1>
        <Link href="/admin/posts/new" className="wp-btn">
          افزودن نوشته
        </Link>
      </div>
      {sp.deleted && <div className="wp-notice wp-notice-success mb-4">نوشته برای همیشه حذف شد.</div>}
      <p className="mb-3 text-[13px] text-[#646970]">همه ({toFaDigits(rows.length)})</p>
      <div className="overflow-x-auto">
        <table className="wp-table">
          <thead>
            <tr>
              <th className="w-24" aria-label="تصویر" />
              <th>عنوان</th>
              <th>نویسنده</th>
              <th>تاریخ</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.cover || "/images/placeholder.svg"} alt="" className="h-12 w-20 rounded-sm object-cover" />
                </td>
                <td className="min-w-64">
                  <Link href={`/admin/posts/${p.id}`} className="wp-link text-[14px] font-semibold">
                    {p.title}
                  </Link>
                  {p.status === "draft" && <span className="font-semibold text-[#50575e]"> — پیش‌نویس</span>}
                  <div className="row-actions flex flex-wrap items-center gap-1 text-[#a7aaad]">
                    <Link href={`/admin/posts/${p.id}`} className="wp-link">
                      ویرایش
                    </Link>
                    |
                    <form action={deletePostAction} className="inline">
                      <input type="hidden" name="id" value={p.id} />
                      <ConfirmButton message={`نوشته «${p.title}» برای همیشه حذف شود؟`} className="text-[#b32d2e] hover:underline">
                        حذف همیشگی
                      </ConfirmButton>
                    </form>
                    |
                    <Link href={`/blog/${p.slug}`} target="_blank" className="wp-link">
                      نمایش
                    </Link>
                  </div>
                </td>
                <td>{p.author}</td>
                <td className="whitespace-nowrap text-[#50575e]">
                  {p.status === "publish" ? "منتشر شده" : "آخرین تغییر"}
                  <br />
                  {formatDate(p.createdAt)}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-[#646970]">
                  نوشته‌ای یافت نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
