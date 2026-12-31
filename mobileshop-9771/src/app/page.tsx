import Link from "next/link";
import { ArrowLeft, Zap, ShieldCheck, Truck, Headset, ChevronLeft, Flame, Sparkles, BadgePercent } from "lucide-react";
import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { desc } from "drizzle-orm";
import { PRODUCTS, CATEGORIES, formatPrice } from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";

export const dynamic = "force-dynamic";

async function getData() {
  try {
    const rows = await db.select().from(products).orderBy(desc(products.id)).limit(30);
    const cats = await db.select().from(categories);
    if (rows.length === 0) throw new Error("empty");
    return { products: rows, categories: cats };
  } catch {
    return {
      products: PRODUCTS.map((p, i) => ({ id: i + 1, name: p.name, slug: p.slug, brand: p.brand, price: p.price, oldPrice: p.oldPrice ?? null, rating: p.rating, reviewsCount: p.reviewsCount, image: p.image, stock: p.stock, isNew: p.isNew ?? false, isBestseller: p.isBestseller ?? false, isFeatured: p.isFeatured ?? false })),
      categories: CATEGORIES.map((c, i) => ({ id: i + 1, ...c })),
    };
  }
}

export default async function HomePage() {
  const { products: all, categories: cats } = await getData();
  const featured = all.filter((p: any) => p.isFeatured).slice(0, 8);
  const bestsellers = all.filter((p: any) => p.isBestseller).slice(0, 8);
  const newest = [...all].slice(0, 8);
  const discounted = all.filter((p: any) => p.oldPrice).slice(0, 8);

  return (
    <div>
      <CartDrawer />
      {/* HERO */}
      <section className="bg-gradient-to-l from-slate-900 via-slate-800 to-orange-950 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-10 md:py-16 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <span className="inline-flex items-center gap-2 bg-orange-600 text-white text-xs font-bold px-3 py-1.5 rounded-full"><Zap size={14} /> جشنواره تابستانه — تا ۴۰٪ تخفیف</span>
            <h1 className="text-3xl md:text-5xl font-black leading-tight mt-4">لوازم جانبی اصل<br />برای گوشی شما</h1>
            <p className="text-slate-300 mt-4 leading-8">بیش از ۵۰۰۰ محصول اورجینال: قاب، هندزفری، شارژر، پاوربانک و ساعت هوشمند با گارانتی معتبر و ارسال سریع به سراسر کشور.</p>
            <div className="flex flex-wrap gap-3 mt-6">
              <Link href="/shop" className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2">خرید کنید <ArrowLeft size={18} /></Link>
              <Link href="/shop?sort=discount" className="bg-white/10 hover:bg-white/20 border border-white/20 px-6 py-3 rounded-xl font-bold flex items-center gap-2"><BadgePercent size={18} /> پیشنهاد شگفت‌انگیز</Link>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-8 text-center">
              {[{ n: "۵۰۰۰+", l: "محصول" }, { n: "۱۲۰هزار", l: "مشتری راضی" }, { n: "۴.۸/۵", l: "امتیاز فروشگاه" }].map((s) => (
                <div key={s.l} className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="font-black text-xl text-orange-400">{s.n}</div>
                  <div className="text-xs text-slate-400">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <img src="https://images.pexels.com/photos/3921817/pexels-photo-3921817.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" alt="ایرپادز" className="rounded-3xl w-full h-[320px] md:h-[420px] object-cover shadow-2xl" />
            <div className="absolute -bottom-4 right-4 bg-white text-slate-900 rounded-2xl shadow-xl p-3 flex items-center gap-3">
              <img src="https://images.pexels.com/photos/7742552/pexels-photo-7742552.jpeg?auto=compress&cs=tinysrgb&dpr=1&fit=crop&h=200&w=280" className="w-14 h-14 rounded-xl object-cover" alt="" />
              <div>
                <div className="text-xs text-slate-500">پرفروش‌ترین هفته</div>
                <div className="font-bold text-sm">قاب سیلیکونی آیفون ۱۵</div>
                <div className="text-orange-600 font-black text-sm">{formatPrice(589000)}</div>
              </div>
            </div>
            <div className="absolute top-4 left-4 bg-rose-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">٪۳۴ تخفیف امروز</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 -mt-6 relative z-10">
        <div className="bg-white rounded-2xl shadow-lg border grid grid-cols-2 md:grid-cols-4 divide-x divide-x-reverse divide-slate-100 overflow-hidden">
          {[
            { icon: Truck, t: "ارسال سریع", d: "تهران همان روز" },
            { icon: ShieldCheck, t: "گارانتی اصالت", d: "کالای اورجینال" },
            { icon: Headset, t: "پشتیبانی ۲۴/۷", d: "مشاوره خرید" },
            { icon: Zap, t: "ضمانت بازگشت", d: "۷ روز بدون قید" },
          ].map((f) => (
            <div key={f.t} className="flex items-center gap-3 p-4">
              <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 grid place-items-center shrink-0"><f.icon size={22} /></div>
              <div><div className="font-bold text-sm">{f.t}</div><div className="text-xs text-slate-500">{f.d}</div></div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 mt-12">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl md:text-2xl font-black flex items-center gap-2"><Sparkles className="text-orange-600" /> خرید بر اساس دسته‌بندی</h2>
          <Link href="/shop" className="text-sm text-orange-600 font-bold flex items-center gap-1">مشاهده همه <ChevronLeft size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cats.map((c: any) => (
            <Link key={c.slug} href={`/shop?cat=${c.slug}`} className="group relative rounded-2xl overflow-hidden h-36 md:h-44">
              <img src={c.image} alt={c.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-0 right-0 p-4 text-white">
                <div className="font-black">{c.name}</div>
                <div className="text-xs text-slate-300 line-clamp-1">{c.description}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Amazing offer */}
      <section className="max-w-7xl mx-auto px-4 mt-12">
        <div className="bg-gradient-to-l from-rose-600 to-orange-600 rounded-3xl p-5 md:p-8 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="text-xl md:text-2xl font-black flex items-center gap-2"><Flame /> پیشنهاد شگفت‌انگیز</h2>
            <div className="flex items-center gap-2 text-sm bg-white/20 rounded-full px-4 py-2">
              <span>پایان جشنواره تا:</span>
              <span className="font-black tracking-widest">۱۲ : ۴۵ : ۳۰</span>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {discounted.map((p: any) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="max-w-7xl mx-auto px-4 mt-12">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl md:text-2xl font-black">محصولات ویژه</h2>
          <Link href="/shop" className="text-sm text-orange-600 font-bold flex items-center gap-1">مشاهده همه <ChevronLeft size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {featured.map((p: any) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      {/* Banners */}
      <section className="max-w-7xl mx-auto px-4 mt-12 grid md:grid-cols-2 gap-4">
        <Link href="/shop?cat=earbuds" className="relative rounded-3xl overflow-hidden h-52 group">
          <img src="https://images.pexels.com/photos/3921827/pexels-photo-3921827.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="" />
          <div className="absolute inset-0 bg-gradient-to-l from-black/70 to-transparent flex flex-col justify-center p-6 text-white">
            <span className="text-orange-400 text-xs font-bold">کالکشن جدید</span>
            <h3 className="text-2xl font-black mt-1">هندزفری‌های نویز کنسلینگ</h3>
            <span className="mt-3 bg-white text-slate-900 text-sm font-bold px-4 py-2 rounded-xl w-fit">خرید کنید</span>
          </div>
        </Link>
        <Link href="/shop?cat=smartwatch" className="relative rounded-3xl overflow-hidden h-52 group">
          <img src="https://images.pexels.com/photos/5081914/pexels-photo-5081914.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="" />
          <div className="absolute inset-0 bg-gradient-to-l from-black/70 to-transparent flex flex-col justify-center p-6 text-white">
            <span className="text-orange-400 text-xs font-bold">تا ۲۰٪ تخفیف</span>
            <h3 className="text-2xl font-black mt-1">ساعت‌های هوشمند ۲۰۲۵</h3>
            <span className="mt-3 bg-white text-slate-900 text-sm font-bold px-4 py-2 rounded-xl w-fit">مشاهده محصولات</span>
          </div>
        </Link>
      </section>

      {/* Bestsellers */}
      <section className="max-w-7xl mx-auto px-4 mt-12">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl md:text-2xl font-black">پرفروش‌ترین‌ها</h2>
          <Link href="/shop?sort=rating" className="text-sm text-orange-600 font-bold flex items-center gap-1">مشاهده همه <ChevronLeft size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {bestsellers.map((p: any) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      {/* Newest */}
      <section className="max-w-7xl mx-auto px-4 mt-12">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl md:text-2xl font-black">جدیدترین محصولات</h2>
          <Link href="/shop" className="text-sm text-orange-600 font-bold flex items-center gap-1">مشاهده همه <ChevronLeft size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {newest.map((p: any) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      {/* Brands + Newsletter */}
      <section className="max-w-7xl mx-auto px-4 mt-12">
        <div className="bg-white rounded-3xl border p-6 md:p-8">
          <h3 className="font-black text-lg mb-4 text-center">برندهای محبوب</h3>
          <div className="flex flex-wrap justify-center gap-3">
            {["Apple", "Samsung", "Xiaomi", "Anker", "JBL", "Baseus", "Spigen", "DJI", "Marshall", "Razer"].map((b) => (
              <Link key={b} href={`/shop?brand=${b}`} className="border rounded-xl px-5 py-3 font-bold text-slate-600 hover:border-orange-400 hover:text-orange-600 transition">{b}</Link>
            ))}
          </div>
        </div>
        <div className="mt-6 bg-slate-900 rounded-3xl p-6 md:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-black text-xl">عضو خبرنامه شوید</h3>
            <p className="text-slate-400 text-sm mt-1">از جدیدترین محصولات و تخفیف‌ها زودتر از همه باخبر شوید. ۱۰٪ تخفیف اولین خرید!</p>
          </div>
          <form className="flex w-full md:w-auto bg-white rounded-xl overflow-hidden" action="/shop">
            <input placeholder="ایمیل شما..." className="flex-1 md:w-72 px-4 py-3 text-slate-900 text-sm outline-none" />
            <button className="bg-orange-600 px-6 font-bold text-sm">عضویت</button>
          </form>
        </div>
      </section>
    </div>
  );
}
