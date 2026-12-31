import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { PAYMENT_LABELS, STORE } from "@/lib/config";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  faDigits,
  formatDateTime,
  formatToman,
} from "@/lib/format";
import { getOrderById } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId)) notFound();

  const result = await getOrderById(orderId);
  if (!result) notFound();

  const { order, items } = result;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/orders"
            className="text-[11px] font-semibold text-brand-600 hover:text-brand-700"
          >
            ← بازگشت به لیست سفارش‌ها
          </Link>
          <h1 className="mt-2 text-xl font-extrabold text-ink-900">
            سفارش {order.code}
            <span
              className={`ms-3 rounded-lg px-2.5 py-1 align-middle text-[10px] font-bold ${
                ORDER_STATUS_STYLES[order.status] ?? "bg-ink-50 text-ink-700"
              }`}
            >
              {ORDER_STATUS_LABELS[order.status] ?? order.status}
            </span>
          </h1>
          <p className="mt-1 text-[11px] text-ink-600/50">ثبت شده در {formatDateTime(order.createdAt)}</p>
        </div>
        <Link
          href={`/order/${order.code}`}
          className="rounded-xl border border-ink-100 bg-white px-4 py-2.5 text-xs font-bold text-ink-700 transition hover:border-brand-400"
        >
          مشاهده صفحه مشتری
        </Link>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <section className="overflow-hidden rounded-3xl border border-ink-100 bg-white">
          <h2 className="border-b border-ink-100 px-5 py-4 text-sm font-extrabold text-ink-900">
            اقلام سفارش
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-right text-xs">
              <thead className="bg-ink-50 text-[11px] text-ink-600/60">
                <tr>
                  <th className="px-4 py-3 font-semibold">محصول</th>
                  <th className="px-4 py-3 font-semibold">قیمت واحد</th>
                  <th className="px-4 py-3 font-semibold">تعداد</th>
                  <th className="px-4 py-3 font-semibold">جمع</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">
                      <span className="block font-semibold text-ink-900">{item.name}</span>
                      <span className="mt-0.5 block text-[10px] text-ink-600/50">{item.brand}</span>
                    </td>
                    <td className="px-4 py-3 text-ink-700">{formatToman(item.price)}</td>
                    <td className="px-4 py-3 text-ink-700">{faDigits(item.quantity)}</td>
                    <td className="px-4 py-3 font-semibold text-ink-900">
                      {formatToman(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="space-y-2 border-t border-ink-100 px-5 py-4 text-xs">
            <div className="flex justify-between">
              <dt className="text-ink-600/60">جمع کالاها</dt>
              <dd className="font-semibold text-ink-900">{formatToman(order.subtotal)}</dd>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <dt>تخفیف {order.couponCode ? `(${order.couponCode})` : ""}</dt>
                <dd className="font-semibold">− {formatToman(order.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink-600/60">هزینه ارسال</dt>
              <dd className="font-semibold text-ink-900">
                {order.shippingCost === 0 ? "رایگان" : formatToman(order.shippingCost)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-ink-100 pt-3">
              <dt className="text-sm font-bold text-ink-900">مبلغ نهایی</dt>
              <dd className="text-base font-extrabold text-brand-600">{formatToman(order.total)}</dd>
            </div>
          </dl>
        </section>

        <div className="space-y-5">
          <section className="rounded-3xl border border-ink-100 bg-white p-5">
            <h2 className="text-sm font-extrabold text-ink-900">تغییر وضعیت سفارش</h2>
            <p className="mt-1 text-[11px] text-ink-600/50">
              وضعیت جدید را انتخاب و ثبت کنید تا در پنل مشتری نمایش داده شود.
            </p>
            <div className="mt-4">
              <OrderStatusForm orderId={order.id} currentStatus={order.status} />
            </div>
          </section>

          <section className="rounded-3xl border border-ink-100 bg-white p-5">
            <h2 className="text-sm font-extrabold text-ink-900">اطلاعات مشتری</h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-600/60">نام</dt>
                <dd className="font-semibold text-ink-900">{order.customerName}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-600/60">موبایل</dt>
                <dd className="font-semibold text-ink-900">{faDigits(order.phone)}</dd>
              </div>
              {order.email && (
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-600/60">ایمیل</dt>
                  <dd className="font-semibold text-ink-900" dir="ltr">
                    {order.email}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <dt className="text-ink-600/60">استان / شهر</dt>
                <dd className="font-semibold text-ink-900">
                  {order.province} / {order.city}
                </dd>
              </div>
              <div>
                <dt className="text-ink-600/60">نشانی</dt>
                <dd className="mt-1 leading-6 text-ink-900">{order.address}</dd>
              </div>
              {order.postalCode && (
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-600/60">کد پستی</dt>
                  <dd className="font-semibold text-ink-900">{faDigits(order.postalCode)}</dd>
                </div>
              )}
              {order.note && (
                <div>
                  <dt className="text-ink-600/60">توضیحات مشتری</dt>
                  <dd className="mt-1 leading-6 text-ink-900">{order.note}</dd>
                </div>
              )}
              <div className="flex justify-between gap-3 border-t border-ink-100 pt-3">
                <dt className="text-ink-600/60">روش پرداخت</dt>
                <dd className="font-semibold text-ink-900">
                  {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-600/60">روش ارسال</dt>
                <dd className="font-semibold text-ink-900">
                  {STORE.shippingLabels[order.shippingMethod as keyof typeof STORE.shippingLabels] ??
                    order.shippingMethod}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
