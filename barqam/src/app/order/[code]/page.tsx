import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckIcon,
  ClockIcon,
  PinIcon,
  ShieldIcon,
  TruckIcon,
} from "@/components/icons";
import {
  formatDateTime,
  formatNumber,
  formatToman,
  ORDER_STATUS,
  PAYMENT_METHODS,
  toFa,
} from "@/lib/format";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "جزئیات سفارش",
};

const TIMELINE = [
  { key: "pending", title: "ثبت سفارش", text: "سفارش در سیستم ثبت شد" },
  { key: "processing", title: "پردازش و آماده‌سازی", text: "بررسی پرداخت و بسته‌بندی در انبار" },
  { key: "shipped", title: "ارسال", text: "تحویل به باربری و رهگیری محموله" },
  { key: "delivered", title: "تحویل به مشتری", text: "تحویل درب منزل و نصب در صورت درخواست" },
];

export default async function OrderPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.code, code))
    .limit(1);
  if (!order) notFound();

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));

  const statusMeta = ORDER_STATUS[order.status] ?? ORDER_STATUS.pending;
  const currentIndex = Math.max(
    0,
    TIMELINE.findIndex((t) => t.key === order.status),
  );

  return (
    <div className="container-x py-8">
      <div className="mb-6 overflow-hidden rounded-3xl bg-brand-950 p-6 text-sand-100 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <span className="chip bg-accent-400 text-brand-950">
              <CheckIcon className="h-3.5 w-3.5" />
              سفارش ثبت شد
            </span>
            <h1 className="mt-3 text-2xl font-black text-sand-50 md:text-3xl">
              کد پیگیری: <span dir="ltr">{toFa(order.code)}</span>
            </h1>
            <p className="mt-2 max-w-xl text-[12.5px] leading-7 text-sand-300">
              {order.customerName} عزیز، سفارش شما با موفقیت ثبت شد. این کد را برای پیگیری
              وضعیت ارسال نگه دارید؛ پیامک تأیید نیز به شماره {toFa(order.phone)} ارسال
              می‌شود.
            </p>
          </div>
          <div className="rounded-2xl bg-white/8 p-4 text-[12px] ring-1 ring-white/12">
            <p className="text-sand-300">مبلغ قابل پرداخت</p>
            <p className="mt-1 text-xl font-black text-accent-300 tabular-nums">
              {formatToman(order.total)}
            </p>
            <p className="mt-2 text-sand-300">
              روش پرداخت:{" "}
              <span className="font-bold text-sand-50">
                {PAYMENT_METHODS[order.paymentMethod] ?? order.paymentMethod}
              </span>
            </p>
            <p className="mt-1 text-sand-300">
              تاریخ ثبت:{" "}
              <span className="font-bold text-sand-50">{formatDateTime(order.createdAt)}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="space-y-5">
          <section className="card-soft p-5">
            <h2 className="mb-5 text-[15px] font-extrabold text-ink">روند پردازش سفارش</h2>
            <ol className="relative space-y-6 pr-2">
              <span className="absolute right-[13px] top-2 bottom-2 w-px bg-sand-200" aria-hidden />
              {TIMELINE.map((step, i) => {
                const done = order.status !== "cancelled" && i <= currentIndex;
                return (
                  <li key={step.key} className="relative flex gap-4">
                    <span
                      className={
                        done
                          ? "relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-700 text-white ring-4 ring-brand-50"
                          : "relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sand-200 text-ink-soft ring-4 ring-sand-50"
                      }
                    >
                      {done ? <CheckIcon className="h-3.5 w-3.5" /> : <ClockIcon className="h-3.5 w-3.5" />}
                    </span>
                    <div>
                      <p className={done ? "text-[13px] font-bold text-ink" : "text-[13px] font-bold text-ink-soft/70"}>
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-[11.5px] leading-6 text-ink-soft">{step.text}</p>
                    </div>
                  </li>
                );
              })}
              {order.status === "cancelled" && (
                <li className="relative flex gap-4">
                  <span className="relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-rose-600 text-white ring-4 ring-rose-50">
                    <ClockIcon className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="text-[13px] font-bold text-rose-700">سفارش لغو شد</p>
                    <p className="mt-0.5 text-[11.5px] text-ink-soft">
                      مبلغ پرداخت‌شده حداکثر تا ۷۲ ساعت به حساب شما بازمی‌گردد.
                    </p>
                  </div>
                </li>
              )}
            </ol>
          </section>

          <section className="card-soft p-5">
            <h2 className="mb-4 text-[15px] font-extrabold text-ink">
              کالاهای سفارش ({formatNumber(order.itemsCount)} عدد)
            </h2>
            <ul className="divide-y divide-sand-100">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-sand-100">
                    {item.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt="" className="h-full w-full object-cover" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-[12.5px] font-bold leading-6 text-ink">
                      {item.name}
                    </span>
                    <span className="mt-1 block text-[11px] text-ink-soft">
                      {item.brand} · تعداد {formatNumber(item.quantity)} · واحدی{" "}
                      {formatNumber(item.price)} تومان
                    </span>
                  </span>
                  <span className="text-[13px] font-black text-brand-800 tabular-nums">
                    {formatToman(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-dashed border-sand-200 pt-4 text-[12.5px]">
              <div className="flex justify-between">
                <dt className="text-ink-soft">جمع کالاها</dt>
                <dd className="font-bold tabular-nums">{formatToman(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>تخفیف {order.couponCode}</dt>
                  <dd className="font-bold tabular-nums">{formatToman(order.discount)}−</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-soft">هزینه ارسال</dt>
                <dd className="font-bold tabular-nums">
                  {order.shipping === 0 ? "رایگان" : formatToman(order.shipping)}
                </dd>
              </div>
              {order.installation > 0 && (
                <div className="flex justify-between">
                  <dt className="text-ink-soft">نصب و راه‌اندازی</dt>
                  <dd className="font-bold tabular-nums">{formatToman(order.installation)}</dd>
                </div>
              )}
              <div className="flex items-end justify-between border-t border-sand-200 pt-3">
                <dt className="text-[13px] font-bold text-ink">مبلغ نهایی</dt>
                <dd className="text-lg font-black text-brand-800 tabular-nums">
                  {formatToman(order.total)}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className="space-y-3">
          <div className="card-soft p-4">
            <h3 className="mb-3 flex items-center gap-2 text-[13.5px] font-extrabold text-ink">
              <PinIcon className="h-4 w-4 text-brand-600" />
              آدرس تحویل
            </h3>
            <p className="text-[12.5px] leading-7 text-ink-soft">
              {order.province}، {order.city}
              <br />
              {order.address}
              {order.postalCode && (
                <>
                  <br />
                  کد پستی: <span dir="ltr">{toFa(order.postalCode)}</span>
                </>
              )}
            </p>
            {order.deliveryDate && (
              <p className="mt-3 rounded-xl bg-sand-50 p-2.5 text-[11.5px] text-ink-soft ring-1 ring-sand-200">
                زمان ترجیحی تحویل: <span className="font-bold text-ink">{order.deliveryDate}</span>
              </p>
            )}
            {order.note && (
              <p className="mt-2 rounded-xl bg-accent-50 p-2.5 text-[11.5px] leading-6 text-accent-900 ring-1 ring-accent-200">
                یادداشت شما: {order.note}
              </p>
            )}
          </div>

          <div className="card-soft p-4">
            <h3 className="mb-2 flex items-center gap-2 text-[13.5px] font-extrabold text-ink">
              <span className={"chip " + statusMeta.tone}>{statusMeta.label}</span>
            </h3>
            <p className="text-[11.5px] leading-6 text-ink-soft">
              برای تغییر وضعیت یا هماهنگی زمان ارسال با پشتیبانی تماس بگیرید.
            </p>
            <a href="tel:02191009200" dir="ltr" className="btn btn-primary mt-3 h-10 w-full text-[12.5px]">
              ۰۲۱-۹۱۰۰۹۲۰۰
            </a>
            <Link href="/track" className="btn btn-ghost mt-2 h-10 w-full text-[12.5px]">
              پیگیری سفارش
            </Link>
          </div>

          <div className="rounded-2xl bg-brand-50 p-4 text-[11.5px] leading-7 text-brand-900 ring-1 ring-brand-100">
            <p className="flex items-center gap-2 font-bold">
              <TruckIcon className="h-4 w-4" />
              قبل از تحویل چه کنیم؟
            </p>
            <ul className="mt-2 space-y-1.5">
              <li>· محل نصب را اندازه‌گیری و مسیر عبور کالا را خالی کنید.</li>
              <li>· سلامت بدنه و کارتن را همراه مأمور باربری بررسی کنید.</li>
              <li>· برگه گارانتی و فاکتور را تحویل بگیرید.</li>
            </ul>
            <p className="mt-2 flex items-center gap-1.5 font-bold">
              <ShieldIcon className="h-4 w-4" />
              ۷ روز مهلت بازگشت کالا
            </p>
          </div>

          <Link href="/products" className="btn btn-ghost h-11 w-full text-[12.5px]">
            ادامه خرید در فروشگاه
          </Link>
        </aside>
      </div>
    </div>
  );
}
