"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, PackageCheck, Sparkles } from "lucide-react";
import type { OrderView } from "@/lib/queries";
import { faNum, formatJalaliDate, priceFa } from "@/lib/format";
import { IS_STATIC, apiUrl } from "@/lib/paths";
import { getLocalOrder } from "@/lib/local-orders";
import { CopyButton } from "@/components/checkout/copy-button";

export function SuccessView() {
  const sp = useSearchParams();
  const orderNumber = (sp.get("order") ?? "").trim();
  const [order, setOrder] = useState<OrderView | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    if (!orderNumber) {
      setOrder(null);
      return;
    }
    const local = getLocalOrder(orderNumber);
    if (IS_STATIC) {
      setOrder(local);
      return;
    }
    (async () => {
      try {
        const res = await fetch(apiUrl("/api/orders/track"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderNumber }),
        });
        const data = (await res.json()) as { order?: OrderView };
        if (!cancelled) setOrder(res.ok && data.order ? data.order : local);
      } catch {
        if (!cancelled) setOrder(local);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderNumber]);

  if (order === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="font-serif text-3xl text-ink-soft">در حال دریافت اطلاعات سفارش...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <PackageCheck className="mx-auto h-16 w-16 text-sage-deep" strokeWidth={1.2} />
        <h1 className="mt-6 font-serif text-4xl font-bold">سفارشی برای نمایش در این آدرس پیدا نشد</h1>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-8 text-ink-soft">
          اگر همین الان خرید کرده‌اید، می‌توانید از بخش پیگیری سفارش با شماره سفارشِ دریافتی وضعیت سفارش خود را ببینید.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/track" className="border border-ink bg-clay px-7 py-3.5 text-sm font-bold text-paper">
            صفحه پیگیری سفارش
          </Link>
          <Link href="/shop" className="border border-ink bg-paper px-7 py-3.5 text-sm font-bold">
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  const baseDate = new Date(order.createdAt);
  const fromDate = formatJalaliDate(new Date(baseDate.getTime() + 3 * 86400000));
  const toDate = formatJalaliDate(new Date(baseDate.getTime() + 6 * 86400000));

  return (
    <div className="bg-paper py-16 md:py-24">
      <div className="mx-auto max-w-4xl px-5">
        {/* کارت اصلی موفقیت */}
        <div className="border border-ink bg-paper p-8 text-center hard-shadow-clay md:p-14">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-ink bg-sage text-night hard-shadow-sm">
            <Check className="h-10 w-10" strokeWidth={3} />
          </div>

          <p className="mt-8 flex items-center justify-center gap-2 text-xs font-bold tracking-widest text-clay">
            <Sparkles className="h-4 w-4" />
            پرداخت با موفقیت انجام شد • سفارش در کارگاه ثبت شد
          </p>

          <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-ink md:text-6xl">
            سفره‌ی ما رنگ گرفت
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-ink-soft md:text-base md:leading-9">
            {order.customerName} عزیز، از اینکه به نُحاس اعتماد کردید سپاسگزاریم. استادکارهای کارگاه سفارش شما را می‌پیچند و زودتر از آنچه فکر می‌کنید در خانه‌ی شما است.
          </p>

          {/* شماره سفارش و کد پیگیری */}
          <div className="mx-auto mt-10 grid max-w-2xl gap-4 sm:grid-cols-2">
            <div className="border-2 border-dashed border-clay bg-clay/5 p-5">
              <p className="text-xs font-bold text-ink-soft">شماره سفارش شما</p>
              <p className="mt-2 font-serif text-3xl font-bold text-clay" dir="ltr">
                {faNum(order.orderNumber)}
              </p>
              <div className="mt-3 flex justify-center">
                <CopyButton text={order.orderNumber} />
              </div>
            </div>
            <div className="border border-ink bg-paper-2 p-5">
              <p className="text-xs font-bold text-ink-soft">کد رهگیری مرسوله</p>
              <p className="mt-2 text-lg font-extrabold tracking-wider text-ink" dir="ltr">
                {faNum(order.trackingCode)}
              </p>
              <div className="mt-3 flex justify-center">
                <CopyButton text={order.trackingCode} />
              </div>
            </div>
          </div>

          <p className="mt-8 text-xs font-medium text-sage-deep">
            وضعیت فعلی: {order.status} • بازه تحویل تخمینی: از {fromDate} تا {toDate}
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href={`/track?order=${encodeURIComponent(order.orderNumber)}`}
              className="border border-ink bg-clay px-7 py-4 text-xs font-bold text-paper hover:bg-ink"
            >
              پیگیری زنده سفارش
            </Link>
            <Link
              href="/shop"
              className="border border-ink bg-paper px-7 py-4 text-xs font-bold hover:bg-paper-2"
            >
              بازگشت به فروشگاه
            </Link>
          </div>
        </div>

        {/* جزئیات سفارش */}
        <div className="mt-10 border border-ink bg-paper-2 p-6 md:p-8">
          <h2 className="font-serif text-2xl font-bold">جزئیات سفارش و نشانی ارسال</h2>
          <div className="mt-5 grid gap-4 text-xs leading-7 text-ink-soft sm:grid-cols-2">
            <div>
              <p>
                <strong className="text-ink">نشانی:</strong> {order.province}، {order.city}، {order.address}
              </p>
              <p>
                <strong className="text-ink">کد پستی:</strong> {faNum(order.postalCode)}
              </p>
            </div>
            <div>
              <p>
                <strong className="text-ink">روش ارسال:</strong> {order.shippingLabel}
              </p>
              <p>
                <strong className="text-ink">تلفن تماس:</strong> {faNum(order.phone)}
              </p>
            </div>
          </div>

          <div className="mt-6 divide-y divide-ink/15 border border-ink bg-paper">
            {order.items.map((item, i) => (
              <div key={`${item.slug}-${i}`} className="flex items-center gap-4 p-4 text-xs sm:text-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt={item.name} className="h-16 w-16 border border-ink object-cover" />
                <div className="flex-1">
                  <Link href={`/product/${item.slug}`} className="font-serif text-lg font-bold hover:text-clay">
                    {item.name}
                  </Link>
                  <p className="text-xs text-ink-soft">
                    {faNum(item.qty)} عدد {item.color ? `• ${item.color}` : ""}
                  </p>
                </div>
                <span className="font-bold">{priceFa(item.price * item.qty)} تومان</span>
              </div>
            ))}
          </div>

          <div className="mt-5 mr-auto max-w-sm space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-ink-soft">جمع اقلام:</span>
              <span>{priceFa(order.subtotal)} تومان</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between font-bold text-sage-deep">
                <span>تخفیف:</span>
                <span>− {priceFa(order.discount)} تومان</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-ink-soft">ارسال:</span>
              <span>{order.shippingCost === 0 ? "رایگان" : `${priceFa(order.shippingCost)} تومان`}</span>
            </div>
            <div className="flex justify-between border-t border-ink pt-2 text-sm font-extrabold text-clay">
              <span>مبلغ پرداخت‌شده:</span>
              <span>{priceFa(order.total)} تومان</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
