"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft, Timer, Truck, ShieldCheck, RotateCcw, Headset, ArrowLeft,
  Stethoscope, BedDouble, Wind, Scissors, FlaskConical, Smile, Package, Activity, Flame,
} from "lucide-react";
import { products, categories, posts, brands, IMGS } from "@/lib/catalog";
import { formatPrice, toFa, discountPercent } from "@/lib/format";
import ProductCard from "./ProductCard";
import { useCart } from "./CartContext";

const iconMap: Record<string, React.ReactNode> = {
  stethoscope: <Stethoscope size={26} />,
  bed: <BedDouble size={26} />,
  wind: <Wind size={26} />,
  scissors: <Scissors size={26} />,
  flask: <FlaskConical size={26} />,
  smile: <Smile size={26} />,
  package: <Package size={26} />,
  activity: <Activity size={26} />,
};

function useCountdown() {
  const [t, setT] = useState({ h: 11, m: 42, s: 9 });
  useEffect(() => {
    const id = setInterval(() => {
      setT((p) => {
        let s = p.s - 1, m = p.m, h = p.h;
        if (s < 0) { s = 59; m -= 1; }
        if (m < 0) { m = 59; h = h > 0 ? h - 1 : 23; }
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export function Hero() {
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSlide((s) => (s + 1) % 2), 6000);
    return () => clearInterval(id);
  }, []);
  return (
    <section className="mx-auto max-w-7xl px-4 mt-4 grid lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 relative overflow-hidden rounded-3xl min-h-[340px] md:min-h-[400px] bg-gradient-to-l from-[#0b3b46] via-[#0e5566] to-[#0e7d8a] text-white">
        <div className="absolute inset-0 hero-grid opacity-60" />
        <img src={IMGS.team} alt="" className="absolute inset-0 w-full h-full object-cover opacity-15" />
        <div className="relative p-7 md:p-12 max-w-xl">
          <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur px-3 py-1.5 rounded-full text-[12px] font-bold">
            <Flame size={14} className="text-amber-300" /> جشنواره تجهیزات مطب — تا ۳۰٪ تخفیف
          </span>
          <h1 className="mt-4 font-black text-[26px] md:text-[42px] leading-[1.4]">
            {slide === 0 ? "تجهیز مطب و کلینیک، با ضمانت اصالت کالا" : "مراقبت خانگی حرفه‌ای، درب منزل شما"}
          </h1>
          <p className="mt-3 text-teal-100 text-[14px] md:text-[15px] leading-7">
            {slide === 0
              ? "از گوشی لیتمن تا اتوکلاو کلاس B؛ فاکتور رسمی، گارانتی شرکتی و ارسال به سراسر کشور."
              : "اکسیژن‌ساز، تخت بیمار و ویلچر با نصب رایگان در تهران و مشاوره مهندسی پزشکی."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop" className="px-7 py-3.5 rounded-2xl bg-white text-[#0b3b46] font-black text-sm hover:bg-teal-50 transition flex items-center gap-2">
              مشاهده فروشگاه <ArrowLeft size={17} />
            </Link>
            <Link href="/shop?filter=amazing" className="px-7 py-3.5 rounded-2xl border-2 border-white/40 font-black text-sm hover:bg-white/10 transition">شگفت‌انگیزها</Link>
          </div>
          <div className="mt-6 flex gap-6 text-[12px] text-teal-100">
            <span><b className="block text-white text-lg font-black">{toFa("1200+")}</b> قلم کالا</span>
            <span><b className="block text-white text-lg font-black">{toFa("48هزار+")}</b> مشتری وفادار</span>
            <span><b className="block text-white text-lg font-black">{toFa("4.8")}</b> امتیاز فروشگاه</span>
          </div>
        </div>
        <div className="absolute bottom-5 left-6 flex gap-2">
          {[0, 1].map((i) => (
            <button key={i} onClick={() => setSlide(i)} className={`h-2 rounded-full transition-all ${slide === i ? "w-8 bg-white" : "w-2 bg-white/40"}`} aria-label={`اسلاید ${i + 1}`} />
          ))}
        </div>
        <div className="absolute bottom-0 left-1/3 hidden md:block animate-float-slow">
          <img src={IMGS.stetho} alt="گوشی پزشکی" className="w-64 h-44 object-cover rounded-t-3xl border-4 border-b-0 border-white/30 shadow-2xl" />
        </div>
      </div>

      <div className="grid grid-rows-2 gap-4">
        <Link href="/shop?category=diagnostic" className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-teal-500 to-emerald-500 text-white p-6 group min-h-[160px]">
          <img src={IMGS.pressure} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:scale-105 transition duration-500" />
          <div className="relative">
            <p className="text-[12px] font-bold bg-black/25 inline-block px-2.5 py-1 rounded-full">پیشنهاد مطب</p>
            <h3 className="font-black text-xl mt-2">فشارسنج‌های امرون<br />با ۵ سال گارانتی</h3>
            <span className="inline-flex items-center gap-1 mt-3 text-[13px] font-bold">خرید کنید <ChevronLeft size={15} /></span>
          </div>
        </Link>
        <Link href="/shop?category=respiratory" className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-[#1e2a5a] to-[#3b5bdb] text-white p-6 group min-h-[160px]">
          <img src={IMGS.oxygen} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:scale-105 transition duration-500" />
          <div className="relative">
            <p className="text-[12px] font-bold bg-black/25 inline-block px-2.5 py-1 rounded-full">تنفس راحت</p>
            <h3 className="font-black text-xl mt-2">اکسیژن‌ساز خانگی<br />اقساطی بخرید</h3>
            <span className="inline-flex items-center gap-1 mt-3 text-[13px] font-bold">مشاهده <ChevronLeft size={15} /></span>
          </div>
        </Link>
      </div>
    </section>
  );
}

export function Features() {
  const f = [
    { icon: Truck, t: "ارسال سریع سراسری", d: "تهران امروز، شهرستان ۲ روزه" },
    { icon: ShieldCheck, t: "ضمانت اصالت کالا", d: "فاکتور رسمی + سریال قابل استعلام" },
    { icon: RotateCcw, t: "۷ روز مهلت بازگشت", d: "بدون سوال، بدون دردسر" },
    { icon: Headset, t: "مشاوره مهندسی پزشکی", d: "قبل و بعد از خرید کنارتانیم" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 mt-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {f.map((x) => (
          <div key={x.t} className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center gap-3 hover:shadow-lg transition">
            <span className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 grid place-items-center shrink-0"><x.icon size={22} /></span>
            <span><span className="block font-black text-[13.5px]">{x.t}</span><span className="block text-[12px] text-slate-500 mt-0.5">{x.d}</span></span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CategoryGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 mt-10">
      <div className="flex items-end justify-between mb-4">
        <div>
          <p className="text-[12px] font-bold text-teal-700 bg-teal-50 inline-block px-3 py-1 rounded-full">دسته‌بندی‌ها</p>
          <h2 className="font-black text-[22px] mt-2">بر اساس نیازتان خرید کنید</h2>
        </div>
        <Link href="/shop" className="hidden sm:inline-flex items-center gap-1 text-sm font-bold text-teal-700 hover:gap-2.5 transition-all">همه دسته‌ها <ChevronLeft size={16} /></Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {categories.map((c) => (
          <Link key={c.slug} href={`/shop?category=${c.slug}`} className="group relative overflow-hidden rounded-2xl aspect-[4/3] bg-slate-900">
            <img src={c.image} alt={c.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:opacity-50 group-hover:scale-105 transition duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
            <div className="absolute bottom-0 p-4 text-white w-full">
              <span className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur grid place-items-center mb-2 text-teal-100">{iconMap[c.icon]}</span>
              <h3 className="font-black text-[15px]">{c.name}</h3>
              <p className="text-[11.5px] text-white/70">{toFa(c.count)} کالا</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Amazing() {
  const { add, setOpen } = useCart();
  const t = useCountdown();
  const items = products.filter((p) => p.comparePrice && p.comparePrice > p.price).slice(0, 5);
  const box = (v: number, l: string) => (
    <span className="bg-white/15 backdrop-blur rounded-xl min-w-[56px] py-2 text-center">
      <b className="block text-xl font-black">{toFa(String(v).padStart(2, "0"))}</b>
      <span className="text-[10.5px] text-rose-100">{l}</span>
    </span>
  );
  return (
    <section className="mx-auto max-w-7xl px-4 mt-10">
      <div className="rounded-3xl bg-gradient-to-l from-rose-600 via-rose-500 to-orange-500 p-5 md:p-8 text-white overflow-hidden relative">
        <div className="absolute inset-0 hero-grid opacity-30" />
        <div className="relative flex flex-col lg:flex-row lg:items-center gap-5">
          <div className="lg:w-64 shrink-0 text-center lg:text-right">
            <p className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1.5 rounded-full text-[12px] font-black"><Timer size={14} /> فروش شگفت‌انگیز</p>
            <h2 className="font-black text-2xl mt-3 leading-9">تخفیف‌های امروز<br />کادر درمان 💊</h2>
            <div className="flex gap-2 mt-4 justify-center lg:justify-start" dir="ltr">{box(t.h, "ساعت")}{box(t.m, "دقیقه")}{box(t.s, "ثانیه")}</div>
            <Link href="/shop?filter=amazing" className="mt-5 inline-flex items-center gap-1.5 bg-white text-rose-700 font-black text-sm px-6 py-3 rounded-2xl">مشاهده همه <ChevronLeft size={16} /></Link>
          </div>
          <div className="flex-1 flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x">
            {items.map((p) => (
              <div key={p.slug} className="snap-start shrink-0 w-56 bg-white rounded-2xl p-3 text-slate-800">
                <Link href={`/product/${p.slug}`}><img src={p.image} alt={p.name} className="w-full h-36 object-cover rounded-xl bg-slate-100" /></Link>
                <p className="font-bold text-[12.5px] leading-5 line-clamp-2 mt-2 min-h-[40px]">{p.name}</p>
                <p className="text-[11px] text-slate-400 line-through mt-1">{p.comparePrice ? formatPrice(p.comparePrice) : ""}</p>
                <p className="font-black text-[15px] text-rose-600">{formatPrice(p.price)}</p>
                <div className="h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: `${Math.min(92, 30 + (p.soldCount % 60))}%` }} />
                </div>
                <p className="text-[10.5px] text-slate-400 mt-1">٪{toFa(discountPercent(p.price, p.comparePrice))} تخفیف • {toFa(p.soldCount)} فروش</p>
                <button onClick={() => { add({ slug: p.slug, name: p.name, price: p.price, comparePrice: p.comparePrice, image: p.image }); setOpen(true); }} className="mt-2 w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12.5px] font-black transition">افزودن به سبد</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProductTabs() {
  const [tab, setTab] = useState<"featured" | "new" | "best">("featured");
  const list =
    tab === "featured" ? products.filter((p) => p.isFeatured).slice(0, 8)
    : tab === "new" ? products.filter((p) => p.isNew).concat(products.slice(0, 4)).slice(0, 8)
    : [...products].sort((a, b) => b.soldCount - a.soldCount).slice(0, 8);
  return (
    <section className="mx-auto max-w-7xl px-4 mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="font-black text-[22px]">ویترین طب‌کالا</h2>
        <div className="flex bg-white rounded-2xl p-1 border border-slate-100 text-[13px] font-bold">
          {([["featured", "پیشنهاد ما"], ["best", "پرفروش‌ترین‌ها"], ["new", "جدیدترین‌ها"]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`px-4 py-2 rounded-xl transition ${tab === k ? "bg-[#0b3b46] text-white" : "text-slate-500 hover:text-slate-800"}`}>{l}</button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {list.map((p) => <ProductCard key={p.slug} p={p} />)}
      </div>
    </section>
  );
}

export function ClinicBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 mt-10 grid md:grid-cols-2 gap-4">
      <div className="relative overflow-hidden rounded-3xl bg-[#0b3b46] text-white p-7 md:p-9">
        <img src={IMGS.autoclave} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" />
        <div className="relative">
          <p className="text-[12px] font-bold text-teal-300">تجهیز کلینیک و مطب</p>
          <h3 className="font-black text-[22px] mt-2 leading-9">لیست خرید مطب‌تان را برای ما بفرستید،<br />یکجا با فاکتور رسمی تحویل بگیرید</h3>
          <ul className="mt-4 space-y-2 text-[13px] text-teal-100">
            <li>✓ استعلام قیمت عمده در کمتر از ۲ ساعت</li>
            <li>✓ امکان خرید اقساطی و چکی برای پزشکان</li>
            <li>✓ نصب و آموزش رایگان در تهران و کرج</li>
          </ul>
          <div className="mt-5 flex gap-2">
            <Link href="/contact" className="px-6 py-3 rounded-2xl bg-teal-500 hover:bg-teal-400 font-black text-sm transition">درخواست پیش‌فاکتور</Link>
            <a href="tel:02191009000" className="px-6 py-3 rounded-2xl border border-white/30 font-black text-sm">تماس: ۹۱۰۰۹۰۰۰</a>
          </div>
        </div>
      </div>
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-teal-50 to-cyan-100 border border-teal-100 p-7 md:p-9">
        <p className="text-[12px] font-bold text-teal-700">مراقبت در منزل</p>
        <h3 className="font-black text-[22px] mt-2 leading-9 text-slate-900">اجاره و فروش تخت بیمار،<br />اکسیژن‌ساز و ویلچر</h3>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[{ t: "تخت بیمار", p: "از ۳۸ میلیون" }, { t: "اکسیژن‌ساز", p: "اجاره ماهانه" }, { t: "ویلچر", p: "از ۱۲ میلیون" }].map((x) => (
            <div key={x.t} className="bg-white rounded-2xl p-3 shadow-sm">
              <p className="font-black text-[13px]">{x.t}</p>
              <p className="text-[11px] text-teal-700 font-bold mt-1">{x.p}</p>
            </div>
          ))}
        </div>
        <Link href="/shop?category=home-care" className="mt-5 inline-flex items-center gap-1.5 font-black text-sm text-teal-800">مشاهده تجهیزات خانگی <ChevronLeft size={16} /></Link>
        <img src={IMGS.hospitalBed} alt="" className="absolute -bottom-6 -left-6 w-52 h-32 object-cover rounded-2xl rotate-[-6deg] shadow-xl border-4 border-white hidden md:block" />
      </div>
    </section>
  );
}

export function BrandStrip() {
  return (
    <section className="mx-auto max-w-7xl px-4 mt-10">
      <div className="bg-white rounded-3xl border border-slate-100 p-5">
        <p className="text-center text-[12px] font-bold text-slate-400 mb-4">نماینده رسمی و گارانتی شرکتی برندهای معتبر</p>
        <div className="flex gap-3 overflow-x-auto no-scrollbar justify-start md:justify-center">
          {brands.map((b) => (
            <Link key={b.slug} href={`/shop?brand=${b.slug}`} className="shrink-0 w-36 text-center py-4 px-3 rounded-2xl bg-slate-50 hover:bg-teal-50 border border-transparent hover:border-teal-200 transition">
              <p className="font-black text-[16px] text-slate-800">{b.name}</p>
              <p className="text-[11px] text-slate-400 mt-1">{b.country}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BlogTeaser() {
  return (
    <section className="mx-auto max-w-7xl px-4 mt-10">
      <div className="flex items-end justify-between mb-4">
        <h2 className="font-black text-[22px]">مجله سلامت طب‌کالا</h2>
        <Link href="/blog" className="inline-flex items-center gap-1 text-sm font-bold text-teal-700">همه مقالات <ChevronLeft size={16} /></Link>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {posts.slice(0, 3).map((a) => (
          <Link key={a.slug} href={`/blog/${a.slug}`} className="group bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl transition">
            <div className="aspect-[16/9] overflow-hidden"><img src={a.image} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" /></div>
            <div className="p-4">
              <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full">{a.category}</span>
              <h3 className="font-black text-[14.5px] leading-7 mt-2 group-hover:text-teal-700 transition">{a.title}</h3>
              <p className="text-[12.5px] text-slate-500 leading-6 mt-1.5 line-clamp-2">{a.excerpt}</p>
              <p className="text-[11.5px] text-slate-400 mt-3">{a.author} • {toFa(a.readTime)} دقیقه مطالعه</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  const items = [
    { n: "دکتر الهام صادقی", r: "متخصص زنان — تهران", t: "اتوکلاو ۱۸ لیتری رو با فاکتور رسمی و نصب گرفتن. کارشناس‌شون تست اسپور رو هم آموزش داد. واقعا حرفه‌ای.", img: IMGS.doctor },
    { n: "آقای محمد حسینی", r: "خرید اکسیژن‌ساز برای پدر", t: "نصف شب دستگاه خراب شد، پشتیبانی تا صبح همراهم بود و دستگاه جایگزین فرستادن. همچین خدماتی ندیده بودم.", img: IMGS.nurse },
    { n: "کلینیک پوست آریانا", r: "مشتری عمده — اصفهان", t: "لیست ۴۰ قلمی مطب رو یکجا با ۱۲٪ زیر قیمت بازار بستیم. فاکتور رسمی و گارانتی همه اقلام کامل بود.", img: IMGS.team },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 mt-10">
      <h2 className="font-black text-[22px] mb-4 text-center">اعتماد کادر درمان، افتخار ماست</h2>
      <div className="grid md:grid-cols-3 gap-3">
        {items.map((x) => (
          <div key={x.n} className="bg-white rounded-3xl border border-slate-100 p-6 hover:shadow-xl transition">
            <div className="flex items-center gap-3">
              <img src={x.img} alt={x.n} className="w-12 h-12 rounded-full object-cover" />
              <div><p className="font-black text-sm">{x.n}</p><p className="text-[11.5px] text-slate-400">{x.r}</p></div>
            </div>
            <p className="text-[13.5px] leading-7 mt-4 text-slate-600">“{x.t}”</p>
            <p className="text-amber-400 mt-3 tracking-widest" dir="ltr">★★★★★</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("در حال ثبت…");
    try {
      const r = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const j = await r.json();
      setMsg(j.message ?? (j.ok ? "عضو شدید!" : "خطا"));
      if (j.ok) setEmail("");
    } catch { setMsg("خطا در ارتباط"); }
  };
  return (
    <section className="mx-auto max-w-7xl px-4 mt-10">
      <div className="rounded-3xl bg-gradient-to-l from-[#0b3b46] to-teal-700 p-7 md:p-10 text-white flex flex-col md:flex-row items-center gap-6">
        <div className="flex-1 text-center md:text-right">
          <h3 className="font-black text-xl md:text-2xl">عضو خبرنامه شوید؛ ۱۰٪ تخفیف بگیرید 🎁</h3>
          <p className="text-teal-100 text-[13px] mt-2">هر هفته راهنمای خرید، تخفیف‌های اختصاصی و مقالات سلامت — بدون اسپم.</p>
        </div>
        <form onSubmit={submit} className="w-full md:w-auto flex gap-2 bg-white p-1.5 rounded-2xl md:min-w-[420px]">
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ایمیل شما…" className="flex-1 bg-transparent px-3 text-sm text-slate-800 outline-none" dir="ltr" />
          <button className="px-6 py-3 rounded-xl bg-rose-500 hover:bg-rose-600 font-black text-sm transition">عضویت</button>
        </form>
      </div>
      {msg && <p className="text-center text-[13px] font-bold text-teal-800 mt-3">{msg}</p>}
    </section>
  );
}
