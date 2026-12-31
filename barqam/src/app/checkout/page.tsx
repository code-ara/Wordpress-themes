import type { Metadata } from "next";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تکمیل فرآیند خرید",
  description: "ثبت اطلاعات تحویل‌گیرنده، انتخاب روش پرداخت و نهایی‌کردن سفارش لوازم خانگی.",
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const coupon = typeof sp.coupon === "string" ? sp.coupon : undefined;
  const install = sp.install === "1";
  return <CheckoutClient initialCoupon={coupon} initialInstall={install} />;
}
