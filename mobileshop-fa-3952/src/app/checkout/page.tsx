"use client";
import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, Banknote, Truck, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/data";
import CartDrawer from "@/components/CartDrawer";

export default function CheckoutPage() {
  const { items, total, clear } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", city: "تهران", address: "", payment: "online" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<any>(null);
  const [error, setError] = useState("");

  const shipping = total >= 500000 || total === 0 ? 0 : 49000;
  const grand = total + shipping;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) { setError("لطفاً همه فیلدهای ستاره‌دار را پر کنید."); return; }
    if (!/^09\d{9}$/.test(form.phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))))) { setError("شماره موبایل معتبر وارد کنید (مثل 09123456789)"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName: form.name, phone: form.phone, city: form.city, address: form.address, paymentMethod: form.payment, total: grand, items }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطا در ثبت سفارش");
      setDone(data);
      clear();
    } catch (err: any) {
      setError(err.message || "خطای شبکه");
    } finally { setLoading(false); }
  };

  if (done) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <CheckCircle2 size={72} className="mx-auto text-emerald-500" />
        <h1 className="text-2xl font-black mt-4">سفارش شما با موفقیت ثبت شد!</h1>
        <p className="text-slate-500 mt-2">کد سفارش: <span className="font-black text-slate-900">MS-{done.id}</span> — به زودی پیامک تایید برای شما ارسال می‌شود.</p>
        <div className="bg-white rounded-2xl border p-5 mt-6 text-right space-y-2 text-sm">
          <div className="flex justify-between"><span>نام گیرنده</span><b>{done.customerName}</b></div>
          <div className="flex justify-between"><span>مبلغ</span><b className="text-orange-600">{formatPrice(done.total)}</b></div>
          <div className="flex justify-between"><span>وضعیت</span><b>{done.status}</b></div>
          <div className="flex justify-between"><span>روش پرداخت</span><b>{done.paymentMethod === "cod" ? "پرداخت در محل" : "پرداخت آنلاین"}</b></div>
        </div>
        <Link href="/shop" className="inline-block mt-6 bg-orange-600 text-white px-8 py-3 rounded-xl font-bold">ادامه خرید</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="font-bold text-lg">سبد خرید شما خالی است</p>
        <Link href="/shop" className="inline-block mt-4 bg-orange-600 text-white px-8 py-3 rounded-xl font-bold">رفتن به فروشگاه</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <CartDrawer />
      <h1 className="text-2xl font-black">تسویه حساب</h1>
      <form onSubmit={submit} className="grid lg:grid-cols-3 gap-6 mt-6 items-start">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border p-5">
            <h3 className="font-black mb-4">اطلاعات تحویل</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">نام و نام خانوادگی *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="مثلاً علی رضایی" className="w-full border rounded-xl px-4 py-3 mt-1 text-sm outline-none focus:border-orange-400" />
              </div>
              <div>
                <label className="text-sm font-medium">شماره موبایل *</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="09123456789" className="w-full border rounded-xl px-4 py-3 mt-1 text-sm outline-none focus:border-orange-400" />
              </div>
              <div>
                <label className="text-sm font-medium">شهر</label>
                <select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full border rounded-xl px-4 py-3 mt-1 text-sm">
                  {["تهران", "مشهد", "اصفهان", "شیراز", "تبریز", "کرج", "قم", "اهواز", "سایر"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-medium">آدرس کامل *</label>
                <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="استان، شهر، خیابان، پلاک، واحد..." className="w-full border rounded-xl px-4 py-3 mt-1 text-sm h-24 outline-none focus:border-orange-400" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border p-5">
            <h3 className="font-black mb-4">روش پرداخت</h3>
            <div className="grid md:grid-cols-2 gap-3">
              <label className={`border rounded-2xl p-4 cursor-pointer flex gap-3 ${form.payment === "online" ? "border-orange-500 bg-orange-50" : ""}`}>
                <input type="radio" name="pay" checked={form.payment === "online"} onChange={() => setForm({ ...form, payment: "online" })} className="mt-1" />
                <div><div className="font-bold flex items-center gap-2"><CreditCard size={18} /> پرداخت آنلاین</div><div className="text-xs text-slate-500 mt-1">درگاه بانکی امن — همه کارت‌های شتاب</div></div>
              </label>
              <label className={`border rounded-2xl p-4 cursor-pointer flex gap-3 ${form.payment === "cod" ? "border-orange-500 bg-orange-50" : ""}`}>
                <input type="radio" name="pay" checked={form.payment === "cod"} onChange={() => setForm({ ...form, payment: "cod" })} className="mt-1" />
                <div><div className="font-bold flex items-center gap-2"><Banknote size={18} /> پرداخت در محل</div><div className="text-xs text-slate-500 mt-1">هنگام تحویل کالا پرداخت کنید</div></div>
              </label>
            </div>
          </div>

          <div className="bg-white rounded-2xl border p-5">
            <h3 className="font-black mb-3">روش ارسال</h3>
            <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-4 text-sm">
              <Truck className="text-orange-600" />
              <div><b>پیک موتوری (تهران) / پست پیشتاز (شهرستان)</b><div className="text-xs text-slate-500 mt-0.5">تحویل ۱ تا ۳ روز کاری — {shipping === 0 ? "رایگان" : formatPrice(shipping)}</div></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border p-5 space-y-3 lg:sticky lg:top-32">
          <h3 className="font-black">خلاصه سفارش ({items.length} کالا)</h3>
          <div className="max-h-48 overflow-y-auto space-y-2">
            {items.map((i) => (
              <div key={i.id} className="flex gap-2 items-center text-sm">
                <img src={i.image} className="w-10 h-10 rounded-lg object-cover" alt="" />
                <span className="flex-1 line-clamp-1">{i.name}</span>
                <span className="font-bold">×{i.qty}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 space-y-2 text-sm">
            <div className="flex justify-between"><span>جمع کالاها</span><span>{formatPrice(total)}</span></div>
            <div className="flex justify-between"><span>ارسال</span><span>{shipping === 0 ? "رایگان" : formatPrice(shipping)}</span></div>
            <div className="flex justify-between font-black text-lg"><span>قابل پرداخت</span><span className="text-orange-600">{formatPrice(grand)}</span></div>
          </div>
          {error && <div className="bg-rose-50 text-rose-700 text-sm rounded-xl p-3">{error}</div>}
          <button disabled={loading} className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white py-3.5 rounded-xl font-black flex items-center justify-center gap-2">
            <ShieldCheck size={18} /> {loading ? "در حال ثبت سفارش..." : "ثبت نهایی سفارش"}
          </button>
          <div className="text-[11px] text-slate-400 text-center">با ثبت سفارش، قوانین فروشگاه را می‌پذیرید.</div>
        </div>
      </form>
    </div>
  );
}
