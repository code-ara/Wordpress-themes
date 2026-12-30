import Link from "next/link";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  faDigits,
  formatDateTime,
  formatToman,
} from "@/lib/format";
import { PAYMENT_LABELS } from "@/lib/config";
import { getAdminOrders } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();
  const totalRevenue = orders
    .filter((order) => order.status !== "canceled")
    .reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink-900">مدیریت سفارش‌ها</h1>
          <p className="mt-1 text-[11px] text-ink-600/50">
            {faDigits(orders.length)} سفارش ثبت شده · درآمد کل: {formatToman(totalRevenue)}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-ink-100 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[56rem] text-right text-xs">
            <thead className="bg-ink-50 text-[11px] text-ink-600/60">
              <tr>
                <th className="px-4 py-3 font-semibold">کد سفارش</th>
                <th className="px-4 py-3 font-semibold">مشتری</th>
                <th className="px-4 py-3 font-semibold">اقلام</th>
                <th className="px-4 py-3 font-semibold">مبلغ</th>
                <th className="px-4 py-3 font-semibold">پرداخت</th>
                <th className="px-4 py-3 font-semibold">وضعیت</th>
                <th className="px-4 py-3 font-semibold">تاریخ</th>
                <th className="px-4 py-3 font-semibold">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {orders.map((order) => (
                <tr key={order.id} className="transition hover:bg-ink-50/60">
                  <td className="px-4 py-3 font-bold text-ink-900">{order.code}</td>
                  <td className="px-4 py-3">
                    <span className="block font-semibold text-ink-900">{order.customerName}</span>
                    <span className="block text-[10px] text-ink-600/50">
                      {faDigits(order.phone)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-700">{faDigits(order.itemCount)} عدد</td>
                  <td className="px-4 py-3 font-semibold text-ink-900">
                    {formatToman(order.total)}
                  </td>
                  <td className="px-4 py-3 text-[11px] text-ink-600/70">
                    {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                        ORDER_STATUS_STYLES[order.status] ?? "bg-ink-50 text-ink-700"
                      }`}
                    >
                      {ORDER_STATUS_LABELS[order.status] ?? order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[11px] text-ink-600/60">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-brand-600 transition hover:bg-brand-50"
                    >
                      جزئیات
                    </Link>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-ink-600/50">
                    هنوز سفارشی ثبت نشده است.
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
