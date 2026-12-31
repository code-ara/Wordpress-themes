"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { LayoutDashboard, Package, ShoppingBag, Plus, Trash2, TrendingUp, DollarSign, Users, Eye, Store } from "lucide-react";
import { formatPrice, CATEGORIES } from "@/lib/data";

export default function AdminPage() {
  const [tab, setTab] = useState<"dash" | "products" | "orders" | "add">("dash");
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>(CATEGORIES);
  const [form, setForm] = useState({ name: "", brand: "", price: "", oldPrice: "", stock: "10", categoryId: "", image: "", description: "" });
  const [msg, setMsg] = useState("");

  const load = () => {
    fetch("/api/products").then((r) => r.json()).then((d) => { setProducts(d.products || []); if (d.categories?.length) setCats(d.categories); });
    fetch("/api/orders").then((r) => r.json()).then((d) => setOrders(Array.isArray(d) ? d : []));
  };
  useEffect(load, []);

  const totalSales = orders.reduce((s, o) => s + Number(o.total || 0), 0);
  const lowStock = products.filter((p) => p.stock <= 10);

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, price: Number(form.price), oldPrice: form.oldPrice ? Number(form.oldPrice) : null, stock: Number(form.stock), categoryId: form.categoryId ? Number(form.categoryId) : null }),
    });
    if (res.ok) { setMsg("محصول با موفقیت اضافه شد ✓"); setForm({ name: "", brand: "", price: "", oldPrice: "", stock: "10", categoryId: "", image: "", description: "" }); load(); }
    else setMsg("خطا در افزودن محصول");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-black flex items-center gap-2"><LayoutDashboard className="text-orange-600" /> پنل مدیریت فروشگاه <span className="text-xs bg-violet-100 text-violet-700 px-2 py-1 rounded-full font-bold">معادل ووکامرس</span></h1>
        <Link href="/" className="flex items-center gap-2 text-sm font-bold border px-4 py-2 rounded-xl hover:bg-slate-50"><Store size={16} /> مشاهده فروشگاه</Link>
      </div>

      <div className="grid lg:grid-cols-4 gap-6 items-start">
        <aside className="bg-white rounded-2xl border p-3 space-y-1 lg:sticky lg:top-32">
          {([
            ["dash", LayoutDashboard, "داشبورد"],
            ["products", Package, `محصولات (${products.length})`],
            ["orders", ShoppingBag, `سفارش‌ها (${orders.length})`],
            ["add", Plus, "افزودن محصول"],
          ] as const).map(([k, Icon, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold ${tab === k ? "bg-slate-900 text-white" : "hover:bg-slate-50"}`}>
              <Icon size={18} /> {l}
            </button>
          ))}
          <div className="bg-orange-50 rounded-xl p-3 text-xs leading-6 mt-3">
            <b>راهنما:</b> این پنل جایگزین وردپرس + ووکامرس است. محصولات را اضافه/مدیریت کنید و سفارش‌های مشتریان را ببینید.
          </div>
        </aside>

        <div className="lg:col-span-3">
          {tab === "dash" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { icon: DollarSign, l: "فروش کل", v: formatPrice(totalSales), c: "text-emerald-600 bg-emerald-50" },
                  { icon: ShoppingBag, l: "سفارش‌ها", v: String(orders.length), c: "text-blue-600 bg-blue-50" },
                  { icon: Package, l: "محصولات", v: String(products.length), c: "text-violet-600 bg-violet-50" },
                  { icon: Users, l: "بازدید امروز", v: "۱,۲۴۰", c: "text-orange-600 bg-orange-50" },
                ].map((s) => (
                  <div key={s.l} className="bg-white rounded-2xl border p-4">
                    <div className={`w-10 h-10 rounded-xl grid place-items-center ${s.c}`}><s.icon size={20} /></div>
                    <div className="font-black text-lg mt-3">{s.v}</div>
                    <div className="text-xs text-slate-500">{s.l}</div>
                  </div>
                ))}
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border p-5">
                  <h3 className="font-black mb-3 flex items-center gap-2"><TrendingUp size={18} className="text-orange-600" /> آخرین سفارش‌ها</h3>
                  {orders.slice(0, 4).map((o) => (
                    <div key={o.id} className="flex justify-between py-2 border-b last:border-0 text-sm">
                      <span>MS-{o.id} — {o.customerName}</span><b className="text-orange-600">{formatPrice(o.total)}</b>
                    </div>
                  ))}
                  {orders.length === 0 && <p className="text-sm text-slate-400">هنوز سفارشی ثبت نشده است.</p>}
                </div>
                <div className="bg-white rounded-2xl border p-5">
                  <h3 className="font-black mb-3">هشدار موجودی کم</h3>
                  {lowStock.slice(0, 5).map((p) => (
                    <div key={p.id} className="flex justify-between py-2 border-b last:border-0 text-sm">
                      <span className="line-clamp-1">{p.name}</span><span className="text-rose-600 font-bold shrink-0">{p.stock} عدد</span>
                    </div>
                  ))}
                  {lowStock.length === 0 && <p className="text-sm text-slate-400">همه محصولات موجودی کافی دارند.</p>}
                </div>
              </div>
            </div>
          )}

          {tab === "products" && (
            <div className="bg-white rounded-2xl border overflow-hidden">
              <div className="p-4 border-b flex justify-between items-center"><h3 className="font-black">همه محصولات</h3><button onClick={() => setTab("add")} className="bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1"><Plus size={16} /> محصول جدید</button></div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[640px]">
                  <thead className="bg-slate-50 text-slate-500 text-xs"><tr><th className="p-3 text-right">محصول</th><th className="p-3 text-right">برند</th><th className="p-3 text-right">قیمت</th><th className="p-3 text-right">موجودی</th><th className="p-3 text-right">عملیات</th></tr></thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id} className="border-t">
                        <td className="p-3"><div className="flex items-center gap-2"><img src={p.image} className="w-10 h-10 rounded-lg object-cover" alt="" /><span className="line-clamp-1 max-w-[220px]">{p.name}</span></div></td>
                        <td className="p-3">{p.brand}</td>
                        <td className="p-3 font-bold text-orange-600">{formatPrice(p.price)}</td>
                        <td className="p-3">{p.stock}</td>
                        <td className="p-3"><Link href={`/product/${p.slug}`} className="text-blue-600 flex items-center gap-1 text-xs font-bold"><Eye size={14} /> مشاهده</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "orders" && (
            <div className="bg-white rounded-2xl border overflow-hidden">
              <div className="p-4 border-b font-black">سفارش‌های مشتریان</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[640px]">
                  <thead className="bg-slate-50 text-slate-500 text-xs"><tr><th className="p-3 text-right">کد سفارش</th><th className="p-3 text-right">مشتری</th><th className="p-3 text-right">مبلغ</th><th className="p-3 text-right">وضعیت</th><th className="p-3 text-right">تاریخ</th></tr></thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="border-t">
                        <td className="p-3 font-bold">MS-{o.id}</td>
                        <td className="p-3">{o.customerName}<div className="text-xs text-slate-400">{o.phone}</div></td>
                        <td className="p-3 font-bold text-orange-600">{formatPrice(o.total)}</td>
                        <td className="p-3"><span className="bg-amber-50 text-amber-700 text-xs px-2 py-1 rounded-full font-bold">{o.status}</span></td>
                        <td className="p-3 text-xs text-slate-500">{o.createdAt ? new Date(o.createdAt).toLocaleDateString("fa-IR") : "—"}</td>
                      </tr>
                    ))}
                    {orders.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-400">سفارشی ثبت نشده است</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "add" && (
            <form onSubmit={addProduct} className="bg-white rounded-2xl border p-5 space-y-4">
              <h3 className="font-black">افزودن محصول جدید</h3>
              {msg && <div className="bg-emerald-50 text-emerald-700 rounded-xl p-3 text-sm font-bold">{msg}</div>}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2"><label className="text-sm font-medium">نام محصول *</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border rounded-xl px-4 py-3 mt-1 text-sm" placeholder="مثلاً قاب آیفون ۱۵" /></div>
                <div><label className="text-sm font-medium">برند</label><input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="w-full border rounded-xl px-4 py-3 mt-1 text-sm" placeholder="Apple" /></div>
                <div><label className="text-sm font-medium">دسته‌بندی</label>
                  <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full border rounded-xl px-4 py-3 mt-1 text-sm">
                    <option value="">انتخاب دسته...</option>
                    {cats.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div><label className="text-sm font-medium">قیمت (تومان) *</label><input required type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full border rounded-xl px-4 py-3 mt-1 text-sm" /></div>
                <div><label className="text-sm font-medium">قیمت قبل از تخفیف</label><input type="number" value={form.oldPrice} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} className="w-full border rounded-xl px-4 py-3 mt-1 text-sm" /></div>
                <div><label className="text-sm font-medium">موجودی</label><input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full border rounded-xl px-4 py-3 mt-1 text-sm" /></div>
                <div><label className="text-sm font-medium">آدرس تصویر (URL)</label><input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="w-full border rounded-xl px-4 py-3 mt-1 text-sm" placeholder="https://..." /></div>
                <div className="md:col-span-2"><label className="text-sm font-medium">توضیحات</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full border rounded-xl px-4 py-3 mt-1 text-sm h-24" /></div>
              </div>
              <button className="bg-orange-600 text-white px-8 py-3 rounded-xl font-black">انتشار محصول</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
