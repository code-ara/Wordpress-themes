import Link from "next/link";
import { notFound } from "next/navigation";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES, faDigits, formatDateTime, formatToman } from "@/lib/format";
import { PAYMENT_LABELS, STORE } from "@/lib/config";
import { getOrderByCode } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const result = await getOrderByCode(code);
  if (!result) notFound();

  const { order, items } = result;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="rounded-3xl border border-emerald-100 bg-white p-8 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-3xl">
          ✓
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-ink-900">
          سفارش شما با موفقیت ثبت شد
        </h1>
        <p className="mt-3 text-sm leading-7 text-ink-600/70">
          کد رهگیری سفارش:{" "}
          <span className="font-extrabold tracking-widest text-brand-600">{order.code}</span>
          <br />
          کارشناسان ما به‌زودی برای هماهنگی ارسال با شما تماس می‌گیرند.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[11px]">
          <span className="rounded-xl bg-ink-50 px-3 py-1.5 font-semibold text-ink-700">
            تاریخ ثبت: {formatDateTime(order.createdAt)}
          </span>
          <span
            className={`rounded-xl px-3 py-1.5 font-bold ${
              ORDER_STATUS_STYLES[order.status] ?? "bg-ink-50 text-ink-700"
            }`}
          >
            {ORDER_STATUS_LABELS[order.status] ?? order.status}
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <section className="rounded-3xl border border-ink-100 bg-white p-6">
          <h2 className="text-sm font-bold text-ink-900">اطلاعات گیرنده</h2>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-600/60">نام</dt>
              <dd className="font-semibold text-ink-900">{order.customerName}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-600/60">تلفن</dt>
              <dd className="font-semibold text-ink-900">{faDigits(order.phone)}</dd>
            </div>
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
                <dt className="text-ink-600/60">توضیحات</dt>
                <dd className="mt-1 leading-6 text-ink-900">{order.note}</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="rounded-3xl border border-ink-100 bg-white p-6">
          <h2 className="text-sm font-bold text-ink-900">جزئیات پرداخت</h2>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex justify-between gap-3">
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
            <div className="flex justify-between gap-3">
              <dt className="text-ink-600/60">جمع کالاها</dt>
              <dd className="font-semibold text-ink-900">{formatToman(order.subtotal)}</dd>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between gap-3 text-emerald-600">
                <dt>تخفیف {order.couponCode ? `(${order.couponCode})` : ""}</dt>
                <dd className="font-semibold">− {formatToman(order.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <dt className="text-ink-600/60">هزینه ارسال</dt>
              <dd className="font-semibold text-ink-900">
                {order.shippingCost === 0 ? "رایگان" : formatToman(order.shippingCost)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-ink-100 pt-3">
              <dt className="text-sm font-bold text-ink-900">مبلغ نهایی</dt>
              <dd className="text-base font-extrabold text-brand-600">
                {formatToman(order.total)}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="mt-6 rounded-3xl border border-ink-100 bg-white p-6">
        <h2 className="text-sm font-bold text-ink-900">اقلام سفارش</h2>
        <ul className="mt-4 divide-y divide-ink-100">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-xs">
              <span className="flex-1">
                <span className="block font-semibold leading-6 text-ink-900">{item.name}</span>
                <span className="text-[10px] text-ink-600/50">
                  {item.brand} · {faDigits(item.quantity)} عدد × {formatToman(item.price)}
                </span>
              </span>
              <span className="font-extrabold text-ink-900">
                {formatToman(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/products"
          className="rounded-2xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
        >
          ادامه خرید
        </Link>
        <Link
          href="/"
          className="rounded-2xl border border-ink-100 bg-white px-6 py-3 text-sm font-bold text-ink-700 transition hover:border-brand-400"
        >
          بازگشت به صفحه اصلی
        </Link>
      </div>
    </div>
  );
}
