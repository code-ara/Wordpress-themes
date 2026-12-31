"use client";

import { useState } from "react";
import Link from "next/link";
import { CreditCard, Banknote, CheckCircle2, Loader2, ShieldCheck, User, Phone, MapPin, FileText } from "lucide-react";
import GoldTicker from "@/components/GoldTicker";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { toFa } from "@/lib/shop";

export default function CheckoutPage() {
  const { items, total, clear } = useCart();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", city: "تهران", address: "", notes: "" });
  const [payMethod, setPayMethod] = useState<"online" | "cod">("online");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ orderId: number; total: number } | null>(null);

  const shipping = total >= 50_000_000 || total === 0 ? 0 : 150_000;
  const grand = total + shipping;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setError("لطفاً نام، شماره تماس و آدرس را کامل وارد کنید.");
      return;
    }
    if (!/^09\d{9}$/.test(form.phone.trim())) {
      setError("شماره موبایل معتبر وارد کنید (مثل ۰۹۱۲۳۴۵۶۷۸۹).");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.name,
          phone: form.phone,
          address: form.address,
          city: form.city,
          notes: form.notes,
          items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity, price: i.product.price })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطا در ثبت سفارش");
      setDone({ orderId: data.orderId, total: data.total });
      clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ثبت سفارش");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen">
        <GoldTicker />
        <Header search={search} setSearch={setSearch} />
        <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
          <span className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-14 w-14 text-emerald-600" />
          </span>
          <h1 className="text-3xl font-black text-stone-900">سفارش شما با موفقیت ثبت شد!</h1>
          <p className="mt-3 leading-8 text-stone-500">
            شماره سفارش شما <span className="font-black text-amber-700">#{toFa(done.orderId)}</span> است.
            <br />
            مبلغ سفارش: <span className="font-black text-stone-800">{toFa(done.total)} تومان</span>
            <br />
            کارشناسان ما به‌زودی برای هماهنگی ارسال با شما تماس می‌گیرند.
          </p>
          <div className="mt-8 flex gap-3">
            <Link href="/#shop" className="rounded-full bg-stone-900 px-8 py-3.5 font-bold text-amber-50">ادامه خرید</Link>
            <Link href="/" className="rounded-full border border-stone-300 px-8 py-3.5 font-bold text-stone-700">بازگشت به خانه</Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen">
        <GoldTicker />
        <Header search={search} setSearch={setSearch} />
        <main className="mx-auto max-w-2xl px-4 py-24 text-center">
          <p className="text-lg font-extrabold text-stone-700">سبد خرید شما خالی است</p>
          <p className="mt-2 text-sm text-stone-400">ابتدا محصولی به سبد خرید اضافه کنید</p>
          <Link href="/#shop" className="mt-6 inline-block rounded-full bg-stone-900 px-8 py-3 font-bold text-amber-50">رفتن به فروشگاه</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const inputCls =
    "w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100";

  return (
    <div className="min-h-screen">
      <GoldTicker />
      <Header search={search} setSearch={setSearch} />

      <main className="mx-auto max-w-7xl px-4 py-10">
        <h1 className="mb-8 text-3xl font-black text-stone-900">تسویه حساب</h1>

        <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            {/* اطلاعات خریدار */}
            <section className="rounded-3xl border border-amber-900/10 bg-white p-6">
              <h2 className="mb-5 flex items-center gap-2 font-black text-stone-900">
                <User className="h-5 w-5 text-amber-600" /> اطلاعات خریدار
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-bold text-stone-700">نام و نام خانوادگی *</span>
                  <input value={form.name} onChange={set("name")} className={inputCls} placeholder="مثلاً سارا محمدی" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-bold text-stone-700">شماره موبایل *</span>
                  <input value={form.phone} onChange={set("phone")} className={inputCls} placeholder="09123456789" dir="ltr" style={{ textAlign: "right" }} />
                </label>
                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1 text-sm font-bold text-stone-700"><MapPin className="h-4 w-4" /> شهر</span>
                  <select value={form.city} onChange={set("city")} className={inputCls}>
                    {["تهران", "مشهد", "اصفهان", "شیراز", "تبریز", "کرج", "قم", "اهواز", "سایر شهرها"].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="block sm:col-span-1">
                  <span className="mb-1.5 block text-sm font-bold text-stone-700">آدرس کامل *</span>
                  <input value={form.address} onChange={set("address")} className={inputCls} placeholder="خیابان، پلاک، واحد…" />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 flex items-center gap-1 text-sm font-bold text-stone-700"><FileText className="h-4 w-4" /> توضیحات (اختیاری)</span>
                  <textarea value={form.notes} onChange={set("notes")} rows={3} className={inputCls} placeholder="مثلاً: جعبه کادویی، زمان تحویل…" />
                </label>
              </div>
            </section>

            {/* روش پرداخت */}
            <section className="rounded-3xl border border-amber-900/10 bg-white p-6">
              <h2 className="mb-5 flex items-center gap-2 font-black text-stone-900">
                <CreditCard className="h-5 w-5 text-amber-600" /> روش پرداخت
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPayMethod("online")}
                  className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-right transition ${payMethod === "online" ? "border-amber-500 bg-amber-50" : "border-stone-200 hover:border-amber-200"}`}
                >
                  <CreditCard className="h-8 w-8 text-amber-600" />
                  <span>
                    <span className="block font-extrabold text-stone-900">پرداخت آنلاین</span>
                    <span className="block text-[12px] text-stone-500">درگاه امن بانکی (زیبال / زرین‌پال)</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setPayMethod("cod")}
                  className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-right transition ${payMethod === "cod" ? "border-amber-500 bg-amber-50" : "border-stone-200 hover:border-amber-200"}`}
                >
                  <Banknote className="h-8 w-8 text-amber-600" />
                  <span>
                    <span className="block font-extrabold text-stone-900">پرداخت در محل</span>
                    <span className="block text-[12px] text-stone-500">تسویه هنگام تحویل کالا</span>
                  </span>
                </button>
              </div>
              <p className="mt-4 flex items-center gap-2 text-[12px] font-bold text-stone-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                اطلاعات پرداخت شما با رمزنگاری کامل محافظت می‌شود.
              </p>
            </section>

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">{error}</div>
            )}
          </div>

          {/* خلاصه */}
          <aside className="h-fit rounded-3xl border border-amber-900/10 bg-white p-6 lg:sticky lg:top-36">
            <h2 className="mb-4 font-black text-stone-900">خلاصه سفارش</h2>
            <ul className="mb-4 max-h-56 space-y-3 overflow-y-auto">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={product.image} alt={product.name} className="h-14 w-14 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="line-clamp-1 text-sm font-bold text-stone-800">{product.name}</div>
                    <div className="text-[12px] text-stone-400">تعداد: {toFa(quantity)}</div>
                  </div>
                  <div className="text-sm font-black">{toFa(product.price * quantity)}</div>
                </li>
              ))}
            </ul>
            <dl className="space-y-2.5 border-t border-dashed border-stone-200 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-stone-500">جمع محصولات</dt>
                <dd className="font-bold">{toFa(total)} تومان</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500">هزینه ارسال</dt>
                <dd className={`font-bold ${shipping === 0 ? "text-emerald-600" : ""}`}>{shipping === 0 ? "رایگان" : `${toFa(shipping)} تومان`}</dd>
              </div>
              <div className="flex justify-between border-t border-dashed border-stone-200 pt-3 text-base">
                <dt className="font-black">مبلغ نهایی</dt>
                <dd className="font-black text-amber-700">{toFa(grand)} تومان</dd>
              </div>
            </dl>
            <button
              type="submit"
              disabled={loading}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-l from-amber-500 to-amber-600 py-4 font-black text-white shadow-lg shadow-amber-500/30 transition hover:brightness-110 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShieldCheck className="h-5 w-5" />}
              {loading ? "در حال ثبت سفارش…" : payMethod === "online" ? "پرداخت و ثبت سفارش" : "ثبت سفارش"}
            </button>
            <p className="mt-3 text-center text-[12px] text-stone-400">
              با ثبت سفارش، قوانین خرید و گارانتی اصالت کالا را می‌پذیرید.
            </p>
          </aside>
        </form>
      </main>

      <Footer />
    </div>
  );
}
