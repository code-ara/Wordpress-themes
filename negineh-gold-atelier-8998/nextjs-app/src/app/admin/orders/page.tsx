import Link from "next/link";
import { OrderStatusForm } from "@/components/admin-forms";
import { getOrders } from "@/lib/data";
import { formatDateTime, formatToman, formatWeight, toFaDigits } from "@/lib/format";
import { statusColor } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await getOrders(100);
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <>
      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h1 className="text-lg font-black text-ink">مدیریت سفارش‌ها</h1>
          <p className="mt-1 text-[12px] text-ink-soft/75">
            {toFaDigits(orders.length)} سفارش — مجموع فروش {formatToman(revenue)} تومان
          </p>
        </div>
        <Link href="/order/lookup" className="btn btn-outline !py-2 !text-[12px]">
          صفحه‌ی پیگیری مشتری
        </Link>
      </div>

      <div className="card overflow-hidden">
        {orders.length === 0 ? (
          <p className="p-8 text-center text-[13px] text-ink-soft/80">
            هنوز سفارشی ثبت نشده است. با ثبت یک سفارش آزمایشی از فروشگاه، این بخش تکمیل می‌شود.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead className="bg-cream text-ink-soft">
                <tr>
                  <th className="p-3 text-right">کد / تاریخ</th>
                  <th className="p-3 text-right">خریدار / تماس</th>
                  <th className="p-3 text-center">اقلام</th>
                  <th className="p-3 text-center">وزن</th>
                  <th className="p-3 text-center">جمع / تخفیف / ارسال</th>
                  <th className="p-3 text-center">مبلغ نهایی</th>
                  <th className="p-3 text-center">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-dark">
                {orders.map((order) => (
                  <tr key={order.id} className="align-top hover:bg-cream/50">
                    <td className="p-3">
                      <Link href={`/order/${order.code}`} className="font-black text-gold-700">
                        {order.code}
                      </Link>
                      <div className="text-[11px] text-ink-soft/65">
                        {formatDateTime(order.createdAt)}
                      </div>
                      <div className="text-[11px] text-ink-soft/65">
                        پرداخت: {order.paymentMethod === "online" ? "آنلاین" : order.paymentMethod === "cod" ? "در محل" : "کارت به کارت"}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="font-bold">{order.customerName}</div>
                      <div dir="ltr" className="text-right text-[11px] text-ink-soft/70">
                        {order.phone}
                      </div>
                      <div className="text-[11px] text-ink-soft/70">
                        {order.province} {order.city ? `— ${order.city}` : ""}
                      </div>
                      <div className="max-w-52 text-[11px] leading-5 text-ink-soft/60">
                        {order.address}
                      </div>
                    </td>
                    <td className="p-3 text-center">{toFaDigits(order.itemsCount)}</td>
                    <td className="p-3 text-center">
                      {formatWeight(Number(order.goldWeight))}
                    </td>
                    <td className="p-3 text-center">
                      <div>{formatToman(order.subtotal)}</div>
                      <div className="text-[11px] text-emerald-700">
                        − {formatToman(order.discount)}
                      </div>
                      <div className="text-[11px] text-ink-soft/60">
                        + {formatToman(order.shipping)}
                      </div>
                    </td>
                    <td className="p-3 text-center font-black text-gold-700">
                      {formatToman(order.total)}
                    </td>
                    <td className="p-3">
                      <div className="mb-2 text-center">
                        <span className={`badge border ${statusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <OrderStatusForm id={order.id} status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
