"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CircleCheck, CircleX, Clock, Wallet } from "lucide-react";
import { BANK_CARD, ORDER_STATUSES, paymentLabel } from "@/lib/constants";
import { formatDate, formatPrice, orderNumber, toFaDigits } from "@/lib/format";
import { getStaticOrderByNumber } from "@/lib/static-orders";
import { CheckoutSteps } from "./checkout-steps";
import { OrderDetails } from "./order-details";
import { PageHeader, StatusBadge } from "./ui";

export function StaticOrderReceivedView() {
  const sp = useSearchParams();
  const num = sp.get("order") ?? "";
  const key = sp.get("key") ?? "";
  const [data] = useState(() => getStaticOrderByNumber(num));

  if (!data || (key && data.order.orderKey !== key)) {
    return (
      <div className="container-x py-20 text-center">
        <h2 className="text-xl font-bold">سفارش یافت نشد</h2>
        <Link href="/shop" className="btn btn-dark mt-6">
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  const { order, items } = data;
  const displayNum = orderNumber(order.id);
  const status = ORDER_STATUSES[order.status] ?? { label: order.status, className: "bg-stone-200" };
  const payHref = `/payment/?order=${encodeURIComponent(displayNum)}&key=${encodeURIComponent(order.orderKey)}`;

  return (
    <>
      <PageHeader title="تکمیل سفارش" crumbs={[{ label: "خانه", href: "/" }, { label: "سفارش دریافت شد" }]} />
      <div className="container-x py-12">
        <CheckoutSteps current={2} />

        {order.status === "failed" ? (
          <div className="mb-8 flex flex-col items-center gap-4 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <CircleX size={52} className="text-red-600" />
            <h2 className="text-xl font-bold text-red-800">پرداخت ناموفق بود</h2>
            <p className="max-w-lg text-sm leading-7 text-red-700">
              متأسفانه پرداخت سفارش شما انجام نشد و سفارش در وضعیت «ناموفق» قرار گرفت.
            </p>
            <Link href={payHref} className="btn btn-dark">
              تلاش مجدد برای پرداخت
            </Link>
          </div>
        ) : order.status === "pending" ? (
          <div className="mb-8 flex flex-col items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
            <Clock size={52} className="text-amber-600" />
            <h2 className="text-xl font-bold text-amber-900">سفارش شما در انتظار پرداخت است</h2>
            <Link href={payHref} className="btn btn-dark">
              پرداخت سفارش
            </Link>
          </div>
        ) : (
          <div className="mb-8 flex flex-col items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
            <CircleCheck size={56} className="text-green-600" />
            <h2 className="text-xl font-bold text-green-900">سپاسگزاریم. سفارش شما دریافت شد.</h2>
            <p className="text-sm text-green-800">
              جزئیات سفارش به شماره موبایل {toFaDigits(order.phone)} پیامک خواهد شد.
            </p>
          </div>
        )}

        <ul className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 text-sm md:grid-cols-5">
          {[
            ["شماره سفارش", <span key="n" className="font-extrabold">#{toFaDigits(displayNum)}</span>],
            ["تاریخ", formatDate(order.createdAt)],
            ["مجموع", formatPrice(order.total)],
            ["روش پرداخت", paymentLabel(order.paymentMethod)],
            ["وضعیت", <StatusBadge key="s" label={status.label} className={status.className} />],
          ].map(([label, value], i) => (
            <li key={i} className="bg-white p-4">
              <span className="block text-xs text-stone-500">{label}</span>
              <span className="mt-1.5 block font-semibold">{value}</span>
            </li>
          ))}
        </ul>

        {order.paymentMethod === "card" && order.status === "on-hold" && (
          <div className="mb-8 rounded-2xl border border-brand-200 bg-brand-50 p-6">
            <h3 className="flex items-center gap-2 text-base font-bold">
              <Wallet size={20} className="text-brand-600" />
              اطلاعات کارت به کارت
            </h3>
            <p className="mt-2 text-sm leading-7 text-stone-700">
              لطفاً مبلغ <b>{formatPrice(order.total)}</b> را به شماره کارت زیر واریز کرده و تصویر رسید را همراه با شماره
              سفارش (#{toFaDigits(displayNum)}) ارسال کنید.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-6 rounded-xl bg-white p-4">
              <span className="text-xl font-black tracking-wider" dir="ltr">
                {BANK_CARD.number}
              </span>
              <span className="text-sm text-stone-600">
                به نام {BANK_CARD.owner} — {BANK_CARD.bank}
              </span>
            </div>
          </div>
        )}

        <OrderDetails order={order} items={items} />

        <div className="mt-8 text-center">
          <Link href={`/track/?order=${displayNum}&phone=${order.phone}`} className="text-sm font-semibold text-brand-700 hover:underline">
            پیگیری وضعیت این سفارش
          </Link>
        </div>
      </div>
    </>
  );
}
