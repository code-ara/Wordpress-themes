"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag, Star, Scale, ShieldCheck, Truck, RotateCcw, Minus, Plus,
  ChevronLeft, BadgeCheck, PackageCheck,
} from "lucide-react";
import GoldTicker from "@/components/GoldTicker";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/db/schema";
import { categoryLabel, calcGoldPrice, toFa, toFaDecimal } from "@/lib/shop";

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { add, openCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [qty, setQty] = useState(1);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((all: Product[]) => {
        const found = all.find((p) => p.id === Number(id));
        setProduct(found ?? null);
        if (found) {
          setRelated(all.filter((p) => p.category === found.category && p.id !== found.id).slice(0, 3));
        }
      })
      .catch(() => {});
  }, [id]);

  const breakdown = useMemo(
    () => (product ? calcGoldPrice(product.weight, product.makingCharge) : null),
    [product]
  );

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col">
        <GoldTicker />
        <Header search={search} setSearch={setSearch} />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-amber-200 border-t-amber-600 mx-auto" />
            <p className="text-stone-500">در حال بارگذاری محصول…</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  return (
    <div className="min-h-screen">
      <GoldTicker />
      <Header search={search} setSearch={setSearch} />

      <main className="mx-auto max-w-7xl px-4 py-8">
        <nav className="mb-6 flex items-center gap-1.5 text-[13px] text-stone-500">
          <Link href="/" className="hover:text-amber-700">خانه</Link>
          <ChevronLeft className="h-3.5 w-3.5" />
          <Link href="/#shop" className="hover:text-amber-700">فروشگاه</Link>
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="font-bold text-stone-800">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* تصویر */}
          <div className="relative overflow-hidden rounded-[2rem] border border-amber-900/10 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.image} alt={product.name} className="aspect-[4/3] w-full object-cover" />
            {discount > 0 && (
              <span className="absolute top-4 left-4 rounded-full bg-rose-600 px-3 py-1.5 text-sm font-black text-white">
                {toFa(discount)}٪ تخفیف
              </span>
            )}
            <span className="absolute top-4 right-4 rounded-full bg-white/90 px-3 py-1.5 text-[12px] font-bold text-stone-700 backdrop-blur">
              {categoryLabel(product.category)}
            </span>
          </div>

          {/* اطلاعات */}
          <div>
            <div className="mb-2 flex items-center gap-3 text-[13px]">
              <span className="flex items-center gap-1 font-bold text-amber-600">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {toFaDecimal(product.rating, 1)} از ۵
              </span>
              <span className="flex items-center gap-1 text-emerald-600 font-bold">
                <PackageCheck className="h-4 w-4" />
                {product.stock > 0 ? `موجود — ${toFa(product.stock)} عدد` : "ناموجود"}
              </span>
            </div>
            <h1 className="text-3xl font-black text-stone-900">{product.name}</h1>
            <p className="mt-4 leading-8 text-stone-600">{product.description}</p>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { l: "وزن", v: `${toFaDecimal(product.weight)} گرم` },
                { l: "عیار", v: `${toFa(product.karat)} عیار` },
                { l: "اجرت ساخت", v: `${toFa(product.makingCharge)}٪` },
              ].map((s) => (
                <div key={s.l} className="rounded-2xl border border-amber-900/10 bg-white p-4 text-center">
                  <div className="text-lg font-black text-stone-900">{s.v}</div>
                  <div className="mt-0.5 flex items-center justify-center gap-1 text-[12px] text-stone-500">
                    <Scale className="h-3.5 w-3.5" /> {s.l}
                  </div>
                </div>
              ))}
            </div>

            {/* جدول قیمت */}
            {breakdown && (
              <div className="mt-6 rounded-3xl border border-amber-900/10 bg-white p-5">
                <h3 className="mb-3 font-black text-stone-900">جزئیات قیمت</h3>
                <dl className="space-y-2.5 text-sm">
                  {[
                    { l: "قیمت طلای خام", v: breakdown.base },
                    { l: "اجرت ساخت", v: breakdown.making },
                    { l: "سود فروشنده (۷٪)", v: breakdown.profit },
                    { l: "مالیات (۹٪)", v: breakdown.tax },
                  ].map((r) => (
                    <div key={r.l} className="flex justify-between border-b border-dashed border-stone-200 pb-2">
                      <dt className="text-stone-500">{r.l}</dt>
                      <dd className="font-bold">{toFa(r.v)} تومان</dd>
                    </div>
                  ))}
                  <div className="flex justify-between pt-1">
                    <dt className="font-black">قیمت نهایی</dt>
                    <dd className="text-xl font-black text-amber-700">{toFa(product.price)} تومان</dd>
                  </div>
                </dl>
                {product.oldPrice && (
                  <div className="mt-1 text-left text-sm text-stone-400 line-through">{toFa(product.oldPrice)} تومان</div>
                )}
              </div>
            )}

            {/* خرید */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 rounded-full border border-stone-200 bg-white px-2 py-1.5">
                <button onClick={() => setQty(Math.min(qty + 1, product.stock || 99))} className="rounded-full p-1.5 hover:bg-amber-50" aria-label="افزایش">
                  <Plus className="h-5 w-5" />
                </button>
                <span className="min-w-8 text-center text-lg font-black">{toFa(qty)}</span>
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="rounded-full p-1.5 hover:bg-amber-50" aria-label="کاهش">
                  <Minus className="h-5 w-5" />
                </button>
              </div>
              <button
                disabled={product.stock <= 0}
                onClick={() => {
                  add(product, qty);
                  openCart();
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-l from-amber-500 to-amber-600 py-4 font-black text-white shadow-lg shadow-amber-500/30 transition hover:brightness-110 disabled:bg-stone-300 disabled:shadow-none min-w-48"
              >
                <ShoppingBag className="h-5 w-5" />
                افزودن به سبد خرید — {toFa(product.price * qty)} تومان
              </button>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 text-center text-[12px] font-bold text-stone-600">
              <span className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-3 border border-amber-900/10">
                <ShieldCheck className="h-5 w-5 text-amber-600" /> گارانتی اصالت
              </span>
              <span className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-3 border border-amber-900/10">
                <Truck className="h-5 w-5 text-amber-600" /> ارسال بیمه‌شده
              </span>
              <span className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-3 border border-amber-900/10">
                <RotateCcw className="h-5 w-5 text-amber-600" /> ۷ روز بازگشت
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-[13px] font-bold text-emerald-700">
              <BadgeCheck className="h-5 w-5 shrink-0" />
              این محصول دارای فاکتور رسمی و انگ طلاسازی است و همراه با جعبه کادویی ارسال می‌شود.
            </div>
          </div>
        </div>

        {/* محصولات مرتبط */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-2xl font-black text-stone-900">محصولات مرتبط</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
