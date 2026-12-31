"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2, Minus, Plus, Tag, ArrowLeft, ShoppingBag } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/components/CartContext";
import { formatPrice, toFa } from "@/lib/format";
import { products } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";

export default function CartPage() {
  const { items, setQty, remove, subtotal, savings, clear } = useCart();
  const [coupon, setCoupon] = useState("");
  const [disc, setDisc] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");
  const shipping = subtotal === 0 ? 0 : subtotal >= 2000000 ? 0 : 85000;

  const applyCoupon = () => {
    const c = coupon.trim().toUpperCase();
    if (c === "TEBKALA10") { setDisc(Math.round(subtotal * 0.1)); setCouponMsg("کد ۱۰٪ اعمال شد 🎉"); }
    else if (c === "SALAMAT15") { setDisc(Math.round(subtotal * 0.15)); setCouponMsg("کد ۱۵٪ اعمال شد 🎉"); }
    else { setDisc(0); setCouponMsg("کد معتبر نیست"); }
  };

  const suggested = products.filter((p) => !items.find((i) => i.slug === p.slug)).slice(0, 4);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <h1 className="font-black text-[22px] flex items-center gap-2"><ShoppingBag size={22} className="text-teal-700" /> سبد خرید <span className="text-sm font-bold text-slate-400">({toFa(items.length)} قلم)</span></h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 p-14 text-center mt-4">
            <p className="text-5xl">🛒</p>
            <p className="font-black text-lg mt-4">سبد خرید شما خالی است</p>
            <Link href="/shop" className="inline-block mt-4 px-8 py-3 rounded-2xl bg-teal-600 text-white font-black text-sm">مشاهده فروشگاه</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-4 mt-4">
            <div className="lg:col-span-2 space-y-3">
              {items.map((i) => (
                <div key={i.slug} className="bg-white rounded-2xl border border-slate-100 p-4 flex gap-4">
                  <Link href={`/product/${i.slug}`}><img src={i.image} alt={i.name} className="w-24 h-24 md:w-28 md:h-28 rounded-2xl object-cover bg-slate-100" /></Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${i.slug}`} className="font-bold text-[14px] leading-6 line-clamp-2 hover:text-teal-700">{i.name}</Link>
                    <p className="text-[12px] text-slate-400 mt-1">{i.brandName}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                      <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
                        <button onClick={() => setQty(i.slug, i.qty + 1)} className="w-8 h-8 grid place-items-center rounded-lg bg-white shadow-sm"><Plus size={14} /></button>
                        <span className="w-8 text-center font-black text-sm">{toFa(i.qty)}</span>
                        <button onClick={() => setQty(i.slug, i.qty - 1)} className="w-8 h-8 grid place-items-center rounded-lg bg-white shadow-sm"><Minus size={14} /></button>
                      </div>
                      <p className="font-black">{formatPrice(i.price * i.qty)}</p>
                    </div>
                  </div>
                  <button onClick={() => remove(i.slug)} className="self-start p-2 text-slate-300 hover:text-rose-600"><Trash2 size={18} /></button>
                </div>
              ))}
              <button onClick={clear} className="text-[12.5px] font-bold text-rose-600 hover:underline">خالی کردن سبد 🗑</button>
            </div>

            <div className="h-fit lg:sticky lg:top-36 space-y-3">
              <div className="bg-white rounded-2xl border border-slate-100 p-5">
                <p className="font-black text-sm mb-3 flex items-center gap-1.5"><Tag size={15} /> کد تخفیف</p>
                <div className="flex gap-2">
                  <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="TEBKALA10" className="flex-1 h-11 rounded-xl bg-slate-100 px-3 text-sm font-bold outline-none focus:ring-2 ring-teal-400" dir="ltr" />
                  <button onClick={applyCoupon} className="px-5 h-11 rounded-xl bg-slate-900 text-white text-[13px] font-black">اعمال</button>
                </div>
                {couponMsg && <p className="text-[12px] font-bold text-teal-700 mt-2">{couponMsg}</p>}
                <p className="text-[11.5px] text-slate-400 mt-2">کد <b dir="ltr">TEBKALA10</b> برای ۱۰٪ تخفیف اولین خرید</p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-2.5 text-[13.5px] font-semibold">
                <p className="flex justify-between"><span className="text-slate-500">جمع کالاها</span><b>{formatPrice(subtotal)}</b></p>
                {savings > 0 && <p className="flex justify-between text-emerald-700"><span>سود از تخفیف‌ها</span><b>{formatPrice(savings)}</b></p>}
                <p className="flex justify-between"><span className="text-slate-500">هزینه ارسال</span><b className={shipping === 0 ? "text-emerald-600" : ""}>{shipping === 0 ? "رایگان 🎉" : formatPrice(shipping)}</b></p>
                {disc > 0 && <p className="flex justify-between text-emerald-700"><span>تخفیف کد</span><b>− {formatPrice(disc)}</b></p>}
                <p className="flex justify-between font-black text-[16px] pt-2 border-t border-dashed"><span>مبلغ قابل پرداخت</span><span className="text-teal-800">{formatPrice(subtotal + shipping - disc)}</span></p>
                <Link href="/checkout" className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-[15px] transition">ادامه و تسویه حساب <ArrowLeft size={17} /></Link>
                <Link href="/shop" className="block text-center text-[13px] font-bold text-slate-500 hover:text-teal-700">بازگشت به فروشگاه</Link>
              </div>
            </div>
          </div>
        )}

        <section className="mt-10">
          <h2 className="font-black text-lg mb-3">شاید به این‌ها هم نیاز داشته باشید</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {suggested.map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
