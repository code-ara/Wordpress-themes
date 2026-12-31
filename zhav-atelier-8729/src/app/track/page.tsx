import type { Metadata } from "next";
import Link from "next/link";
import { IconPackage, IconSearch } from "@/components/icons";
import { OrderSummary, OrderTimeline, StatusBadge } from "@/components/order-summary";
import { getOrderByCode } from "@/lib/queries";
import { normalizeDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "پیگیری سفارش",
  description: "وضعیت سفارش خود را با کد پیگیری بوتیک ژاو ببینید.",
};

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const raw = typeof sp.code === "string" ? sp.code.trim() : "";
  const code = raw ? normalizeDigits(raw).toUpperCase() : "";
  const result = code ? await getOrderByCode(code) : null;

  return (
    <div className="container-shop max-w-4xl py-12">
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blush-50 text-blush-600">
          <IconPackage className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-3xl font-black tracking-tight">پیگیری سفارش</h1>
        <p className="mt-3 text-sm text-ink-500">
          کد پیگیری را که پس از ثبت سفارش دریافت کرده‌اید وارد کنید (مثل <span dir="ltr" className="font-bold text-ink-700">ZV-123456</span>).
        </p>
      </div>

      <form action="/track" method="get" className="mx-auto mt-7 flex max-w-md gap-2">
        <input
          name="code"
          defaultValue={raw}
          placeholder="ZV-123456"
          dir="ltr"
          aria-label="کد پیگیری سفارش"
          className="field text-left font-mono tracking-widest"
        />
        <button type="submit" className="btn-dark shrink-0 px-6">
          <IconSearch className="h-4.5 w-4.5" />
          پیگیری
        </button>
      </form>

      {code && !result && (
        <div className="mx-auto mt-8 max-w-md rounded-2xl bg-blush-50 p-5 text-center text-sm font-bold leading-7 text-blush-700">
          سفارشی با کد «{raw}» پیدا نشد.
          <br />
          <span className="font-medium">کد را بررسی کنید یا با پشتیبانی تماس بگیرید.</span>
        </div>
      )}

      {result && (
        <div className="mt-10 space-y-6">
          <div className="card p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-extrabold">
                وضعیت سفارش <span dir="ltr" className="font-mono text-blush-600">{result.order.code}</span>
              </h2>
              <StatusBadge status={result.order.status} />
            </div>
            <OrderTimeline status={result.order.status} paymentMethod={result.order.paymentMethod} />
          </div>
          <OrderSummary order={result.order} items={result.items} />
          <div className="text-center">
            <Link href="/shop" className="text-sm font-bold text-ink-500 transition-colors hover:text-blush-600">
              بازگشت به فروشگاه ←
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}