"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LayoutDashboard, Package, ShoppingBag, Plus, RefreshCw, ArrowRight, TrendingUp, AlertTriangle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { products as catalog } from "@/lib/catalog";
import { formatPrice, toFa } from "@/lib/format";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Order = { orderNumber: string; customerName: string; phone: string; city?: string; total: number; status: string; createdAt?: string; items?: any[] };

export default function AdminPage() {
  const [tab, setTab] = useState<"dash" | "orders" | "products" | "add">("dash");
  const [orders, setOrders] = useState<Order[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState("");
  const [newP, setNewP] = useState({ slug: "", name: "", price: "", comparePrice: "", categorySlug: "diagnostic", brandSlug: "zenith", stock: "20", image: "", shortDesc: "" });
  const [addMsg, setAddMsg] = useState("");

  const loadOrders = async () => {
    try {
      const r = await fetch("/api/orders");
      const j = await r.json();
      setOrders(j.orders ?? []);
    } catch {}
  };

  useEffect(() => { loadOrders(); }, []);

  const seed = async () => {
    setSeeding(true); setSeedMsg("در حال انتقال کاتالوگ به دیتابیس…");
    try {
      const r = await fetch("/api/seed", { method: "POST" });
      const j = await r.json();
      setSeedMsg(j.ok ? `✅ ${toFa(j.inserted)} کالا در دیتابیس ثبت شد` : "خطا: " + j.error);
    } catch { setSeedMsg("خطا در اتصال"); }
    setSeeding(false);
  };

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddMsg("در حال ثبت…");
    try {
      const r = await fetch("/api/products", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: newP.slug || newP.name.replace(/\s+/g, "-") + "-" + Date.now(),
          name: newP.name, price: Number(newP.price), comparePrice: newP.comparePrice ? Number(newP.comparePrice) : null,
          categorySlug: newP.categorySlug, brandSlug: newP.brandSlug, stock: Number(newP.stock),
          image: newP.image || catalog[0].image, shortDesc: newP.shortDesc, description: newP.shortDesc,
          isFeatured: true, isOnSale: !!newP.comparePrice,
        }),
      });
      const j = await r.json();
      setAddMsg(j.ok ? "✅ محصول ثبت شد و در فروشگاه نمایش داده می‌شود" : "خطا: " + j.error);
      if (j.ok) setNewP({ slug: "", name: "", price: "", comparePrice: "", categorySlug: "diagnostic", brandSlug: "zenith", stock: "20", image: "", shortDesc: "" });
    } catch { setAddMsg("خطا"); }
  };

  const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
  const lowStock = catalog.filter((p) => p.stock <= 10);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h1 className="font-black text-[22px] flex items-center gap-2"><LayoutDashboard size={22} className="text-teal-700" /> پنل مدیریت طب‌کالا</h1>
          <Link href="/" className="text-[13px] font-bold text-slate-500 flex items-center gap-1"><ArrowRight size={15} /> بازگشت به سایت</Link>
        </div>

        <div className="flex gap-2 mt-4 bg-white rounded-2xl border border-slate-100 p-1.5 w-fit text-[13px] font-bold overflow-x-auto">
          {[["dash", "داشبورد"], ["orders", `سفارش‌ها (${toFa(orders.length)})`], ["products", "محصولات"], ["add", "＋ محصول جدید"]].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k as typeof tab)} className={`px-5 py-2.5 rounded-xl whitespace-nowrap transition ${tab === k ? "bg-[#0b3b46] text-white" : "text-slate-500 hover:bg-slate-100"}`}>{l}</button>
          ))}
        </div>

        {tab === "dash" && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { t: "فروش کل (ثبت‌شده)", v: formatPrice(revenue), icon: TrendingUp, c: "bg-emerald-50 text-emerald-700" },
                { t: "سفارش‌ها", v: `${toFa(orders.length)} سفارش`, icon: ShoppingBag, c: "bg-blue-50 text-blue-700" },
                { t: "کالاهای کاتالوگ", v: `${toFa(catalog.length)} کالا`, icon: Package, c: "bg-violet-50 text-violet-700" },
                { t: "هشدار موجودی", v: `${toFa(lowStock.length)} کالا`, icon: AlertTriangle, c: "bg-amber-50 text-amber-700" },
              ].map((s) => (
                <div key={s.t} className="bg-white rounded-2xl border border-slate-100 p-5">
                  <span className={`w-11 h-11 rounded-xl grid place-items-center ${s.c}`}><s.icon size={20} /></span>
                  <p className="font-black text-[16px] mt-3">{s.v}</p>
                  <p className="text-[12px] text-slate-400 font-bold">{s.t}</p>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 p-6">
              <h3 className="font-black mb-2">☁️ اتصال کاتالوگ به دیتابیس (PostgreSQL)</h3>
              <p className="text-[13px] text-slate-500 leading-6">با یک کلیک، همه {toFa(catalog.length)} محصول، دسته‌بندی‌ها و مقالات وارد دیتابیس می‌شوند تا سفارش‌ها و محصولات جدید دائمی ذخیره شوند.</p>
              <div className="flex items-center gap-3 mt-3">
                <button onClick={seed} disabled={seeding} className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm disabled:opacity-60 flex items-center gap-2">
                  <RefreshCw size={16} className={seeding ? "animate-spin" : ""} /> {seeding ? "در حال انتقال…" : "انتقال به دیتابیس"}
                </button>
                {seedMsg && <span className="text-[13px] font-bold text-teal-700">{seedMsg}</span>}
              </div>
            </div>
            {lowStock.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                <p className="font-black text-amber-800 text-sm">⚠️ کالاهای کم‌موجود (کمتر از ۱۰ عدد):</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {lowStock.map((p) => <Link key={p.slug} href={`/product/${p.slug}`} className="text-[12px] font-bold bg-white border border-amber-200 rounded-full px-3 py-1.5">{p.name} — {toFa(p.stock)} عدد</Link>)}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "orders" && (
          <div className="mt-4 bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <div className="p-4 flex justify-between items-center border-b border-slate-100">
              <h3 className="font-black">آخرین سفارش‌ها</h3>
              <button onClick={loadOrders} className="text-[12.5px] font-bold text-teal-700 flex items-center gap-1"><RefreshCw size={14} /> به‌روزرسانی</button>
            </div>
            {orders.length === 0 ? (
              <p className="p-10 text-center text-slate-400 text-sm">هنوز سفارشی ثبت نشده — از <Link href="/shop" className="text-teal-700 font-bold underline">فروشگاه</Link> یک سفارش آزمایشی ثبت کنید.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-[13px] min-w-[640px]">
                  <thead><tr className="bg-slate-50 text-slate-500 text-[12px]">
                    <th className="p-3 text-right">شماره</th><th className="p-3 text-right">مشتری</th><th className="p-3 text-right">شهر</th><th className="p-3 text-right">مبلغ</th><th className="p-3 text-right">وضعیت</th>
                  </tr></thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.orderNumber} className="border-t border-slate-100">
                        <td className="p-3 font-black" dir="ltr">{o.orderNumber}</td>
                        <td className="p-3"><b>{o.customerName}</b><span className="block text-[11.5px] text-slate-400" dir="ltr">{o.phone}</span></td>
                        <td className="p-3">{o.city}</td>
                        <td className="p-3 font-black">{formatPrice(o.total)}</td>
                        <td className="p-3"><span className="bg-amber-100 text-amber-800 text-[11.5px] font-black px-2.5 py-1 rounded-full">در انتظار تایید</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === "products" && (
          <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {catalog.map((p) => (
              <div key={p.slug} className="bg-white rounded-2xl border border-slate-100 p-3 flex gap-3">
                <img src={p.image} alt="" className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0" />
                <div className="min-w-0">
                  <p className="font-bold text-[12.5px] line-clamp-1">{p.name}</p>
                  <p className="text-[12px] font-black text-teal-800 mt-1">{formatPrice(p.price)} <span className="text-slate-400 font-semibold">• موجودی: {toFa(p.stock)}</span></p>
                  <Link href={`/product/${p.slug}`} className="text-[11.5px] font-bold text-teal-600">مشاهده در سایت ←</Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "add" && (
          <form onSubmit={addProduct} className="mt-4 bg-white rounded-2xl border border-slate-100 p-6 grid sm:grid-cols-2 gap-3 max-w-3xl">
            <h3 className="font-black sm:col-span-2 flex items-center gap-2"><Plus size={18} /> افزودن محصول جدید</h3>
            <label className="block sm:col-span-2"><span className="text-[12.5px] font-bold">نام محصول *</span>
              <input required value={newP.name} onChange={(e) => setNewP({ ...newP, name: e.target.value })} className="mt-1.5 w-full h-12 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500" placeholder="مثلاً فشارسنج بازویی…" /></label>
            <label className="block"><span className="text-[12.5px] font-bold">قیمت (تومان) *</span>
              <input required value={newP.price} onChange={(e) => setNewP({ ...newP, price: e.target.value })} className="mt-1.5 w-full h-12 rounded-xl border px-3.5 text-sm" placeholder="2500000" dir="ltr" /></label>
            <label className="block"><span className="text-[12.5px] font-bold">قیمت قبل از تخفیف</span>
              <input value={newP.comparePrice} onChange={(e) => setNewP({ ...newP, comparePrice: e.target.value })} className="mt-1.5 w-full h-12 rounded-xl border px-3.5 text-sm" placeholder="3000000" dir="ltr" /></label>
            <label className="block"><span className="text-[12.5px] font-bold">دسته</span>
              <select value={newP.categorySlug} onChange={(e) => setNewP({ ...newP, categorySlug: e.target.value })} className="mt-1.5 w-full h-12 rounded-xl border px-3.5 text-sm bg-white">
                <option value="diagnostic">تشخیصی و معاینه</option><option value="home-care">مراقبت خانگی</option><option value="respiratory">تنفسی</option><option value="surgery">جراحی</option><option value="lab">آزمایشگاهی</option><option value="dental">دندانپزشکی</option><option value="consumables">مصرفی</option><option value="physio">فیزیوتراپی</option>
              </select></label>
            <label className="block"><span className="text-[12.5px] font-bold">موجودی</span>
              <input value={newP.stock} onChange={(e) => setNewP({ ...newP, stock: e.target.value })} className="mt-1.5 w-full h-12 rounded-xl border px-3.5 text-sm" dir="ltr" /></label>
            <label className="block sm:col-span-2"><span className="text-[12.5px] font-bold">لینک عکس</span>
              <input value={newP.image} onChange={(e) => setNewP({ ...newP, image: e.target.value })} className="mt-1.5 w-full h-12 rounded-xl border px-3.5 text-sm" placeholder="https://…" dir="ltr" /></label>
            <label className="block sm:col-span-2"><span className="text-[12.5px] font-bold">توضیح کوتاه</span>
              <input value={newP.shortDesc} onChange={(e) => setNewP({ ...newP, shortDesc: e.target.value })} className="mt-1.5 w-full h-12 rounded-xl border px-3.5 text-sm" /></label>
            <div className="sm:col-span-2 flex items-center gap-3">
              <button className="px-8 py-3.5 rounded-2xl bg-teal-600 text-white font-black text-sm">ثبت محصول</button>
              {addMsg && <span className="text-[13px] font-bold text-teal-700">{addMsg}</span>}
            </div>
          </form>
        )}
      </main>
      <Footer />
    </>
  );
}
