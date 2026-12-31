import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllProducts, getCategories } from "@/lib/queries";
import { ShopBrowser } from "@/components/shop/shop-browser";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "فروشگاه وسایل آشپزخانه — ۲۴ کالای دست‌ساز",
  description:
    "آرشیو کامل ۲۴ محصول فروشگاه نُحاس در ۶ دسته‌بندی ظروف مسی، سرامیک و سفال، سرو و پذیرایی، قهوه و چای، چاقو و ابزار و چوب گردو.",
};

export default async function ShopPage() {
  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);

  return (
    <div className="bg-paper">
      {/* سربرگ آرشیو */}
      <div className="border-b border-ink bg-paper-2 py-9 md:py-12">
        <div className="mx-auto max-w-[1360px] px-5 md:px-10">
          <p className="text-xs font-bold text-clay">خانه / فروشگاه نُحاس</p>
          <h1 className="mt-3 font-serif text-5xl font-bold leading-tight md:text-7xl">
            آرشیو فروشگاه
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-ink-soft md:text-base">
            ۲۴ کالای دست‌ساز در شش دسته‌بندی اصلی؛ همه با قیمت به تومان، ارسال بیمه‌شده به سراسر ایران و ۷ روز ضمانت بی‌قیدوشرط بازگشت.
          </p>
        </div>
      </div>

      <Suspense fallback={null}>
        <ShopBrowser
          products={products}
          categories={categories}
          initial={{ category: "", q: "", sort: "", maxPrice: "", onSale: "" }}
        />
      </Suspense>
    </div>
  );
}
