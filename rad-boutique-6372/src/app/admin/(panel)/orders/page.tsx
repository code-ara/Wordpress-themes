import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, PageHead, StatusBadge } from "@/components/admin/ui";
import { listOrders } from "@/lib/admin-data";
import { formatDateTime, formatPrice, toFa } from "@/lib/format";
import { ORDER_STATUSES, paymentName, statusLabel } from "@/lib/shop-config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "سفارش‌ها" };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.status) ? sp.status[0] : sp.status;
  const status = ORDER_STATUSES.some((s) => s.id === raw) ? raw : undefined;
  const rows = await listOrders(status);

  return (
    <>
      <PageHead title="سفارش‌ها" sub={`${toFa(rows.length)} سفارش${status ? ` با وضعیت «${statusLabel(status)}»` : ""}`} />

      <nav aria-label="فیلتر وضعیت" className="mt-6 flex gap-1.5 overflow-x-auto pb-1 text-sm">
        <Link
          href="/admin/orders"
          aria-current={!status ? "true" : undefined}
          className={`shrink-0 rounded-full px-3.5 py-1.5 transition-colors ${
            !status ? "bg-ink font-semibold text-chalk" : "bg-white text-graphite hover:bg-ink/5"
          }`}
        >
          همه
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link
            key={s.id}
            href={`/admin/orders?status=${s.id}`}
            aria-current={status === s.id ? "true" : undefined}
            className={`shrink-0 rounded-full px-3.5 py-1.5 transition-colors ${
              status === s.id ? "bg-ink font-semibold text-chalk" : "bg-white text-graphite hover:bg-ink/5"
            }`}
          >
            {s.label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <EmptyState
          title={status ? "سفارشی با این وضعیت نیست" : "هنوز سفارشی نرسیده است"}
          text={
            status
              ? "وضعیت دیگری را انتخاب کنید یا همهٔ سفارش‌ها را ببینید."
              : "اولین سفارش که ثبت شود، اینجا با نام مشتری، مبلغ و وضعیتش دیده می‌شود."
          }
          action={
            status ? (
              <Link href="/admin/orders" className="btn btn-outline">
                همهٔ سفارش‌ها
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="mt-4 overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[760px] text-right text-[15px]">
            <thead>
              <tr className="border-b border-line text-[13px] text-muted">
                <th scope="col" className="px-4 py-3 font-medium">
                  کد
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  مشتری
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  زمان ثبت
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  پرداخت
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  مبلغ
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  وضعیت
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {rows.map((o) => (
                <tr key={o.id} className="transition-colors hover:bg-chalk">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${o.id}`} dir="ltr" className="font-semibold underline-offset-4 hover:underline">
                      {o.code}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {o.customerName}
                    <span className="block text-xs text-muted">
                      {o.province}، {o.city} · {toFa(o.itemCount)} قلم
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-graphite">{formatDateTime(o.createdAt)}</td>
                  <td className="px-4 py-3 text-sm text-graphite">{paymentName(o.paymentMethod)}</td>
                  <td className="px-4 py-3 font-medium whitespace-nowrap">{formatPrice(o.total)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
