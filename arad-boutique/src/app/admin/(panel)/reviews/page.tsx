import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { products, reviews } from "@/db/schema";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Stars } from "@/components/ui";
import { formatDate, toFaDigits } from "@/lib/format";
import { deleteReviewAction, setReviewApprovalAction } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "دیدگاه‌ها" };

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const status = sp.status === "pending" || sp.status === "approved" ? sp.status : "";
  const where = status ? eq(reviews.approved, status === "approved") : undefined;
  const returnTo = status ? `/admin/reviews?status=${status}` : "/admin/reviews";

  const [[counts], rows] = await Promise.all([
    db
      .select({
        all: sql<number>`count(*)::int`,
        pending: sql<number>`(count(*) filter (where ${reviews.approved} = false))::int`,
        approved: sql<number>`(count(*) filter (where ${reviews.approved} = true))::int`,
      })
      .from(reviews),
    db
      .select({
        id: reviews.id,
        name: reviews.name,
        email: reviews.email,
        rating: reviews.rating,
        comment: reviews.comment,
        approved: reviews.approved,
        createdAt: reviews.createdAt,
        productId: products.id,
        productName: products.name,
        productSlug: products.slug,
      })
      .from(reviews)
      .innerJoin(products, eq(reviews.productId, products.id))
      .where(where)
      .orderBy(desc(reviews.createdAt))
      .limit(100),
  ]);

  return (
    <div>
      <h1 className="wp-h1 mb-3">دیدگاه‌ها</h1>
      <ul className="wp-subsubsub mb-3 flex flex-wrap gap-1 text-[13px] text-[#646970]">
        <li>
          <Link href="/admin/reviews" className={!status ? "current" : ""}>
            همه ({toFaDigits(counts.all)})
          </Link>{" "}
          |
        </li>
        <li>
          <Link href="/admin/reviews?status=pending" className={status === "pending" ? "current" : ""}>
            در انتظار ({toFaDigits(counts.pending)})
          </Link>{" "}
          |
        </li>
        <li>
          <Link href="/admin/reviews?status=approved" className={status === "approved" ? "current" : ""}>
            تأییدشده ({toFaDigits(counts.approved)})
          </Link>
        </li>
      </ul>

      <div className="overflow-x-auto">
        <table className="wp-table">
          <thead>
            <tr>
              <th>نویسنده</th>
              <th>دیدگاه</th>
              <th>در پاسخ به</th>
              <th>ثبت شده در</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={r.approved ? "" : "!bg-[#fef7f1]"}>
                <td className={`whitespace-nowrap ${r.approved ? "" : "border-s-4 border-s-[#d54e21]"}`}>
                  <b className="text-[#1d2327]">{r.name}</b>
                  {r.email && (
                    <div className="text-[12px] text-[#646970]" dir="ltr">
                      {r.email}
                    </div>
                  )}
                </td>
                <td className="min-w-72">
                  <Stars rating={r.rating} size={13} />
                  <p className="mt-1.5 leading-6 text-[#2c3338]">{r.comment}</p>
                  <div className="row-actions flex items-center gap-1">
                    <form action={setReviewApprovalAction} className="inline">
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="approved" value={r.approved ? "0" : "1"} />
                      <input type="hidden" name="returnTo" value={returnTo} />
                      <button className={r.approved ? "text-[#996800] hover:underline" : "text-[#007017] hover:underline"}>
                        {r.approved ? "رد کردن" : "پذیرفتن"}
                      </button>
                    </form>
                    |
                    <form action={deleteReviewAction} className="inline">
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="returnTo" value={returnTo} />
                      <ConfirmButton message="این دیدگاه برای همیشه حذف شود؟" className="text-[#b32d2e] hover:underline">
                        حذف
                      </ConfirmButton>
                    </form>
                  </div>
                </td>
                <td>
                  <Link href={`/admin/products/${r.productId}`} className="wp-link">
                    {r.productName}
                  </Link>
                  <div>
                    <Link href={`/product/${r.productSlug}`} target="_blank" className="text-[12px] text-[#646970] hover:underline">
                      نمایش محصول
                    </Link>
                  </div>
                </td>
                <td className="whitespace-nowrap text-[#50575e]">{formatDate(r.createdAt, true)}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-[#646970]">
                  دیدگاهی یافت نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
