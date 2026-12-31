"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Sparkles, ShieldCheck, Truck, RotateCcw, Headset, Calculator, ArrowLeft,
  SlidersHorizontal, SearchX, ChevronDown, BadgePercent,
} from "lucide-react";
import GoldTicker from "@/components/GoldTicker";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import Footer from "@/components/Footer";
import type { Product } from "@/db/schema";
import { CATEGORIES, CATEGORY_IMAGES, HERO_IMAGE, calcGoldPrice, toFa, toFaDecimal } from "@/lib/shop";

type SortKey = "newest" | "cheapest" | "expensive" | "popular";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [karat, setKarat] = useState("all");
  const [maxPrice, setMaxPrice] = useState(300_000_000);
  const [sort, setSort] = useState<SortKey>("newest");
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [gold18, setGold18] = useState(7850000);

  // محاسبه‌گر
  const [calcWeight, setCalcWeight] = useState("5");
  const [calcMaking, setCalcMaking] = useState("12");

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        setProducts(Array.isArray(d) ? d : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
    fetch("/api/gold-price")
      .then((r) => r.json())
      .then((d) => d.gold18 && setGold18(d.gold18))
      .catch(() => {});
  }, []);

  const maxProductPrice = useMemo(
    () => (products.length ? Math.max(...products.map((p) => p.price)) : 300_000_000),
    [products]
  );

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (karat !== "all" && p.karat !== Number(karat)) return false;
      if (p.price > maxPrice) return false;
      if (onlyFeatured && !p.featured) return false;
      if (search.trim() && !p.name.includes(search.trim())) return false;
      return true;
    });
    switch (sort) {
      case "cheapest":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "expensive":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "popular":
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
      default:
        list = [...list].sort((a, b) => b.id - a.id);
    }
    return list;
  }, [products, category, karat, maxPrice, sort, search, onlyFeatured]);

  const calc = useMemo(() => {
    const w = parseFloat(calcWeight) || 0;
    const m = parseFloat(calcMaking) || 0;
    return calcGoldPrice(w, m, gold18);
  }, [calcWeight, calcMaking, gold18]);

  const resetFilters = () => {
    setCategory("all");
    setKarat("all");
    setMaxPrice(maxProductPrice);
    setSearch("");
    setOnlyFeatured(false);
    setSort("newest");
  };

  return (
    <div className="min-h-screen">
      <GoldTicker />
      <Header search={search} setSearch={setSearch} />

      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden bg-stone-950">
        <div className="absolute inset-0 opacity-40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={HERO_IMAGE} alt="طلای آریا" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-l from-stone-950 via-stone-950/70 to-transparent" />
        </div>
        <div className="relative mx-auto flex max-w-7xl flex-col justify-center px-4 py-20 lg:py-28">
          <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-4 py-1.5 text-[13px] font-bold text-amber-300">
            <Sparkles className="h-4 w-4" />
            کالکشن جدید بهار ۱۴۰۴ رسید
          </span>
          <h1 className="max-w-2xl text-4xl font-black leading-[1.3] text-white md:text-6xl md:leading-[1.25]">
            درخشش <span className="gold-text">طلای اصل</span>
            <br />
            برای لحظه‌های ماندگار شما
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-stone-300 md:text-lg md:leading-9">
            خرید آنلاین طلای ۱۸ و ۲۱ عیار با قیمت لحظه‌ای بازار، فاکتور رسمی، گارانتی اصالت و ارسال بیمه‌شده به سراسر کشور. بدون واسطه، با اجرت منصفانه.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#shop" className="flex items-center gap-2 rounded-full bg-gradient-to-l from-amber-500 to-amber-600 px-7 py-3.5 font-black text-white shadow-xl shadow-amber-500/30 transition hover:brightness-110">
              خرید از فروشگاه
              <ArrowLeft className="h-5 w-5" />
            </a>
            <a href="#calculator" className="flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-3.5 font-bold text-white backdrop-blur transition hover:bg-white/20">
              <Calculator className="h-5 w-5" />
              محاسبه قیمت طلا
            </a>
          </div>
          <div className="mt-12 flex flex-wrap gap-8 text-white">
            {[
              { n: "+۲۰", l: "سال سابقه" },
              { n: "+۱۵٬۰۰۰", l: "مشتری راضی" },
              { n: "۱۰۰٪", l: "گارانتی اصالت" },
              { n: "۲۴ ساعته", l: "پشتیبانی" },
            ].map((s) => (
              <div key={s.l}>
                <div className="text-2xl font-black text-amber-400">{s.n}</div>
                <div className="text-[13px] text-stone-400">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TRUST STRIP ===== */}
      <section className="border-b border-amber-900/10 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, t: "گارانتی اصالت کالا", d: "فاکتور رسمی + انگ طلاسازی" },
            { icon: Truck, t: "ارسال بیمه‌شده", d: "تحویل در جعبه ضدسرقت" },
            { icon: RotateCcw, t: "۷ روز مهلت بازگشت", d: "بدون قید و شرط" },
            { icon: Headset, t: "پشتیبانی ۲۴ ساعته", d: "مشاوره قبل از خرید" },
          ].map((b) => (
            <div key={b.t} className="flex items-center gap-3 rounded-2xl bg-amber-50/60 p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <b.icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-extrabold text-stone-900">{b.t}</span>
                <span className="block text-[12px] text-stone-500">{b.d}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-black text-stone-900 md:text-3xl">خرید بر اساس دسته‌بندی</h2>
            <p className="mt-1 text-sm text-stone-500">هر سلیقه‌ای، یک درخشش مخصوص خودش دارد</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 md:grid-cols-6">
          {CATEGORIES.filter((c) => c.id !== "all").map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setCategory(c.id);
                document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="group flex flex-col items-center gap-3"
            >
              <span className="block w-full overflow-hidden rounded-3xl border-2 border-transparent transition group-hover:border-amber-400">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={CATEGORY_IMAGES[c.id]}
                  alt={c.label}
                  className="aspect-square w-full object-cover transition duration-500 group-hover:scale-110"
                  loading="lazy"
                />
              </span>
              <span className="text-sm font-extrabold text-stone-800 group-hover:text-amber-700">{c.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ===== CALCULATOR ===== */}
      <section id="calculator" className="bg-stone-950 py-14">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-2">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-4 py-1.5 text-[13px] font-bold text-amber-300">
              <Calculator className="h-4 w-4" /> ابزار محاسبه
            </span>
            <h2 className="text-3xl font-black text-white">محاسبه‌گر قیمت طلا</h2>
            <p className="mt-3 leading-8 text-stone-400">
              وزن و درصد اجرت را وارد کنید تا قیمت نهایی را بر اساس قیمت لحظه‌ای طلای ۱۸ عیار ({toFa(gold18)} تومان) با احتساب سود ۷٪ و مالیات ۹٪ محاسبه کنیم.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-stone-300">وزن (گرم)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(e.target.value)}
                  className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-white outline-none focus:border-amber-400"
                  placeholder="مثلاً ۵"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-stone-300">اجرت ساخت (٪)</span>
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={calcMaking}
                  onChange={(e) => setCalcMaking(e.target.value)}
                  className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-white outline-none focus:border-amber-400"
                  placeholder="مثلاً ۱۲"
                />
              </label>
            </div>
          </div>
          <div className="rounded-3xl border border-amber-500/25 bg-gradient-to-b from-amber-500/10 to-transparent p-6">
            <h3 className="mb-4 font-black text-amber-300">جزئیات محاسبه</h3>
            <dl className="space-y-3 text-sm">
              {[
                { l: "قیمت طلای خام", v: calc.base },
                { l: "اجرت ساخت", v: calc.making },
                { l: "سود فروشنده (۷٪)", v: calc.profit },
                { l: "مالیات بر ارزش افزوده (۹٪)", v: calc.tax },
              ].map((r) => (
                <div key={r.l} className="flex items-center justify-between border-b border-white/10 pb-3">
                  <dt className="text-stone-400">{r.l}</dt>
                  <dd className="font-bold text-white">{toFa(r.v)} تومان</dd>
                </div>
              ))}
              <div className="flex items-center justify-between pt-2">
                <dt className="font-black text-white">قیمت نهایی</dt>
                <dd className="text-2xl font-black text-amber-400">{toFa(calc.total)} <span className="text-sm">تومان</span></dd>
              </div>
            </dl>
            <p className="mt-4 text-[12px] leading-6 text-stone-500">
              * قیمت‌ها بر اساس نرخ لحظه‌ای بازار محاسبه شده و ممکن است در زمان ثبت سفارش تغییر کند.
            </p>
          </div>
        </div>
      </section>

      {/* ===== SHOP ===== */}
      <section id="shop" className="mx-auto max-w-7xl scroll-mt-32 px-4 py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-stone-900 md:text-3xl">فروشگاه طلای آریا</h2>
            <p className="mt-1 text-sm text-stone-500">
              {loading ? "در حال بارگذاری…" : `${toFa(filtered.length)} محصول یافت شد`}
            </p>
          </div>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="appearance-none rounded-full border border-stone-200 bg-white py-2.5 pr-4 pl-10 text-sm font-bold outline-none focus:border-amber-400"
            >
              <option value="newest">جدیدترین</option>
              <option value="popular">پرفروش‌ترین</option>
              <option value="cheapest">ارزان‌ترین</option>
              <option value="expensive">گران‌ترین</option>
            </select>
            <ChevronDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* ===== FILTERS ===== */}
          <aside className="h-fit rounded-3xl border border-amber-900/10 bg-white p-5 lg:sticky lg:top-36">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-black text-stone-900">
                <SlidersHorizontal className="h-4.5 w-4.5 text-amber-600" /> فیلترها
              </h3>
              <button onClick={resetFilters} className="text-[12px] font-bold text-amber-700 hover:underline">حذف فیلترها</button>
            </div>

            <div className="mb-5">
              <h4 className="mb-2 text-sm font-extrabold text-stone-800">دسته‌بندی</h4>
              <div className="space-y-1">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-bold transition ${
                      category === c.id ? "bg-amber-500 text-white" : "text-stone-600 hover:bg-amber-50"
                    }`}
                  >
                    {c.label}
                    <span className={`text-[11px] ${category === c.id ? "text-white/80" : "text-stone-400"}`}>
                      {c.id === "all" ? toFa(products.length) : toFa(products.filter((p) => p.category === c.id).length)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-5">
              <h4 className="mb-2 text-sm font-extrabold text-stone-800">عیار</h4>
              <div className="flex gap-2">
                {["all", "18", "21"].map((k) => (
                  <button
                    key={k}
                    onClick={() => setKarat(k)}
                    className={`flex-1 rounded-full border py-2 text-sm font-bold transition ${
                      karat === k ? "border-amber-500 bg-amber-500 text-white" : "border-stone-200 text-stone-600 hover:border-amber-300"
                    }`}
                  >
                    {k === "all" ? "همه" : `${toFa(k)} عیار`}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-5">
              <h4 className="mb-2 text-sm font-extrabold text-stone-800">حداکثر قیمت</h4>
              <input
                type="range"
                min={10_000_000}
                max={maxProductPrice}
                step={5_000_000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full"
              />
              <div className="mt-1 flex justify-between text-[12px] font-bold text-stone-500">
                <span>۱۰ میلیون</span>
                <span className="text-amber-700">{toFa(maxPrice)} تومان</span>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-sm font-bold text-stone-700">
              <input type="checkbox" checked={onlyFeatured} onChange={(e) => setOnlyFeatured(e.target.checked)} className="h-4 w-4 accent-amber-600" />
              <BadgePercent className="h-4 w-4 text-amber-600" />
              فقط محصولات ویژه
            </label>
          </aside>

          {/* ===== GRID ===== */}
          <div>
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse rounded-3xl bg-stone-200/70 aspect-[3/4]" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center rounded-3xl border border-dashed border-stone-300 bg-white py-20 text-center">
                <SearchX className="mb-4 h-14 w-14 text-stone-300" />
                <p className="font-extrabold text-stone-700">محصولی با این فیلترها یافت نشد</p>
                <p className="mt-1 text-sm text-stone-400">فیلترها را تغییر دهید یا جستجو را پاک کنید</p>
                <button onClick={resetFilters} className="mt-5 rounded-full bg-stone-900 px-6 py-2.5 text-sm font-bold text-amber-50">
                  حذف همه فیلترها
                </button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===== PROMO BANNER ===== */}
      <section className="mx-auto max-w-7xl px-4 pb-14">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-l from-amber-600 via-amber-500 to-amber-400 p-8 md:p-12">
          <div className="absolute -left-10 -top-10 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
          <div className="absolute -bottom-16 -right-6 h-56 w-56 rounded-full bg-amber-700/30 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-black text-white md:text-4xl">جشنواره فروش ویژه سرویس طلا</h2>
              <p className="mt-2 max-w-lg leading-8 text-amber-50">
                تا پایان هفته، سرویس‌های کامل طلا با ۸٪ تخفیف اجرت و ارسال رایگان. فرصت را از دست ندهید!
              </p>
            </div>
            <button
              onClick={() => {
                setCategory("set");
                document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="shrink-0 rounded-full bg-stone-950 px-8 py-4 font-black text-amber-400 shadow-xl transition hover:scale-105"
            >
              مشاهده سرویس‌ها
            </button>
          </div>
        </div>
      </section>

      {/* ===== WHY US / TRUST ===== */}
      <section id="trust" className="border-t border-amber-900/10 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-2 text-center text-2xl font-black text-stone-900 md:text-3xl">چرا طلای آریا؟</h2>
          <p className="mb-10 text-center text-sm text-stone-500">اعتماد شما، ارزشمندترین دارایی ماست</p>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                t: "قیمت شفاف و لحظه‌ای",
                d: "قیمت تمام محصولات بر اساس نرخ لحظه‌ای بازار و با فرمول استاندارد (اجرت + سود ۷٪ + مالیات ۹٪) محاسبه می‌شود؛ بدون هزینه پنهان.",
              },
              {
                t: "اصالت تضمینی",
                d: "همه محصولات دارای انگ طلاسازی، فاکتور رسمی و گارانتی کتبی اصالت هستند. امکان تعویض و بازگشت تا ۷ روز.",
              },
              {
                t: "خرید امن و بیمه‌شده",
                d: "پرداخت از طریق درگاه امن بانکی و ارسال در جعبه ضدسرقت با بیمه کامل تا درب منزل شما.",
              },
            ].map((c) => (
              <div key={c.t} className="rounded-3xl border border-amber-900/10 bg-[#fffdf8] p-6">
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                  <ShieldCheck className="h-6 w-6" />
                </span>
                <h3 className="mb-2 font-black text-stone-900">{c.t}</h3>
                <p className="text-sm leading-7 text-stone-500">{c.d}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-4 rounded-3xl bg-stone-950 p-6 text-center md:grid-cols-3">
            {[
              { q: "«کیفیت طلاها فوق‌العاده بود و فاکتور رسمی همراهش ارسال شد. حتماً دوباره خرید می‌کنم.»", n: "سارا محمدی — تهران" },
              { q: "«قیمت‌ها نسبت به طلافروشی‌های بازار منصفانه‌تر بود و ارسال هم خیلی سریع انجام شد.»", n: "علی رضایی — اصفهان" },
              { q: "«برای سرویس عروسی خرید کردم؛ بسته‌بندی شیک و پشتیبانی عالی. ممنون از تیم آریا.»", n: "مریم کریمی — شیراز" },
            ].map((t) => (
              <figure key={t.n} className="rounded-2xl bg-white/5 p-5">
                <blockquote className="text-sm leading-7 text-stone-200">{t.q}</blockquote>
                <figcaption className="mt-3 text-[13px] font-bold text-amber-400">{t.n}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
