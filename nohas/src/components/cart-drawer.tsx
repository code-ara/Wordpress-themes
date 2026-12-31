"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useShop } from "@/components/shop-provider";
import {
  FREE_SHIPPING_THRESHOLD,
  faNum,
  priceFa,
  toman,
} from "@/lib/format";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    subtotal,
    isCartOpen,
    setCartOpen,
    removeFromCart,
    updateQty,
    couponCode,
    discountAmount,
    discountPercent,
    applyCoupon,
    removeCoupon,
    baseShipping,
  } = useShop();

  const [codeInput, setCodeInput] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(codeInput);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCodeInput("");
  };

  return (
    <>
      <div
        aria-hidden={!isCartOpen}
        onClick={() => setCartOpen(false)}
        className={`fixed inset-0 z-[80] bg-night/65 transition-opacity duration-300 ${
          isCartOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="سبد خرید"
        className={`fixed top-0 right-0 bottom-0 z-[90] flex w-full max-w-[450px] flex-col border-r border-ink bg-paper text-ink transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* سربرگ کشو */}
        <div className="flex items-center justify-between border-b border-ink bg-paper-2 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center bg-clay text-paper">
              <ShoppingBag className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <div>
              <h2 className="font-serif text-2xl font-bold leading-none">سبد خرید</h2>
              <p className="mt-1.5 text-xs text-ink-soft">
                {cartCount > 0 ? `${faNum(cartCount)} قطعه در انتظار سفره‌ی شما` : "سبد شما هنوز خالی است"}
              </p>
            </div>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            aria-label="بستن سبد خرید"
            className="flex h-10 w-10 items-center justify-center border border-ink bg-paper transition-colors hover:bg-ink hover:text-paper"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* نوار ارسال رایگان */}
        <div className="border-b border-ink/20 bg-paper px-6 py-4">
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium">
              <Truck className="h-4 w-4 text-clay" />
              {subtotal >= FREE_SHIPPING_THRESHOLD ? (
                <span className="font-bold text-sage-deep">
                  آفرین! ارسال سفارش شما رایگان شد
                </span>
              ) : (
                <span>
                  تا ارسال رایگان فقط{" "}
                  <strong className="text-clay">{toman(remainingForFree)}</strong> مانده
                </span>
              )}
            </span>
            <span className="font-bold text-ink-soft">{faNum(progress)}٪</span>
          </div>
          <div className="h-2.5 w-full border border-ink bg-paper-2 p-[1px]">
            <div
              className={`h-full transition-all duration-500 ${subtotal >= FREE_SHIPPING_THRESHOLD ? "bg-sage-deep" : "bg-clay"}`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-ink-soft">
            سقف ارسال رایگان: {toman(FREE_SHIPPING_THRESHOLD)} برای سراسر کشور
          </p>
        </div>

        {/* محتوای سبد */}
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-ink bg-paper-2">
              <ShoppingBag className="h-10 w-10 text-clay" strokeWidth={1.3} />
            </div>
            <h3 className="font-serif text-3xl font-bold">سفره هنوز چیده نشده</h3>
            <p className="mt-3 max-w-xs text-sm leading-7 text-ink-soft">
              از مس‌های چکش‌خورده اصفهان تا چاقوهای تیغه استاد؛ چند تکه خوب انتخاب کنید که سال‌ها کنار شما بماند.
            </p>
            <Link
              href="/shop"
              onClick={() => setCartOpen(false)}
              className="mt-7 inline-flex items-center gap-2 border border-ink bg-clay px-7 py-3.5 text-sm font-bold text-paper hard-shadow-sm transition-transform hover:-translate-y-0.5"
            >
              دیدن همه‌ی ۲۴ محصول
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <ul className="space-y-4">
                {cart.map((item) => (
                  <li
                    key={item.key}
                    className="flex gap-4 border border-ink/25 bg-paper-2/60 p-3"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="h-24 w-24 shrink-0 overflow-hidden border border-ink bg-paper"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="font-serif text-base font-bold leading-6 hover:text-clay"
                        >
                          {item.name}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`حذف ${item.name}`}
                          className="shrink-0 p-1 text-ink-soft transition-colors hover:text-clay"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {item.color && (
                        <p className="mt-0.5 text-[11px] text-ink-soft">رنگ دسته: {item.color}</p>
                      )}
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center border border-ink bg-paper">
                          <button
                            onClick={() => updateQty(item.key, item.qty + 1)}
                            aria-label="افزایش تعداد"
                            className="flex h-7 w-7 items-center justify-center hover:bg-paper-2"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold">{faNum(item.qty)}</span>
                          <button
                            onClick={() => updateQty(item.key, item.qty - 1)}
                            aria-label="کاهش تعداد"
                            className="flex h-7 w-7 items-center justify-center hover:bg-paper-2"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-xs font-extrabold text-clay">
                          {priceFa(item.price * item.qty)}{" "}
                          <span className="font-normal text-ink-soft">تومان</span>
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* کد تخفیف در کشو */}
              <div className="mt-6 border-t border-ink/20 pt-4">
                {couponCode ? (
                  <div className="flex items-center justify-between border border-sage-deep bg-sage/20 px-3 py-2.5 text-xs">
                    <span className="flex items-center gap-2 font-bold text-sage-deep">
                      <Check className="h-4 w-4" />
                      کد {couponCode} ({faNum(discountPercent)}٪ تخفیف)
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="font-bold text-clay underline underline-offset-4"
                    >
                      حذف
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="کد تخفیف (مثلاً NOHAS10)"
                      className="min-w-0 flex-1 border border-ink bg-paper px-3 py-2 text-xs outline-none placeholder:text-ink-soft/70 focus:border-clay"
                    />
                    <button
                      type="submit"
                      className="border border-ink bg-ink px-4 py-2 text-xs font-bold text-paper hover:bg-clay"
                    >
                      اعمال
                    </button>
                  </form>
                )}
                {couponMsg && !couponCode && (
                  <p className={`mt-2 text-xs ${couponMsg.ok ? "text-sage-deep" : "text-clay"}`}>
                    {couponMsg.text}
                  </p>
                )}
              </div>
            </div>

            {/* جمع و دکمه‌ها */}
            <div className="border-t border-ink bg-paper-2 px-6 py-5">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-ink-soft">
                  <span>جمع اقلام</span>
                  <span>{toman(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between font-bold text-sage-deep">
                    <span>تخفیف ({faNum(discountPercent)}٪)</span>
                    <span>− {toman(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-ink-soft">
                  <span>هزینه ارسال پایه</span>
                  <span>{baseShipping === 0 ? "رایگان" : toman(baseShipping)}</span>
                </div>
                <div className="flex justify-between border-t border-ink/25 pt-3 text-base font-extrabold">
                  <span>مبلغ قابل پرداخت</span>
                  <span className="text-clay">
                    {priceFa(subtotal - discountAmount + baseShipping)}{" "}
                    <span className="text-xs font-normal">تومان</span>
                  </span>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Link
                  href="/cart"
                  onClick={() => setCartOpen(false)}
                  className="border border-ink bg-paper py-3 text-center text-xs font-bold transition-colors hover:bg-paper-3"
                >
                  مشاهده سبد کامل
                </Link>
                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="border border-ink bg-clay py-3 text-center text-xs font-bold text-paper transition-colors hover:bg-clay-deep"
                >
                  ادامه جهت پرداخت
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
