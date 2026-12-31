import type { Metadata } from "next";
import { CartClient } from "@/components/CartClient";
import { getBestSellers } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "سبد خرید",
  description: "مشاهده و ویرایش سبد خرید، اعمال کد تخفیف و انتخاب خدمات نصب.",
};

export default async function CartPage() {
  const suggestions = await getBestSellers(4);
  return <CartClient suggestions={suggestions} />;
}
