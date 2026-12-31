import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { coupons } from "@/db/schema";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { formatDate, formatPrice, toFaDigits } from "@/lib/format";
import { createCouponAction, deleteCouponAction, toggleCouponAction } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "کدهای تخفیف" };

export default async function AdminCouponsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const rows = await db.select().from(coupons).orderBy(desc(coupons.createdAt));

  return (
    <div>
      <h1 className="wp-h1 mb-4">کدهای تخفیف</h1>
      {sp.created && <div className="wp-notice wp-notice-success mb-4">کد تخفیف جدید ساخته شد.</div>}
      {sp.deleted && <div className="wp-notice wp-notice-success mb-4">کد تخفیف حذف شد.</div>}
      {typeof sp.error === "string" && <div className="wp-notice wp-notice-error mb-4">{sp.error}</div>}

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <section>
          <h2 className="mb-3 text-[15px] font-semibold text-[#1d2327]">افزودن کد تخفیف</h2>
          <form action={createCouponAction} className="space-y-4 text-[13px]">
            <label className="block">
              <span className="mb-1 block">کد تخفیف</span>
              <input name="code" required dir="ltr" placeholder="SUMMER25" className="wp-input uppercase" />
            </label>
            <label className="block">
              <span className="mb-1 block">نوع تخفیف</span>
              <select name="type" className="wp-input">
                <option value="percent">درصدی</option>
                <option value="fixed">مبلغ ثابت (تومان)</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block">مقدار تخفیف</span>
              <input name="amount" required dir="ltr" inputMode="numeric" placeholder="10" className="wp-input" />
            </label>
            <label className="block">
              <span className="mb-1 block">حداقل مبلغ سفارش (تومان)</span>
              <input name="minTotal" dir="ltr" inputMode="numeric" placeholder="0" className="wp-input" />
            </label>
            <label className="block">
              <span className="mb-1 block">توضیحات</span>
              <textarea name="description" rows={3} className="wp-input" />
            </label>
            <button className="wp-btn wp-btn-primary">افزودن کد تخفیف</button>
          </form>
        </section>

        <div className="overflow-x-auto">
          <table className="wp-table">
            <thead>
              <tr>
                <th>کد</th>
                <th>نوع / مقدار</th>
                <th>حداقل سفارش</th>
                <th>استفاده</th>
                <th>وضعیت</th>
                <th>تاریخ</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>
                    <span dir="ltr" className="rounded border border-dashed border-[#8c8f94] bg-[#f6f7f7] px-2 py-0.5 font-mono font-bold text-[#1d2327]">
                      {c.code}
                    </span>
                    {c.description && <div className="mt-1.5 text-[12px] text-[#646970]">{c.description}</div>}
                    <div className="row-actions flex items-center gap-1">
                      <form action={toggleCouponAction} className="inline">
                        <input type="hidden" name="id" value={c.id} />
                        <button className="wp-link">{c.active ? "غیرفعال کردن" : "فعال کردن"}</button>
                      </form>
                      |
                      <form action={deleteCouponAction} className="inline">
                        <input type="hidden" name="id" value={c.id} />
                        <ConfirmButton message={`کد «${c.code}» حذف شود؟`} className="text-[#b32d2e] hover:underline">
                          حذف
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                  <td>{c.type === "percent" ? `${toFaDigits(c.amount)}٪ تخفیف` : formatPrice(c.amount)}</td>
                  <td>{c.minTotal ? formatPrice(c.minTotal) : "—"}</td>
                  <td>{toFaDigits(c.usageCount)} بار</td>
                  <td>
                    {c.active ? (
                      <span className="font-semibold text-[#00a32a]">فعال</span>
                    ) : (
                      <span className="text-[#646970]">غیرفعال</span>
                    )}
                  </td>
                  <td className="text-[#50575e]">{formatDate(c.createdAt)}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-[#646970]">
                    هنوز کد تخفیفی ساخته نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
