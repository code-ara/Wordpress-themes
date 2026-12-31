import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { toFaDigits } from "@/lib/format";
import { createCategoryAction, deleteCategoryAction } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "دسته‌بندی‌های محصولات" };

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      image: categories.image,
      count: sql<number>`count(${products.id})::int`,
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.id));

  return (
    <div>
      <h1 className="wp-h1 mb-4">دسته‌بندی‌های محصولات</h1>
      {sp.created && <div className="wp-notice wp-notice-success mb-4">دسته‌بندی افزوده شد.</div>}
      {sp.deleted && <div className="wp-notice wp-notice-success mb-4">دسته‌بندی حذف شد.</div>}
      {typeof sp.error === "string" && <div className="wp-notice wp-notice-error mb-4">{sp.error}</div>}

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <section>
          <h2 className="mb-3 text-[15px] font-semibold text-[#1d2327]">افزودن دسته جدید</h2>
          <form action={createCategoryAction} className="space-y-4 text-[13px]">
            <label className="block">
              <span className="mb-1 block">نام</span>
              <input name="name" required className="wp-input" />
              <span className="mt-1 block text-[12px] text-[#646970]">نامی که در سایت نمایش داده می‌شود.</span>
            </label>
            <label className="block">
              <span className="mb-1 block">نامک</span>
              <input name="slug" dir="ltr" placeholder="hoodies" className="wp-input" />
              <span className="mt-1 block text-[12px] text-[#646970]">نسخه انگلیسی و مناسب آدرس (حروف کوچک، عدد و خط تیره).</span>
            </label>
            <label className="block">
              <span className="mb-1 block">آدرس تصویر بندانگشتی</span>
              <input name="image" dir="ltr" placeholder="https://…" className="wp-input" />
            </label>
            <label className="block">
              <span className="mb-1 block">توضیح</span>
              <textarea name="description" rows={4} className="wp-input" />
            </label>
            <button className="wp-btn wp-btn-primary">افزودن دسته جدید</button>
          </form>
        </section>

        <div className="overflow-x-auto">
          <table className="wp-table">
            <thead>
              <tr>
                <th className="w-14" aria-label="تصویر" />
                <th>نام</th>
                <th>توضیح</th>
                <th>نامک</th>
                <th>تعداد</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.image || "/images/placeholder.svg"} alt="" className="h-10 w-10 rounded-sm object-cover" />
                  </td>
                  <td>
                    <span className="font-semibold text-[#2271b1]">{c.name}</span>
                    <div className="row-actions flex items-center gap-1">
                      <Link href={`/shop?category=${c.slug}`} target="_blank" className="wp-link">
                        نمایش
                      </Link>
                      |
                      <form action={deleteCategoryAction} className="inline">
                        <input type="hidden" name="id" value={c.id} />
                        <ConfirmButton
                          message={`دسته «${c.name}» حذف شود؟ محصولات این دسته بدون دسته‌بندی خواهند شد.`}
                          className="text-[#b32d2e] hover:underline"
                        >
                          حذف
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                  <td className="max-w-xs text-[#50575e]">{c.description || "—"}</td>
                  <td dir="ltr" className="text-right text-[#50575e]">
                    {c.slug}
                  </td>
                  <td>
                    <Link href={`/admin/products?cat=${c.id}`} className="wp-link">
                      {toFaDigits(c.count)}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
