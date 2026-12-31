import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import BuyBox from "@/components/BuyBox";
import ReviewBox from "@/components/ReviewBox";
import { products } from "@/lib/catalog";
import { toFa } from "@/lib/format";
import { Stars } from "@/components/ProductCard";
import { ShieldCheck, Truck, RotateCcw, Check } from "lucide-react";

export async function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const related = products.filter((x) => x.categorySlug === p.categorySlug && x.slug !== p.slug).slice(0, 4);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex items-center gap-2 text-[12.5px] text-slate-400 font-semibold mb-4 flex-wrap">
          <Link href="/" className="hover:text-teal-700">خانه</Link> /
          <Link href="/shop" className="hover:text-teal-700">فروشگاه</Link> /
          <Link href={`/shop?category=${p.categorySlug}`} className="hover:text-teal-700">{p.categoryName}</Link> /
          <span className="text-slate-700">{p.name}</span>
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 p-5 md:p-7">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <div className="rounded-2xl overflow-hidden bg-slate-100 aspect-square">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {p.gallery.slice(0, 3).map((g, i) => (
                    <img key={i} src={g} alt="" className="rounded-xl aspect-square object-cover bg-slate-100" />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[12px] font-bold text-teal-700">{p.brandName} • کد: {p.sku}</p>
                <h1 className="font-black text-[20px] md:text-[24px] leading-9 mt-2">{p.name}</h1>
                <div className="flex items-center gap-2 mt-2 text-[13px]">
                  <Stars rating={p.rating} size={15} />
                  <span className="font-bold">{toFa(p.rating)}</span>
                  <span className="text-slate-400">({toFa(p.reviewsCount)} دیدگاه • {toFa(p.soldCount)} فروش)</span>
                </div>
                <p className="text-[13.5px] text-slate-500 leading-7 mt-3">{p.shortDesc}</p>
                <div className="mt-4 space-y-2 text-[13px]">
                  {Object.entries(p.specs).slice(0, 5).map(([k, v]) => (
                    <p key={k} className="flex gap-2"><Check size={15} className="text-emerald-500 shrink-0 mt-0.5" /><span className="text-slate-400">{k}:</span><b>{v}</b></p>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2 mt-5 text-center">
                  {[
                    { icon: ShieldCheck, t: "اصالت کالا" },
                    { icon: Truck, t: "ارسال سریع" },
                    { icon: RotateCcw, t: "۷ روز بازگشت" },
                  ].map((x) => (
                    <div key={x.t} className="rounded-xl bg-slate-50 py-3 text-[11.5px] font-bold text-slate-600">
                      <x.icon size={18} className="mx-auto mb-1 text-teal-700" />{x.t}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6">
              <h2 className="font-black text-lg mb-3">معرفی و بررسی تخصصی</h2>
              <p className="text-[14px] leading-8 text-slate-600">{p.description}</p>
              <h3 className="font-black text-[15px] mt-6 mb-3">جدول مشخصات فنی</h3>
              <div className="rounded-2xl overflow-hidden border border-slate-100">
                {Object.entries(p.specs).map(([k, v], i) => (
                  <div key={k} className={`grid grid-cols-3 text-[13px] ${i % 2 ? "bg-white" : "bg-slate-50"}`}>
                    <span className="p-3 font-bold text-slate-500">{k}</span>
                    <span className="col-span-2 p-3 font-semibold">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            <ReviewBox slug={p.slug} />
          </div>

          <div className="lg:sticky lg:top-36 h-fit">
            <BuyBox p={p} />
            <div className="bg-white rounded-2xl border border-slate-100 p-4 mt-3 text-[12.5px] leading-6 text-slate-500">
              <p className="font-black text-slate-700 mb-1">فروشنده: طب‌کالا (رسمی)</p>
              <p>✓ فاکتور رسمی و گارانتی شرکتی</p>
              <p>✓ امکان خرید عمده و سازمانی: <a href="tel:02191009000" className="text-teal-700 font-bold" dir="ltr">021-91009000</a></p>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="font-black text-[20px] mb-4">کالاهای مرتبط</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {related.map((r) => <ProductCard key={r.slug} p={r} />)}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
