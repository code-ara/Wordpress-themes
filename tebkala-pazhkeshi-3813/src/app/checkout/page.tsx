"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CreditCard, Banknote, Truck, ShieldCheck, CheckCircle2, Loader2, MapPin } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/components/CartContext";
import { formatPrice, toFa } from "@/lib/format";

const provinces = ["تهران", "البرز", "اصفهان", "فارس", "خراسان رضوی", "آذربایجان شرقی", "خوزستان", "گیلان", "مازندران", "کرمان", "یزد", "قم", "مرکزی", "هرمزگان", "سیستان و بلوچستان", "سایر"];

function CheckoutInner() {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const sp = useSearchParams();
  const done = sp.get("success");
  const orderNo = sp.get("order");

  const [form, setForm] = useState({ name: "", phone: "", email: "", province: "تهران", city: "", address: "", postal: "", notes: "" });
  const [pay, setPay] = useState<"online" | "card" | "cod">("online");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const shipping = useMemo(() => (subtotal >= 2000000 || subtotal === 0 ? 0 : 85000), [subtotal]);
  const total = subtotal + shipping;
  const set = (k: string, v: string) => setForm({ ...form, [k]: v });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address || !form.city) { setErr("نام، موبایل، شهر و آدرس الزامی است"); return; }
    if (!/^09\d{9}$/.test(form.phone.replace(/\s/g, ""))) { setErr("شماره موبایل معتبر نیست (مثل 09123456789)"); return; }
    if (items.length === 0) { setErr("سبد خرید خالی است"); return; }
    setErr(""); setLoading(true);
    try {
      const r = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.name, phone: form.phone, email: form.email,
          province: form.province, city: form.city, address: form.address,
          postalCode: form.postal, notes: form.notes,
          items: items.map((i) => ({ slug: i.slug, name: i.name, price: i.price, qty: i.qty, image: i.image })),
          subtotal, shipping, discount: 0, total, paymentMethod: pay,
        }),
      });
      const j = await r.json();
      clear();
      router.push(`/checkout?success=1&order=${j.order?.orderNumber ?? "TK-0000"}&total=${total}&pay=${pay}`);
    } catch {
      setErr("خطا در ثبت سفارش؛ دوباره تلاش کنید");
    } finally { setLoading(false); }
  };

  if (done) {
    return (
      <>
        <Header />
        <main className="mx-auto max-w-2xl px-4 py-12">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 md:p-10 text-center">
            <span className="w-20 h-20 rounded-full bg-emerald-100 grid place-items-center mx-auto"><CheckCircle2 size={40} className="text-emerald-600" /></span>
            <h1 className="font-black text-2xl mt-5">سفارش شما ثبت شد! 🎉</h1>
            <p className="text-slate-500 text-sm mt-2 leading-7">کارشناسان ما برای هماهنگی ارسال با شما تماس می‌گیرند.<br />کد پیگیری را نگه دارید.</p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl bg-slate-50 p-4"><p className="text-[12px] text-slate-400 font-bold">شماره سفارش</p><p className="font-black text-lg" dir="ltr">{orderNo}</p></div>
              <div className="rounded-2xl bg-slate-50 p-4"><p className="text-[12px] text-slate-400 font-bold">مبلغ</p><p className="font-black text-lg text-teal-800">{formatPrice(Number(sp.get("total") ?? 0))}</p></div>
            </div>
            <p className="mt-4 text-[13px] font-bold text-slate-500">روش پرداخت: {sp.get("pay") === "cod" ? "پرداخت در محل" : sp.get("pay") === "card" ? "کارت به کارت" : "پرداخت آنلاین"}</p>
            <div className="mt-6 flex gap-2 justify-center">
              <Link href="/shop" className="px-7 py-3 rounded-2xl bg-teal-600 text-white font-black text-sm">ادامه خرید</Link>
              <Link href="/track" className="px-7 py-3 rounded-2xl border-2 border-slate-200 font-black text-sm">پیگیری سفارش</Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <h1 className="font-black text-[22px]">تسویه حساب</h1>
        <p className="text-[13px] text-slate-400 mt-1 flex items-center gap-1.5"><ShieldCheck size={14} className="text-emerald-600" /> پرداخت امن • اطلاعات شما محرمانه می‌ماند</p>

        <form onSubmit={submit} className="grid lg:grid-cols-3 gap-4 mt-5">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-100 p-5 md:p-6">
              <h2 className="font-black flex items-center gap-2 mb-4"><MapPin size={18} className="text-teal-700" /> ۱. اطلاعات گیرنده</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block"><span className="text-[12.5px] font-bold">نام و نام خانوادگی *</span>
                  <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="مثلاً سارا محمدی" className="mt-1.5 w-full h-12 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500" /></label>
                <label className="block"><span className="text-[12.5px] font-bold">موبایل *</span>
                  <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="09123456789" className="mt-1.5 w-full h-12 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500" dir="ltr" /></label>
                <label className="block"><span className="text-[12.5px] font-bold">ایمیل (اختیاری)</span>
                  <input value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@mail.com" className="mt-1.5 w-full h-12 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500" dir="ltr" /></label>
                <label className="block"><span className="text-[12.5px] font-bold">استان</span>
                  <select value={form.province} onChange={(e) => set("province", e.target.value)} className="mt-1.5 w-full h-12 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500 bg-white">
                    {provinces.map((p) => <option key={p}>{p}</option>)}
                  </select></label>
                <label className="block"><span className="text-[12.5px] font-bold">شهر *</span>
                  <input value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="تهران" className="mt-1.5 w-full h-12 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500" /></label>
                <label className="block"><span className="text-[12.5px] font-bold">کدپستی</span>
                  <input value={form.postal} onChange={(e) => set("postal", e.target.value)} placeholder="۱۰ رقمی" className="mt-1.5 w-full h-12 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500" dir="ltr" /></label>
                <label className="block sm:col-span-2"><span className="text-[12.5px] font-bold">آدرس دقیق *</span>
                  <input value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="خیابان، کوچه، پلاک، واحد…" className="mt-1.5 w-full h-12 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500" /></label>
                <label className="block sm:col-span-2"><span className="text-[12.5px] font-bold">توضیحات سفارش</span>
                  <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} placeholder="مثلاً تماس قبل از ارسال، فاکتور رسمی…" className="mt-1.5 w-full rounded-xl border border-slate-200 p-3.5 text-sm outline-none focus:border-teal-500" /></label>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 p-5 md:p-6">
              <h2 className="font-black mb-4">۲. روش پرداخت</h2>
              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  { k: "online", icon: CreditCard, t: "درگاه آنلاین", d: "شتاب • امن" },
                  { k: "card", icon: Banknote, t: "کارت به کارت", d: "پس از تایید تماس" },
                  { k: "cod", icon: Truck, t: "پرداخت در محل", d: "فقط تهران" },
                ].map((m) => (
                  <button type="button" key={m.k} onClick={() => setPay(m.k as typeof pay)} className={`rounded-2xl border-2 p-4 text-center transition ${pay === m.k ? "border-teal-600 bg-teal-50" : "border-slate-100 hover:border-slate-300"}`}>
                    <m.icon size={22} className={`mx-auto ${pay === m.k ? "text-teal-700" : "text-slate-400"}`} />
                    <p className="font-black text-[13px] mt-2">{m.t}</p>
                    <p className="text-[11px] text-slate-400">{m.d}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="h-fit lg:sticky lg:top-36 bg-[#0b3b46] text-white rounded-3xl p-6">
            <h3 className="font-black">خلاصه سفارش ({toFa(items.length)} قلم)</h3>
            <div className="mt-3 space-y-2.5 max-h-56 overflow-y-auto text-[13px]">
              {items.map((i) => (
                <div key={i.slug} className="flex gap-2.5 items-center bg-white/10 rounded-xl p-2">
                  <img src={i.image} alt="" className="w-11 h-11 rounded-lg object-cover" />
                  <p className="flex-1 line-clamp-1 font-semibold">{i.name} <span className="text-teal-300">× {toFa(i.qty)}</span></p>
                  <b className="whitespace-nowrap">{formatPrice(i.price * i.qty)}</b>
                </div>
              ))}
              {items.length === 0 && <p className="text-teal-200 text-[13px]">سبد خالی است — <Link href="/shop" className="underline font-bold">رفتن به فروشگاه</Link></p>}
            </div>
            <div className="mt-4 space-y-2 text-[13.5px] border-t border-white/15 pt-4">
              <p className="flex justify-between"><span className="text-teal-200">جمع کالاها</span><b>{formatPrice(subtotal)}</b></p>
              <p className="flex justify-between"><span className="text-teal-200">ارسال</span><b>{shipping === 0 ? "رایگان 🎉" : formatPrice(shipping)}</b></p>
              <p className="flex justify-between font-black text-lg"><span>قابل پرداخت</span><span>{formatPrice(total)}</span></p>
            </div>
            {err && <p className="mt-3 text-[12.5px] font-bold bg-rose-500/20 border border-rose-400/40 rounded-xl p-2.5">{err}</p>}
            <button disabled={loading} className="mt-4 w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 font-black flex items-center justify-center gap-2 transition disabled:opacity-60">
              {loading ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
              {loading ? "در حال ثبت…" : `ثبت سفارش • ${formatPrice(total)}`}
            </button>
            <p className="text-[11px] text-teal-200/70 text-center mt-3">با ثبت سفارش، قوانین فروشگاه را می‌پذیرید</p>
          </div>
        </form>
      </main>
      <Footer />
    </>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center font-bold">در حال بارگذاری…</div>}>
      <CheckoutInner />
    </Suspense>
  );
}
