"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { CreditCard, Lock, ShieldCheck } from "lucide-react";
import { formatPrice, orderNumber, toFaDigits } from "@/lib/format";
import { getStaticOrderByNumber, updateStaticOrderStatus } from "@/lib/static-orders";

export function StaticPaymentView() {
  const router = useRouter();
  const sp = useSearchParams();
  const num = sp.get("order") ?? "";
  const key = sp.get("key") ?? "";
  const [order] = useState(() => getStaticOrderByNumber(num));

  if (!order || (key && order.order.orderKey !== key)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
        <h1 className="text-xl font-bold">سفارش یافت نشد</h1>
        <Link href="/shop" className="btn btn-dark mt-6">
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  const displayNum = orderNumber(order.order.id);
  const orderKey = order.order.orderKey;

  const pay = () => {
    updateStaticOrderStatus(displayNum, "processing");
    router.push(`/order-received/?order=${encodeURIComponent(displayNum)}&key=${encodeURIComponent(orderKey)}`);
  };

  const cancel = () => {
    updateStaticOrderStatus(displayNum, "failed");
    router.push(`/order-received/?order=${encodeURIComponent(displayNum)}&key=${encodeURIComponent(orderKey)}`);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-sky-50 to-stone-100 px-4 py-12">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="bg-linear-to-l from-[#0b4f7a] to-[#127bb8] p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs opacity-80">شبکه پرداخت الکترونیک شتاب</p>
              <h1 className="mt-1 text-xl font-bold">درگاه پرداخت اینترنتی</h1>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15">
              <CreditCard size={24} />
            </span>
          </div>
          <p className="mt-4 rounded-lg bg-white/10 px-3 py-2 text-xs">
            محیط آزمایشی (Sandbox) — هیچ مبلغی از حساب شما کسر نمی‌شود.
          </p>
        </div>

        <dl className="divide-y divide-stone-100 px-6 text-sm">
          <div className="flex justify-between py-4">
            <dt className="text-stone-500">پذیرنده</dt>
            <dd className="font-semibold">بوتیک مردانه آراد</dd>
          </div>
          <div className="flex justify-between py-4">
            <dt className="text-stone-500">شماره سفارش</dt>
            <dd className="font-semibold">#{toFaDigits(displayNum)}</dd>
          </div>
          <div className="flex justify-between py-4">
            <dt className="text-stone-500">پرداخت‌کننده</dt>
            <dd className="font-semibold">{order.order.customerName}</dd>
          </div>
          <div className="flex items-center justify-between py-4">
            <dt className="text-stone-500">مبلغ قابل پرداخت</dt>
            <dd className="text-xl font-black text-[#0b4f7a]">{formatPrice(order.order.total)}</dd>
          </div>
        </dl>

        <div className="mx-6 rounded-2xl bg-linear-to-l from-stone-800 to-stone-950 p-5 text-white shadow-inner">
          <p className="text-xs text-stone-400">شماره کارت</p>
          <p className="mt-2 text-lg font-bold tracking-[0.2em]" dir="ltr">
            6037 •••• •••• 5678
          </p>
          <div className="mt-4 flex justify-between text-xs text-stone-400">
            <span>CVV2: •••</span>
            <span>انقضا: ۰۸/۰۷</span>
          </div>
        </div>

        <div className="space-y-3 p-6">
          <button
            type="button"
            onClick={pay}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-4 text-[15px] font-bold text-white transition hover:bg-green-700"
          >
            <Lock size={18} />
            پرداخت {formatPrice(order.order.total)}
          </button>
          <button
            type="button"
            onClick={cancel}
            className="w-full rounded-xl border border-stone-300 py-3 text-sm font-semibold text-stone-600 transition hover:bg-stone-50"
          >
            انصراف از پرداخت
          </button>
          <p className="flex items-center justify-center gap-1.5 pt-2 text-xs text-stone-500">
            <ShieldCheck size={14} className="text-green-600" />
            ارتباط شما با درگاه به‌صورت رمزنگاری‌شده برقرار است.
          </p>
        </div>
      </div>
    </div>
  );
}
