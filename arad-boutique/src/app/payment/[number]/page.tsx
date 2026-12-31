import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CreditCard, Lock, ShieldCheck } from "lucide-react";
import { formatPrice, orderNumber, toFaDigits } from "@/lib/format";
import { getOrderByNumber } from "@/lib/orders";
import { cancelPaymentAction, payOrderAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "درگاه پرداخت اینترنتی" };

type Props = {
  params: Promise<{ number: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PaymentPage({ params, searchParams }: Props) {
  const { number } = await params;
  const sp = await searchParams;
  const key = typeof sp.key === "string" ? sp.key : "";
  const data = await getOrderByNumber(number);
  if (!data || data.order.orderKey !== key) notFound();
  const { order } = data;
  const num = orderNumber(order.id);
  if (order.status !== "pending" && order.status !== "failed") {
    redirect(`/order-received/${num}?key=${key}`);
  }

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
            <dd className="font-semibold">#{toFaDigits(num)}</dd>
          </div>
          <div className="flex justify-between py-4">
            <dt className="text-stone-500">پرداخت‌کننده</dt>
            <dd className="font-semibold">{order.customerName}</dd>
          </div>
          <div className="flex items-center justify-between py-4">
            <dt className="text-stone-500">مبلغ قابل پرداخت</dt>
            <dd className="text-xl font-black text-[#0b4f7a]">{formatPrice(order.total)}</dd>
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
          <form action={payOrderAction}>
            <input type="hidden" name="order" value={num} />
            <input type="hidden" name="key" value={key} />
            <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-4 text-[15px] font-bold text-white transition hover:bg-green-700">
              <Lock size={18} />
              پرداخت {formatPrice(order.total)}
            </button>
          </form>
          <form action={cancelPaymentAction}>
            <input type="hidden" name="order" value={num} />
            <input type="hidden" name="key" value={key} />
            <button className="w-full rounded-xl border border-stone-300 py-3 text-sm font-semibold text-stone-600 transition hover:bg-stone-50">
              انصراف از پرداخت
            </button>
          </form>
          <p className="flex items-center justify-center gap-1.5 pt-2 text-xs text-stone-500">
            <ShieldCheck size={14} className="text-green-600" />
            ارتباط شما با درگاه به‌صورت رمزنگاری‌شده برقرار است.
          </p>
        </div>
      </div>
    </div>
  );
}
