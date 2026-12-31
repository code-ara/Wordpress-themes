"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Star, ShoppingCart, ShieldCheck, Truck, RefreshCcw, Heart, Share2, Check } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, CATEGORIES } from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";

export default function ProductPage() {
  const { slug } = useParams();
  const { add } = useCart();
  const [product, setProduct] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [img, setImg] = useState("");
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<"desc" | "specs" | "reviews">("desc");
  const [liked, setLiked] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    fetch(`/api/products`)
      .then((r) => r.json())
      .then((d) => {
        const p = d.products.find((x: any) => x.slug === slug);
        setProduct(p || null);
        if (p) {
          setImg(p.image);
          const catSlug = p.category?.slug || p.categorySlug;
          setRelated(d.products.filter((x: any) => x.id !== p.id && (x.category?.slug === catSlug || x.categorySlug === catSlug)).slice(0, 4));
        }
      });
  }, [slug]);

  if (!product) return <div className="max-w-7xl mx-auto px-4 py-20 text-center"><div className="animate-pulse">در حال بارگذاری محصول...</div></div>;

  const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
  const images = [product.image, ...(product.images || [])].filter((v, i, a) => a.indexOf(v) === i);
  const specs = product.specs || {};

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <CartDrawer />
      <div className="text-xs text-slate-500 mb-4">خانه / فروشگاه / {product.category?.name || CATEGORIES.find((c) => c.slug === product.categorySlug)?.name || ""} / <span className="text-slate-800 font-medium">{product.name}</span></div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Gallery */}
        <div>
          <div className="bg-white rounded-3xl border overflow-hidden relative">
            <img src={img} alt={product.name} className="w-full aspect-square object-cover" />
            {discount > 0 && <span className="absolute top-4 right-4 bg-rose-600 text-white font-bold px-3 py-1.5 rounded-full text-sm">٪{discount} تخفیف</span>}
          </div>
          <div className="flex gap-3 mt-3">
            {images.map((src: string) => (
              <button key={src} onClick={() => setImg(src)} className={`w-20 h-20 rounded-xl overflow-hidden border-2 ${img === src ? "border-orange-500" : "border-transparent"}`}>
                <img src={src} className="w-full h-full object-cover" alt="" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="bg-white rounded-3xl border p-6">
          <div className="flex items-center gap-2 text-xs">
            <span className="bg-slate-100 px-2 py-1 rounded-full">{product.brand}</span>
            <span className="flex items-center gap-1"><Star size={14} className="fill-amber-400 text-amber-400" /> {product.rating} • {product.reviewsCount} دیدگاه</span>
            {product.stock > 0 ? <span className="text-emerald-600 font-bold">موجود در انبار ({product.stock} عدد)</span> : <span className="text-rose-600 font-bold">ناموجود</span>}
          </div>
          <h1 className="text-2xl font-black mt-3 leading-9">{product.name}</h1>

          <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4 mt-5 space-y-2 text-sm">
            <div className="flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-600" /> گارانتی اصالت و سلامت فیزیکی کالا</div>
            <div className="flex items-center gap-2"><Truck size={16} className="text-orange-600" /> ارسال سریع تهران (همان روز) و شهرستان (۲ تا ۳ روز کاری)</div>
            <div className="flex items-center gap-2"><RefreshCcw size={16} className="text-blue-600" /> ۷ روز مهلت بازگشت بدون قید و شرط</div>
          </div>

          <div className="mt-6">
            {product.oldPrice && <div className="text-slate-400 line-through">{formatPrice(product.oldPrice)}</div>}
            <div className="flex items-end gap-2">
              <span className="text-3xl font-black text-orange-600">{formatPrice(product.price)}</span>
            </div>
            <div className="text-xs text-slate-500 mt-1">قیمت شامل مالیات بر ارزش افزوده است</div>
          </div>

          <div className="flex items-center gap-3 mt-6">
            <div className="flex items-center border rounded-xl overflow-hidden">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-3 hover:bg-slate-100 font-bold">−</button>
              <span className="w-10 text-center font-black">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="px-4 py-3 hover:bg-slate-100 font-bold">+</button>
            </div>
            <button
              disabled={product.stock === 0}
              onClick={() => { add({ id: product.id, slug: product.slug, name: product.name, brand: product.brand, price: product.price, image: product.image }, qty); setAdded(true); setTimeout(() => setAdded(false), 2000); }}
              className="flex-1 bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white py-3.5 rounded-xl font-black flex items-center justify-center gap-2"
            >
              {added ? <><Check size={20} /> به سبد اضافه شد</> : <><ShoppingCart size={20} /> افزودن به سبد خرید</>}
            </button>
            <button onClick={() => setLiked(!liked)} className={`p-3.5 rounded-xl border ${liked ? "bg-rose-600 text-white border-rose-600" : ""}`}><Heart size={20} /></button>
            <button className="p-3.5 rounded-xl border"><Share2 size={20} /></button>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6 text-center text-xs">
            {["پرداخت در محل", "ضمانت اصل بودن", "بسته‌بندی ایمن"].map((t) => (
              <div key={t} className="bg-slate-50 rounded-xl py-3 font-medium">{t}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-3xl border mt-8 overflow-hidden">
        <div className="flex border-b">
          {([["desc", "توضیحات"], ["specs", "مشخصات فنی"], ["reviews", `دیدگاه‌ها (${product.reviewsCount})`]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`px-6 py-4 font-bold text-sm border-b-2 ${tab === k ? "border-orange-600 text-orange-600" : "border-transparent text-slate-500"}`}>{l}</button>
          ))}
        </div>
        <div className="p-6">
          {tab === "desc" && <p className="leading-9 text-slate-700">{product.description}</p>}
          {tab === "specs" && (
            <div className="grid md:grid-cols-2 gap-3">
              {Object.entries(specs).map(([k, v]) => (
                <div key={k} className="flex justify-between bg-slate-50 rounded-xl px-4 py-3 text-sm"><span className="text-slate-500">{k}</span><span className="font-bold">{String(v)}</span></div>
              ))}
              {Object.keys(specs).length === 0 && <p className="text-slate-500">مشخصات فنی ثبت نشده است.</p>}
            </div>
          )}
          {tab === "reviews" && (
            <div className="space-y-4">
              {[
                { name: "علی رضایی", rate: 5, text: "کیفیت عالی، دقیقاً مثل عکس بود. ارسال هم خیلی سریع انجام شد. پیشنهاد می‌کنم.", date: "۲ روز پیش" },
                { name: "سارا محمدی", rate: 4, text: "محصول خوبیه ولی بسته‌بندی می‌تونست بهتر باشه. در کل راضی‌ام.", date: "۱ هفته پیش" },
              ].map((r) => (
                <div key={r.name} className="border rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{r.name}</span>
                    <span className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} className={i < r.rate ? "fill-amber-400 text-amber-400" : "text-slate-300"} />)}</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-2 leading-7">{r.text}</p>
                  <div className="text-xs text-slate-400 mt-2">{r.date} • خریدار تاییدشده</div>
                </div>
              ))}
              <div className="bg-slate-50 rounded-2xl p-4">
                <div className="font-bold mb-3">ثبت دیدگاه</div>
                <textarea placeholder="نظر شما درباره این محصول..." className="w-full border rounded-xl p-3 text-sm h-24 outline-none focus:border-orange-400" />
                <button className="mt-3 bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold">ارسال دیدگاه</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-10">
          <h2 className="text-xl font-black mb-4">محصولات مرتبط</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
