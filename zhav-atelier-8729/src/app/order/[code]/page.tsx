import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyCode } from "@/components/copy-code";
import { IconArrowLeft, IconCheck, IconPackage } from "@/components/icons";
import { OrderSummary, OrderTimeline, StatusBadge } from "@/components/order-summary";
import { getOrderByCode } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "رسید سفارش" };

export default async function OrderPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const result = await getOrderByCode(decodeURIComponent(code).toUpperCase());
  if (!result) notFound();
  const { order, items } = result;

  return (
    <div className="container-shop max-w-4xl py-12">
      <div className="text-center">
        <span className="mx-auto flex h-20 w-20 animate-pop items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-500/30">
          <IconCheck className="h-10 w-10" />
        </span>
        <h1 className="mt-6 text-3xl font-black tracking-tight">سفارش شما با موفقیت ثبت شد!</h1>
        <p className="mt-3 text-sm leading-7 text-ink-500">
          {order.paymentMethod === "online"
            ? "پرداخت آنلاین (نسخهٔ نمایشی) با موفقیت شبیه‌سازی شد و سفارش در حال آماده‌سازی است."
            : "سفارش ثبت شد؛ مبلغ را هنگام تحویل کالا پرداخت کنید."}
          <br />
          کد پیگیری زیر را نگه دارید:
        </p>
        <div className="mt-4 flex justify-center">
          <CopyCode code={order.code} />
        </div>
        <div className="mt-4">
          <StatusBadge status={order.status} />
        </div>
      </div>

      <div className="card mt-10 p-6 sm:p-8">
        <h2 className="mb-6 flex items-center gap-2 font-extrabold">
          <IconPackage className="h-5 w-5 text-blush-600" />
          وضعیت سفارش
        </h2>
        <OrderTimeline status={order.status} paymentMethod={order.paymentMethod} />
      </div>

      <div className="mt-6">
        <OrderSummary order={order} items={items} />
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={`/track?code=${order.code}`} className="btn-dark">
          پیگیری سفارش
        </Link>
        <Link href="/shop" className="btn-outline">
          بازگشت به فروشگاه
          <IconArrowLeft className="h-4.5 w-4.5" />
        </Link>
      </div>
    </div>
  );
}