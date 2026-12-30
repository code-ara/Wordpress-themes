import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ArrowLeft,
  CardIcon,
  CheckIcon,
  ClockIcon,
  PinIcon,
  ShieldIcon,
  SparkleIcon,
  TruckIcon,
} from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import { getOrderByCode, searchProducts } from "@/lib/queries";
import { toProductData } from "@/lib/types";
import {
  formatNumber,
  formatPrice,
  gregorianToJalali,
  orderStatusLabel,
  orderStatusStyle,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

const timeline = [
  { key: "pending", label: "ثبت سفارش", icon: CheckIcon },
  { key: "processing", label: "آماده‌سازی و بسته‌بندی", icon: SparkleIcon },
  { key: "shipped", label: "تحویل به پست", icon: TruckIcon },
  { key: "delivered", label: "تحویل به مشتری", icon: PinIcon },
];

export default async function OrderPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const order = await getOrderByCode(code.trim());
  if (!order) notFound();

  const currentIndex = timeline.findIndex((step) => step.key === order.status);
  const suggestions = await searchProducts({ sort: "bestselling", perPage: 4 });

  return (
    <div className="container-x py-10">
      <div className="card relative overflow-hidden border-emerald-100 bg-gradient-to-l from-emerald-50 via-white to-brand-50 p-6 text-center sm:p-10">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-emerald-500 text-white shadow-lift">
          <CheckIcon className="size-10" />
        </span>
        <h1 className="mt-5 text-[clamp(1.4rem,3.5vw,2rem)] font-black text-plum-950">
          سفارش شما با موفقیت ثبت شد
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-[13.5px] leading-7 text-plum-600">
          {order.customerName} عزیز، ممنون از اعتماد شما. جزئیات سفارش به شماره موبایل{" "}
          <span dir="ltr">{order.phone}</span> پیامک خواهد شد. همکاران ما در واحد بسته‌بندی در حال
          آماده‌سازی مرسوله شما هستند.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <div className="rounded-2xl bg-white px-5 py-3 shadow-soft">
            <p className="text-[11px] font-bold text-plum-400">کد پیگیری سفارش</p>
            <p className="mt-1 font-mono text-lg font-black tracking-wide text-brand-700" dir="ltr">
              {order.code}
            </p>
          </div>
          <div className="rounded-2xl bg-white px-5 py-3 shadow-soft">
            <p className="text-[11px] font-bold text-plum-400">تاریخ ثبت</p>
            <p className="mt-1 text-[13.5px] font-black text-plum-900">
              {gregorianToJalali(order.createdAt)}
            </p>
          </div>
          <div className="rounded-2xl bg-white px-5 py-3 shadow-soft">
            <p className="text-[11px] font-bold text-plum-400">مبلغ پرداختی</p>
            <p className="mt-1 text-[13.5px] font-black text-plum-900">
              {formatPrice(order.total)} تومان
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/shop" className="btn btn-primary h-12 px-7 text-sm">
            ادامه خرید
            <ArrowLeft className="size-4.5" />
          </Link>
          <Link href="/track" className="btn btn-ghost h-12 px-6 text-[13px]">
            پیگیری سفارش
          </Link>
        </div>
      </div>

      {/* وضعیت سفارش */}
      <section className="mt-8">
        <div className="card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[15px] font-extrabold text-plum-950">وضعیت سفارش</h2>
            <span className={`chip ring-1 ${orderStatusStyle(order.status)}`}>
              {orderStatusLabel(order.status)}
            </span>
          </div>

          <ol className="mt-7 grid gap-4 sm:grid-cols-4">
            {timeline.map((step, index) => {
              const done = currentIndex >= index;
              return (
                <li key={step.key} className="relative flex flex-col items-center text-center">
                  {index < timeline.length - 1 && (
                    <span
                      className={`absolute right-1/2 top-5 hidden h-0.5 w-full translate-x-1/2 sm:block ${
                        currentIndex > index ? "bg-emerald-400" : "bg-plum-100"
                      }`}
                    />
                  )}
                  <span
                    className={`relative grid size-11 place-items-center rounded-full ring-4 transition ${
                      done ? "bg-emerald-500 text-white ring-emerald-100" : "bg-plum-100 text-plum-400 ring-plum-50"
                    }`}
                  >
                    <step.icon className="size-5" />
                  </span>
                  <p
                    className={`mt-3 text-[12.5px] font-bold ${
                      done ? "text-plum-900" : "text-plum-400"
                    }`}
                  >
                    {step.label}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_21rem]">
        <section className="card p-6">
          <h2 className="text-[15px] font-extrabold text-plum-950">کالاهای سفارش</h2>
          <div className="mt-4 divide-y divide-plum-100">
            {order.items.map((item) => (
              <div key={`${item.slug}-${item.shade ?? ""}`} className="flex items-center gap-4 py-4">
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={160}
                    height={160}
                    className="size-16 shrink-0 rounded-2xl object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/product/${item.slug}`}
                    className="text-[13.5px] font-extrabold text-plum-900 hover:text-brand-700"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-[11.5px] text-plum-500">
                    {item.brand} • {item.qty.toLocaleString("fa-IR")} عدد
                    {item.shade ? ` • رنگ: ${item.shade}` : ""}
                  </p>
                </div>
                <p className="shrink-0 text-[13.5px] font-black text-plum-950">
                  {formatPrice(item.price * item.qty)}
                  <span className="ms-1 text-[10.5px] font-semibold text-plum-400">تومان</span>
                </p>
              </div>
            ))}
          </div>

          <dl className="mt-4 space-y-2 border-t border-plum-100 pt-4 text-[13px]">
            <div className="flex justify-between text-plum-600">
              <dt>جمع کالاها</dt>
              <dd className="font-bold text-plum-800">{formatPrice(order.subtotal)} تومان</dd>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <dt>تخفیف ({order.couponCode ?? ""})</dt>
                <dd className="font-bold">−{formatPrice(order.discount)} تومان</dd>
              </div>
            )}
            <div className="flex justify-between text-plum-600">
              <dt>هزینه ارسال</dt>
              <dd className="font-bold text-plum-800">
                {order.shipping === 0 ? "رایگان" : `${formatPrice(order.shipping)} تومان`}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-dashed border-plum-200 pt-3">
              <dt className="text-[14px] font-black text-plum-950">مبلغ کل</dt>
              <dd className="text-lg font-black text-brand-700">
                {formatPrice(order.total)} <span className="text-[11px]">تومان</span>
              </dd>
            </div>
          </dl>
        </section>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-[14px] font-extrabold text-plum-950">
              <PinIcon className="size-4.5 text-brand-600" />
              اطلاعات تحویل
            </h2>
            <dl className="mt-4 space-y-3 text-[12.5px] leading-6">
              <div>
                <dt className="font-bold text-plum-400">گیرنده</dt>
                <dd className="text-plum-800">{order.customerName}</dd>
              </div>
              <div>
                <dt className="font-bold text-plum-400">تلفن همراه</dt>
                <dd className="text-plum-800" dir="ltr">
                  {order.phone}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-plum-400">آدرس</dt>
                <dd className="text-plum-800">
                  {order.province}، {order.city}، {order.address}
                </dd>
              </div>
              {order.postalCode && (
                <div>
                  <dt className="font-bold text-plum-400">کد پستی</dt>
                  <dd className="text-plum-800" dir="ltr">
                    {order.postalCode}
                  </dd>
                </div>
              )}
              {order.note && (
                <div>
                  <dt className="font-bold text-plum-400">یادداشت شما</dt>
                  <dd className="text-plum-800">{order.note}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-[14px] font-extrabold text-plum-950">
              <CardIcon className="size-4.5 text-brand-600" />
              روش پرداخت
            </h2>
            <p className="mt-3 text-[12.5px] leading-6 text-plum-600">
              {order.paymentMethod === "cod"
                ? "پرداخت در محل — مبلغ سفارش هنگام تحویل دریافت می‌شود."
                : "پرداخت آنلاین از طریق درگاه امن بانکی (شبکه شتاب)."}
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-[11.5px] font-bold text-emerald-600">
              <ShieldIcon className="size-4" />
              ضمانت بازگشت کالا تا ۷ روز
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-[11.5px] font-bold text-plum-500">
              <ClockIcon className="size-4" />
              زمان تقریبی تحویل: ۲ تا ۴ روز کاری
            </p>
          </div>
        </aside>
      </div>

      <section className="mt-12">
        <h2 className="section-title text-center">پیشنهاد رُژان برای خرید بعدی</h2>
        <p className="mt-2 text-center text-[12.5px] text-plum-500">
          {formatNumber(suggestions.total)} محصول پرفروش دیگر در انتظار شماست
        </p>
        <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {suggestions.items.map((item) => (
            <ProductCard key={item.slug} product={toProductData(item)} />
          ))}
        </div>
      </section>
    </div>
  );
}
