import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckIcon } from "@/components/icons";
import { getOrderByCode } from "@/lib/data";
import { formatDateTime, formatPrice, toFa } from "@/lib/format";
import { sized } from "@/lib/images";
import { paymentName, shippingName, SHIPPING_METHODS } from "@/lib/shop-config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "رسید سفارش", robots: { index: false, follow: false } };

const STEPS = [
  { id: "pending", label: "ثبت شد", hint: "در انتظار تأیید فروشگاه" },
  { id: "processing", label: "آماده‌سازی", hint: "بسته‌بندی و اصلاح سایز" },
  { id: "shipped", label: "ارسال شد", hint: "تحویل به پست یا پیک" },
  { id: "delivered", label: "تحویل شد", hint: "به دست شما رسید" },
];

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ k?: string | string[] }>;
}) {
  const [{ code }, sp] = await Promise.all([params, searchParams]);
  const key = Array.isArray(sp.k) ? sp.k[0] : sp.k;
  const data = await getOrderByCode(code.toUpperCase());
  if (!data || !key || key !== data.order.accessToken) notFound();

  const { order, items } = data;
  const cancelled = order.status === "cancelled";
  const stepIndex = Math.max(
    0,
    STEPS.findIndex((s) => s.id === order.status),
  );
  const eta = SHIPPING_METHODS.find((m) => m.id === order.shippingMethod)?.eta;

  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-8 lg:pt-14">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <span
          className={`grid h-14 w-14 shrink-0 place-items-center rounded-full ${
            cancelled ? "bg-wine/10 text-wine" : "bg-tape text-ink"
          }`}
        >
          <CheckIcon className="h-7 w-7" />
        </span>
        <div>
          <h1 className="display text-[40px] leading-tight sm:text-5xl">
            {cancelled ? "این سفارش لغو شده است" : order.status === "pending" ? "سفارش شما ثبت شد" : "وضعیت سفارش شما"}
          </h1>
          <p className="mt-2 text-[15px] text-graphite">
            {order.customerName} عزیز،{" "}
            {cancelled
              ? "اگر لغو سفارش به درخواست شما نبوده، با فروشگاه تماس بگیرید."
              : order.paymentMethod === "card"
                ? "برای هماهنگی واریز کارت به کارت با شمارهٔ شما تماس می‌گیریم."
                : "مبلغ سفارش را هنگام تحویل بسته می‌پردازید."}
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-3">
        <div className="bg-white p-5">
          <p className="text-[13px] text-muted">کد سفارش</p>
          <p dir="ltr" className="mt-1 text-right text-2xl font-bold tracking-wide">
            {order.code}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-[13px] text-muted">زمان ثبت</p>
          <p className="mt-1 text-[15px] font-medium">{formatDateTime(order.createdAt)}</p>
        </div>
        <div className="bg-white p-5">
          <p className="text-[13px] text-muted">مبلغ قابل پرداخت</p>
          <p className="mt-1 text-xl font-bold">{formatPrice(order.total)}</p>
        </div>
      </div>
      <p className="mt-3 text-[13px] text-muted">
        کد سفارش را نگه دارید. با این کد و شمارهٔ موبایل‌تان می‌توانید از صفحهٔ{" "}
        <Link href="/track" className="font-medium text-ink underline underline-offset-4">
          پیگیری سفارش
        </Link>{" "}
        دوباره به همین رسید برگردید.
      </p>

      {!cancelled && (
        <section aria-label="مراحل سفارش" className="mt-10">
          <ol className="grid gap-4 sm:grid-cols-4 sm:gap-0">
            {STEPS.map((step, i) => {
              const reached = i <= stepIndex;
              const current = i === stepIndex;
              return (
                <li key={step.id} className="relative flex gap-4 sm:block" aria-current={current ? "step" : undefined}>
                  <div className="flex flex-col items-center sm:flex-row">
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                        reached ? "bg-ink text-chalk" : "border border-line bg-white text-muted"
                      } ${current ? "ring-4 ring-tape/60" : ""}`}
                    >
                      {reached && !current ? <CheckIcon className="h-4 w-4" /> : toFa(i + 1)}
                    </span>
                    {i < STEPS.length - 1 && (
                      <span
                        className={`w-0.5 flex-1 sm:h-1 sm:w-auto ${i < stepIndex ? "tape" : "bg-line"}`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="pb-3 sm:mt-3 sm:pe-4 sm:pb-0">
                    <p className={`text-[15px] font-semibold ${reached ? "text-ink" : "text-muted"}`}>{step.label}</p>
                    <p className="text-[13px] text-muted">{step.hint}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <section className="lg:col-span-7" aria-labelledby="order-items">
          <h2 id="order-items" className="display text-[28px]">
            اقلام سفارش
          </h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {items.map((item) => (
              <li key={item.id} className="flex gap-4 py-4">
                <div className="h-[92px] w-[69px] shrink-0 overflow-hidden bg-line/60">
                  {item.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={sized(item.image, 160, 214)} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium">{item.name}</p>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {[item.size && `سایز ${toFa(item.size)}`, item.color, `${toFa(item.qty)} عدد`]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <p className="shrink-0 text-[15px] font-semibold">{formatPrice(item.unitPrice * item.qty)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-graphite">جمع کالاها</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-pine">
                <dt>
                  تخفیف{order.couponCode && (
                    <>
                      {" "}
                      <span dir="ltr">({order.couponCode})</span>
                    </>
                  )}
                </dt>
                <dd>{formatPrice(order.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-graphite">هزینهٔ ارسال</dt>
              <dd>{order.shippingCost === 0 ? "رایگان" : formatPrice(order.shippingCost)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-lg font-bold">
              <dt>مبلغ قابل پرداخت</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </section>

        <section className="lg:col-span-5" aria-labelledby="order-delivery">
          <h2 id="order-delivery" className="display text-[28px]">
            تحویل و پرداخت
          </h2>
          <dl className="mt-3 divide-y divide-line border-y border-line text-[15px]">
            <div className="py-3.5">
              <dt className="text-[13px] text-muted">گیرنده</dt>
              <dd className="mt-0.5">
                {order.customerName} · <span dir="ltr">{toFa(order.phone)}</span>
              </dd>
            </div>
            <div className="py-3.5">
              <dt className="text-[13px] text-muted">نشانی</dt>
              <dd className="mt-0.5 leading-7">
                {order.province}، {order.city}، {order.address}
                <br />
                کد پستی {toFa(order.postalCode)}
              </dd>
            </div>
            <div className="py-3.5">
              <dt className="text-[13px] text-muted">روش ارسال</dt>
              <dd className="mt-0.5">
                {shippingName(order.shippingMethod)}
                {eta && <span className="text-muted"> · {eta}</span>}
              </dd>
            </div>
            <div className="py-3.5">
              <dt className="text-[13px] text-muted">روش پرداخت</dt>
              <dd className="mt-0.5">{paymentName(order.paymentMethod)}</dd>
            </div>
            {order.note && (
              <div className="py-3.5">
                <dt className="text-[13px] text-muted">توضیح شما</dt>
                <dd className="mt-0.5 leading-7">{order.note}</dd>
              </div>
            )}
          </dl>
          <Link href="/shop" className="btn btn-outline mt-6 w-full">
            بازگشت به فروشگاه
          </Link>
        </section>
      </div>
    </div>
  );
}
