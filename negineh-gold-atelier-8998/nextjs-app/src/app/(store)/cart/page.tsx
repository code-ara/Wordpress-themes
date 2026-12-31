"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-context";
import { formatToman, formatWeight, toFaDigits } from "@/lib/format";
import { shippingFor } from "@/lib/pricing";

export default function CartPage() {
  const { items, subtotal, count, goldWeight, updateQty, removeItem, clear } = useCart();
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  return (
    <div className="container-shop py-10">
      <nav className="mb-6 flex items-center gap-2 text-[12px] text-ink-soft/70">
        <Link href="/" className="hover:text-gold-600">
          خانه
        </Link>
        <span>/</span>
        <span className="font-bold text-ink">سبد خرید</span>
      </nav>

      <h1 className="section-title">سبد خرید شما</h1>

      {items.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl">🛒</div>
          <h2 className="mt-4 text-xl font-black">سبد خرید خالی است</h2>
          <p className="mt-2 text-sm text-ink-soft/80">
            از ویترین فروشگاه، قطعه‌ی مورد علاقه‌ی خود را انتخاب کنید.
          </p>
          <Link href="/shop" className="btn btn-gold mt-6">
            رفتن به فروشگاه
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="card overflow-hidden">
            <div className="hidden bg-cream px-5 py-3 text-[12px] font-black text-ink-soft sm:grid sm:grid-cols-[1fr_120px_150px_130px]">
              <span>محصول</span>
              <span className="text-center">قیمت واحد</span>
              <span className="text-center">تعداد</span>
              <span className="text-center">جمع</span>
            </div>
            <div className="divide-y divide-cream-dark">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid gap-3 p-4 sm:grid-cols-[1fr_120px_150px_130px] sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-20 w-20 rounded-xl object-cover"
                    />
                    <div>
                      <Link
                        href={`/product/${item.slug}`}
                        className="text-[14px] font-black text-ink hover:text-gold-600"
                      >
                        {item.title}
                      </Link>
                      <div className="mt-1 text-[12px] text-ink-soft/70">
                        {toFaDigits(item.karat)} عیار · {formatWeight(item.weight)}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="mt-2 text-[12px] font-bold text-rose-600 hover:underline"
                      >
                        حذف از سبد
                      </button>
                    </div>
                  </div>
                  <div className="text-center text-[13px] font-bold text-gold-700 sm:text-[14px]">
                    {formatToman(item.price)}
                    <span className="text-[11px] text-ink-soft/60"> تومان</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 rounded-xl border border-cream-dark p-1">
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, item.qty + 1)}
                      className="grid h-8 w-8 place-items-center rounded-lg bg-cream font-black"
                    >
                      +
                    </button>
                    <span className="w-8 text-center font-black">{toFaDigits(item.qty)}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, item.qty - 1)}
                      className="grid h-8 w-8 place-items-center rounded-lg bg-cream font-black"
                    >
                      −
                    </button>
                  </div>
                  <div className="text-center text-[14px] font-black text-ink">
                    {formatToman(item.price * item.qty)}
                    <span className="text-[11px] text-ink-soft/60"> تومان</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-dark bg-cream px-5 py-3">
              <button type="button" onClick={clear} className="btn btn-outline !py-2 !text-[13px]">
                خالی کردن سبد
              </button>
              <Link href="/shop" className="text-[13px] font-bold link-gold">
                ادامه‌ی خرید از فروشگاه →
              </Link>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="widget">
              <div className="widget-title"> جمع سفارش </div>
              <ul className="space-y-2.5 text-[13px]">
                <li className="flex items-center justify-between">
                  <span className="text-ink-soft">تعداد اقلام</span>
                  <span className="font-bold">{toFaDigits(count)} عدد</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-ink-soft">وزن کل طلا</span>
                  <span className="font-bold">{formatWeight(goldWeight)}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-ink-soft">جمع کالاها</span>
                  <span className="font-bold">{formatToman(subtotal)} تومان</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-ink-soft">هزینه‌ی ارسال</span>
                  <span className="font-bold">
                    {shipping === 0 ? "رایگان 🎉" : `${formatToman(shipping)} تومان`}
                  </span>
                </li>
                <li className="flex items-center justify-between border-t border-dashed border-cream-dark pt-2 text-[15px] font-black text-gold-700">
                  <span>مبلغ قابل پرداخت</span>
                  <span>{formatToman(total)} تومان</span>
                </li>
              </ul>
              <Link href="/checkout" className="btn btn-gold mt-5 w-full">
                ادامه‌ی فرآیند خرید
              </Link>
              <p className="mt-3 text-[11px] leading-6 text-ink-soft/70">
                ارسال برای سفارش‌های بالای {formatToman(80_000_000)} تومان رایگان است. قیمت‌ها در
                مرحله‌ی پرداخت بر اساس آخرین نرخ طلا بازنگری می‌شوند.
              </p>
            </div>

            <div className="widget">
              <div className="widget-title">💡 نکته‌ی خرید</div>
              <p className="text-[12px] leading-7 text-ink-soft/90">
                برای سفارش‌های بالای ۵۰ گرم یا ساخت سفارشی، با شماره‌ی ۰۲۱-۵۵۶۶۷۷۸۸ تماس بگیرید تا
                نرخ اجرت ویژه برای شما اعمال شود.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
