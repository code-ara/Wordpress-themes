"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, ShoppingCart, Menu, X, Phone, Truck, ShieldCheck, Headset, ChevronDown, LayoutDashboard } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { CATEGORIES } from "@/lib/data";

export default function Header() {
  const { count, setOpen } = useCart();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/shop?q=${encodeURIComponent(q)}`);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 shadow-sm">
      {/* Top bar */}
      <div className="bg-slate-900 text-white text-[12px]">
        <div className="max-w-7xl mx-auto px-4 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><Truck size={14} className="text-orange-400" /> ارسال رایگان سفارش‌های بالای ۵۰۰ هزار تومان</span>
            <span className="hidden md:flex items-center gap-1.5"><ShieldCheck size={14} className="text-emerald-400" /> گارانتی اصالت کالا</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="tel:02191009000" className="flex items-center gap-1.5 hover:text-orange-300"><Phone size={14} /> ۰۲۱-۹۱۰۰۹۰۰۰</a>
            <Link href="/admin" className="hidden sm:flex items-center gap-1.5 hover:text-orange-300"><LayoutDashboard size={14} /> پنل مدیریت (ووکامرس)</Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3 md:gap-6">
          <button className="lg:hidden p-2 rounded-lg hover:bg-slate-100" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 grid place-items-center text-white font-black text-lg shadow-lg shadow-orange-200">م</div>
            <div className="leading-tight">
              <div className="font-black text-lg md:text-xl text-slate-900">موبایل‌شاپ</div>
              <div className="text-[11px] text-slate-500">لوازم جانبی اصل موبایل</div>
            </div>
          </Link>

          {/* Search */}
          <form onSubmit={submit} className="flex-1 hidden md:flex items-center bg-slate-100 rounded-xl overflow-hidden border focus-within:border-orange-400 focus-within:bg-white transition">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجو در محصولات... مثلاً ایرپادز، قاب آیفون، پاوربانک" className="flex-1 bg-transparent px-4 py-2.5 text-sm outline-none" />
            <button className="bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 flex items-center gap-2 text-sm font-bold">
              <Search size={18} /> جستجو
            </button>
          </form>

          <div className="flex items-center gap-2 mr-auto md:mr-0">
            <Link href="/shop" className="hidden md:flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg hover:bg-slate-100">
              <Headset size={18} className="text-slate-600" /> پشتیبانی
            </Link>
            <button onClick={() => setOpen(true)} className="relative flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-800">
              <ShoppingCart size={18} />
              <span className="hidden sm:inline">سبد خرید</span>
              {count > 0 && <span className="absolute -top-2 -left-2 bg-orange-600 text-white text-[11px] w-5 h-5 rounded-full grid place-items-center font-bold">{count}</span>}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <form onSubmit={submit} className="md:hidden px-4 pb-3 flex items-center bg-white rounded-xl overflow-hidden border mx-4 mb-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجو..." className="flex-1 px-3 py-2 text-sm outline-none" />
          <button className="bg-orange-600 text-white px-4 py-2"><Search size={18} /></button>
        </form>
      </div>

      {/* Nav */}
      <nav className="bg-white border-b hidden lg:block relative">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-1">
          <div className="relative" onMouseEnter={() => setCatOpen(true)} onMouseLeave={() => setCatOpen(false)}>
            <button className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2.5 rounded-t-lg text-sm font-bold my-1">
              <Menu size={16} /> همه دسته‌بندی‌ها <ChevronDown size={14} />
            </button>
            {catOpen && (
              <div className="absolute top-full right-0 w-64 bg-white shadow-2xl rounded-b-xl border overflow-hidden z-50">
                {CATEGORIES.map((c) => (
                  <Link key={c.slug} href={`/shop?cat=${c.slug}`} className="flex items-center justify-between px-4 py-3 hover:bg-orange-50 text-sm border-b last:border-0">
                    <span className="font-medium">{c.name}</span>
                    <span className="text-slate-400">‹</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link href="/" className="px-4 py-3 text-sm font-bold text-orange-600 border-b-2 border-orange-600">خانه</Link>
          <Link href="/shop" className="px-4 py-3 text-sm font-medium hover:text-orange-600">فروشگاه</Link>
          <Link href="/shop?cat=earbuds" className="px-4 py-3 text-sm font-medium hover:text-orange-600">هندزفری</Link>
          <Link href="/shop?cat=case-cover" className="px-4 py-3 text-sm font-medium hover:text-orange-600">قاب و کاور</Link>
          <Link href="/shop?cat=powerbank" className="px-4 py-3 text-sm font-medium hover:text-orange-600">پاوربانک</Link>
          <Link href="/shop?cat=smartwatch" className="px-4 py-3 text-sm font-medium hover:text-orange-600">ساعت هوشمند</Link>
          <Link href="/shop?sort=discount" className="px-4 py-3 text-sm font-bold text-rose-600">پیشنهاد شگفت‌انگیز</Link>
          <span className="mr-auto text-xs text-slate-500">ارسال به سراسر کشور • پرداخت در محل</span>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b p-4 space-y-1">
          <Link href="/" onClick={() => setMobileOpen(false)} className="block py-2 font-bold">خانه</Link>
          <Link href="/shop" onClick={() => setMobileOpen(false)} className="block py-2">فروشگاه</Link>
          <Link href="/admin" onClick={() => setMobileOpen(false)} className="block py-2">پنل مدیریت</Link>
          <div className="pt-2 border-t">
            <div className="text-xs font-bold text-slate-500 mb-2">دسته‌بندی‌ها</div>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((c) => (
                <Link key={c.slug} href={`/shop?cat=${c.slug}`} onClick={() => setMobileOpen(false)} className="bg-slate-50 rounded-lg px-3 py-2 text-sm">{c.name}</Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
