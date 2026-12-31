import type { Metadata } from "next";
import Link from "next/link";
import { deleteReviewAction, setReviewApprovedAction } from "@/app/admin/actions";
import { ConfirmSubmit, SubmitButton } from "@/components/admin/controls";
import { EmptyState, PageHead } from "@/components/admin/ui";
import { Stars } from "@/components/icons";
import { listReviews } from "@/lib/admin-data";
import { formatDate, toFa } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "دیدگاه‌ها" };

export default async function AdminReviewsPage() {
  const rows = await listReviews();
  const waiting = rows.filter((r) => !r.approved).length;

  return (
    <>
      <PageHead
        title="دیدگاه‌ها"
        sub={
          waiting > 0
            ? `${toFa(waiting)} دیدگاه در انتظار تأیید است.`
            : `${toFa(rows.length)} دیدگاه؛ چیزی در انتظار تأیید نیست.`
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          title="هنوز دیدگاهی ثبت نشده است"
          text="دیدگاه‌هایی که خریداران در صفحهٔ محصول می‌نویسند اینجا می‌آید و بعد از تأیید شما منتشر می‌شود."
        />
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.map((r) => (
            <li
              key={r.id}
              className={`border bg-white p-5 ${r.approved ? "border-line" : "border-tape-deep/50 border-s-4 border-s-tape"}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold">{r.author}</span>
                  <Stars value={r.rating} />
                  <span className="sr-only">{toFa(r.rating)} از ۵</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      r.approved ? "bg-pine/15 text-pine" : "bg-tape/35 text-ink"
                    }`}
                  >
                    {r.approved ? "منتشر شده" : "در انتظار تأیید"}
                  </span>
                </div>
                <time className="text-[13px] text-muted">{formatDate(r.createdAt)}</time>
              </div>
              <p className="mt-1 text-[13px] text-muted">
                دربارهٔ{" "}
                <Link href={`/product/${r.productSlug}`} className="text-ink underline underline-offset-4" target="_blank">
                  {r.productName}
                </Link>
              </p>
              <p className="mt-3 text-[15px] leading-8 whitespace-pre-line text-graphite">{r.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <form action={setReviewApprovedAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="approved" value={r.approved ? "0" : "1"} />
                  <SubmitButton
                    pendingLabel="…"
                    className={`btn h-10 px-4 text-sm ${r.approved ? "btn-outline" : "btn-ink"}`}
                  >
                    {r.approved ? "برداشتن از سایت" : "تأیید و انتشار"}
                  </SubmitButton>
                </form>
                <form action={deleteReviewAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <ConfirmSubmit
                    message="این دیدگاه برای همیشه حذف شود؟"
                    className="btn h-10 px-4 text-sm text-wine hover:bg-wine/10"
                  >
                    حذف
                  </ConfirmSubmit>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
