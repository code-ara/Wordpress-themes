"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2, Minus, Plus, ShoppingBag, ArrowLeft, ShieldCheck, Truck } from "lucide-react";
import GoldTicker from "@/components/GoldTicker";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { toFa } from "@/lib/shop";

export default function CartPage() {
  const { items, total, setQty, remove, clear } = useCart();
  const [search, setSearch] = useState("");
  const shipping = total >= 50_000_000 || total === 0 ? 0 : 150_000;

  return (
    <div className="min-h-screen">
      <GoldTicker />
      <Header search={search} setSearch={setSearch} />

      <main className="mx-auto max-w-7xl px-4 py-10">
        <h1 className="mb-8 flex items-center gap-3 text-3xl font-black text-stone-900">
          <ShoppingBag className="h-8 w-8 text-amber-600" />
          سبد خرید شما
        </h1>

        {items.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-stone-300 bg-white py-24 text-center">
            <ShoppingBag className="mb-4 h-16 w-16 text-stone-200" />
            <p className="text-lg font-extrabold text-stone-700">سبد خرید شما خالی است</p>
            <p className="mt-1 text-sm text-stone-400">از فروشگاه، طلای موردعلاقه‌تان را انتخاب کنید</p>
            <Link href="/#shop" className="mt-6 rounded-full bg-stone-900 px-8 py-3 font-bold text-amber-50">
              رفتن به فروشگاه
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <div>
              <ul className="space-y-4">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="flex gap-4 rounded-3xl border border-amber-900/10 bg-white p-4">
                    <Link href={`/product/${product.id}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={product.image} alt={product.name} className="h-28 w-28 shrink-0 rounded-2xl object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/product/${product.id}`} className="font-extrabold text-stone-900 hover:text-amber-700">
                          {product.name}
                        </Link>
                        <button onClick={() => remove(product.id)} className="rounded-full p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600" aria-label="حذف">
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                      <div className="mt-1 text-[13px] text-stone-500">
                        وزن {toFa(product.weight)} گرم · {toFa(product.karat)} عیار · اجرت {toFa(product.makingCharge)}٪
                      </div>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                        <div className="flex items-center gap-2 rounded-full border border-stone-200 px-1.5 py-1">
                          <button onClick={() => setQty(product.id, quantity + 1)} className="rounded-full p-1 hover:bg-amber-50" aria-label="افزایش">
                            <Plus className="h-4 w-4" />
                          </button>
                          <span className="min-w-6 text-center font-black">{toFa(quantity)}</span>
                          <button onClick={() => setQty(product.id, quantity - 1)} className="rounded-full p-1 hover:bg-amber-50" aria-label="کاهش">
                            <Minus className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="text-lg font-black text-stone-900">
                          {toFa(product.price * quantity)} <span className="text-[12px] font-bold text-amber-700">تومان</span>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <button onClick={clear} className="mt-4 text-sm font-bold text-rose-600 hover:underline">
                خالی کردن سبد خرید
              </button>
            </div>

            <aside className="h-fit rounded-3xl border border-amber-900/10 bg-white p-6 lg:sticky lg:top-36">
              <h2 className="mb-4 font-black text-stone-900">خلاصه سفارش</h2>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-stone-500">جمع محصولات</dt>
                  <dd className="font-bold">{toFa(total)} تومان</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">هزینه ارسال</dt>
                  <dd className={`font-bold ${shipping === 0 ? "text-emerald-600" : ""}`}>
                    {shipping === 0 ? "رایگان" : `${toFa(shipping)} تومان`}
                  </dd>
                </div>
                {shipping > 0 && (
                  <p className="rounded-xl bg-amber-50 px-3 py-2 text-[12px] font-bold text-amber-800">
                    برای ارسال رایگان، {toFa(50_000_000 - total)} تومان دیگر خرید کنید
                  </p>
                )}
                <div className="flex justify-between border-t border-dashed border-stone-200 pt-3 text-base">
                  <dt className="font-black">مبلغ قابل پرداخت</dt>
                  <dd className="font-black text-amber-700">{toFa(total + shipping)} تومان</dd>
                </div>
              </dl>
              <Link
                href="/checkout"
                className="mt-5 flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-amber-500 to-amber-600 py-4 font-black text-white shadow-lg shadow-amber-500/30 transition hover:brightness-110"
              >
                ادامه و تسویه حساب
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div className="mt-4 space-y-2 text-[12px] font-bold text-stone-500">
                <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> پرداخت امن از طریق درگاه بانکی</span>
                <span className="flex items-center gap-2"><Truck className="h-4 w-4 text-emerald-600" /> ارسال بیمه‌شده در جعبه ضدسرقت</span>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
