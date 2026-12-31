"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Search, ShoppingCart, Phone, User, Menu, X, Heart, Truck, ShieldCheck,
  ChevronDown, Stethoscope, MapPin, BadgePercent,
} from "lucide-react";
import { useCart } from "./CartContext";
import { toFa } from "@/lib/format";
import { categories } from "@/lib/catalog";
import CartDrawer from "./CartDrawer";

const nav = [
  { href: "/", label: "خانه" },
  { href: "/shop", label: "فروشگاه" },
  { href: "/shop?filter=amazing", label: "شگفت‌انگیزها", hot: true },
  { href: "/blog", label: "مجله سلامت" },
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس با ما" },
];

export default function Header() {
  const { count, setOpen } = useCart();
  const [q, setQ] = useState("");
  const [mobile, setMobile] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const router = useRouter();

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    router.push(`/shop?search=${encodeURIComponent(q)}`);
    setMobile(false);
  };

  return (
    <>
      {/* top bar */}
      <div className="bg-[#0b3b46] text-white text-[12.5px]">
        <div className="mx-auto max-w-7xl px-4 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-flex items-center gap-1.5"><Truck size={14} className="text-teal-300" /> ارسال رایگان سفارش‌های بالای ۲ میلیون تومان</span>
            <span className="sm:hidden inline-flex items-center gap-1.5"><Truck size={14} className="text-teal-300" /> ارسال رایگان بالای ۲ میلیون</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/faq" className="hidden md:inline hover:text-teal-200">سوالات متداول</Link>
            <Link href="/track" className="hidden md:inline hover:text-teal-200">پیگیری سفارش</Link>
            <span className="inline-flex items-center gap-1 text-teal-200"><MapPin size={13} /> تهران، خیابان جمهوری، پاساژ تجهیزات پزشکی</span>
          </div>
        </div>
      </div>

      {/* main header */}
      <header className="bg-white shadow-[0_2px_20px_rgba(0,0,0,0.06)] sticky top-0 z-40">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center gap-3 md:gap-6">
          <button className="lg:hidden p-2 rounded-xl hover:bg-slate-100" onClick={() => setMobile(true)} aria-label="منو">
            <Menu size={22} />
          </button>

          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 grid place-items-center text-white shadow-lg shadow-teal-600/25">
              <Stethoscope size={24} />
            </span>
            <span className="leading-tight">
              <span className="block font-black text-[20px] text-slate-900">طب‌کالا</span>
              <span className="block text-[11px] text-teal-700 font-medium -mt-0.5">فروشگاه تجهیزات پزشکی</span>
            </span>
          </Link>

          <form onSubmit={submit} className="hidden md:flex flex-1 max-w-2xl">
            <div className="relative w-full">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="جستجو در ۱٬۲۰۰+ کالای پزشکی… (فشارسنج، اکسیژن‌ساز، ویلچر…)"
                className="w-full h-12 rounded-2xl bg-slate-100/80 border border-transparent focus:border-teal-400 focus:bg-white outline-none pr-12 pl-28 text-sm placeholder:text-slate-400 transition"
              />
              <Search size={19} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <button className="absolute left-1.5 top-1/2 -translate-y-1/2 h-9 px-5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition">جستجو</button>
            </div>
          </form>

          <div className="flex items-center gap-2 mr-auto">
            <a href="tel:02191009000" className="hidden xl:flex items-center gap-2 pl-4 border-l border-slate-200">
              <span className="w-10 h-10 rounded-xl bg-teal-50 grid place-items-center text-teal-700"><Phone size={19} /></span>
              <span className="leading-tight">
                <span className="block text-[11px] text-slate-500">مشاوره خرید</span>
                <span className="block font-extrabold text-[15px] text-slate-900 tracking-tight" dir="ltr">021-9100 9000</span>
              </span>
            </a>
            <Link href="/admin" className="hidden sm:grid w-11 h-11 rounded-xl hover:bg-slate-100 place-items-center text-slate-600" title="حساب کاربری">
              <User size={21} />
            </Link>
            <button onClick={() => setOpen(true)} className="relative flex items-center gap-2 h-11 px-4 rounded-xl bg-[#0b3b46] hover:bg-[#0e4b59] text-white text-sm font-bold transition">
              <ShoppingCart size={19} />
              <span className="hidden sm:inline">سبد خرید</span>
              {count > 0 && (
                <span className="absolute -top-2 -left-2 min-w-6 h-6 px-1 rounded-full bg-rose-500 text-white text-[12px] font-extrabold grid place-items-center border-2 border-white">{toFa(count)}</span>
              )}
            </button>
          </div>
        </div>

        <form onSubmit={submit} className="md:hidden px-4 pb-3">
          <div className="relative">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجو در طب‌کالا…" className="w-full h-11 rounded-xl bg-slate-100 pr-11 pl-4 text-sm outline-none focus:ring-2 ring-teal-400" />
            <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
        </form>

        {/* nav */}
        <nav className="hidden lg:block border-t border-slate-100">
          <div className="mx-auto max-w-7xl px-4 flex items-center gap-1 text-[14px] font-semibold">
            <div className="relative" onMouseEnter={() => setCatOpen(true)} onMouseLeave={() => setCatOpen(false)}>
              <button className="flex items-center gap-2 px-4 py-3 bg-teal-600 text-white font-bold rounded-t-xl my-0 -mb-px">
                <Menu size={17} /> دسته‌بندی کالاها <ChevronDown size={15} />
              </button>
              {catOpen && (
                <div className="absolute top-full right-0 w-72 bg-white rounded-b-2xl rounded-tl-2xl shadow-2xl border border-slate-100 py-2 z-50">
                  {categories.map((c) => (
                    <Link key={c.slug} href={`/shop?category=${c.slug}`} className="flex items-center justify-between px-4 py-2.5 hover:bg-teal-50 hover:text-teal-800 text-slate-700">
                      <span>{c.name}</span>
                      <span className="text-[11px] text-slate-400">{toFa(c.count)} کالا</span>
                    </Link>
                  ))}
                  <Link href="/shop" className="block mx-3 mt-2 text-center py-2.5 rounded-xl bg-slate-900 text-white text-[13px] font-bold">مشاهده همه کالاها</Link>
                </div>
              )}
            </div>
            {nav.map((n) => (
              <Link key={n.label} href={n.href} className={`px-4 py-3 hover:text-teal-700 transition flex items-center gap-1.5 ${n.hot ? "text-rose-600" : "text-slate-700"}`}>
                {n.hot && <BadgePercent size={16} />}{n.label}
              </Link>
            ))}
            <span className="mr-auto hidden xl:inline-flex items-center gap-1.5 text-[12.5px] text-slate-500 py-3">
              <ShieldCheck size={15} className="text-teal-600" /> ضمانت اصالت کالا + ۷ روز مهلت بازگشت
            </span>
          </div>
        </nav>
      </header>

      {/* mobile drawer */}
      {mobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobile(false)} />
          <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <span className="font-black text-lg">منوی طب‌کالا</span>
              <button onClick={() => setMobile(false)} className="p-2 rounded-lg hover:bg-slate-100"><X size={20} /></button>
            </div>
            <div className="space-y-1 font-semibold">
              {nav.map((n) => (
                <Link key={n.label} href={n.href} onClick={() => setMobile(false)} className="block px-3 py-3 rounded-xl hover:bg-teal-50">{n.label}</Link>
              ))}
            </div>
            <p className="mt-5 mb-2 font-bold text-sm text-slate-500">دسته‌بندی‌ها</p>
            <div className="space-y-1">
              {categories.map((c) => (
                <Link key={c.slug} href={`/shop?category=${c.slug}`} onClick={() => setMobile(false)} className="block px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-teal-50 text-sm font-semibold">{c.name}</Link>
              ))}
            </div>
            <div className="mt-5 space-y-2 text-sm">
              <Link href="/faq" className="block px-3 py-2 text-slate-500">سوالات متداول</Link>
              <Link href="/track" className="block px-3 py-2 text-slate-500">پیگیری سفارش</Link>
              <Link href="/admin" className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-900 text-white font-bold"><Heart size={16} /> ورود مدیر فروشگاه</Link>
            </div>
          </div>
        </div>
      )}

      <CartDrawer />
    </>
  );
}
