import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Hero, Features, CategoryGrid, Amazing, ProductTabs, ClinicBanner, BrandStrip, BlogTeaser, Testimonials, Newsletter } from "@/components/HomeSections";
import { getProductsFromDb } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // warm db (ignore errors, page uses static catalog for speed)
  try { await getProductsFromDb(); } catch {}
  return (
    <>
      <Header />
      <main className="pb-4">
        <Hero />
        <Features />
        <CategoryGrid />
        <Amazing />
        <ProductTabs />
        <ClinicBanner />
        <BrandStrip />
        <BlogTeaser />
        <Testimonials />
        <Newsletter />
        {/* SEO text */}
        <section className="mx-auto max-w-7xl px-4 mt-10">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 md:p-8 text-[13px] leading-7 text-slate-500">
            <h2 className="font-black text-slate-800 text-[16px] mb-3">طب‌کالا؛ فروشگاه اینترنتی کالاپزشکی و تجهیزات پزشکی</h2>
            <p>
              طب‌کالا با بیش از یک دهه تجربه، مرجع تخصصی خرید <b>تجهیزات پزشکی خانگی و بیمارستانی</b> است؛ از فشارسنج و قندخون و تب‌سنج تا اکسیژن‌ساز، نبولایزر، ویلچر، تخت بیمار، اتوکلاو و ست جراحی. تمامی کالاها با <b>ضمانت اصالت، فاکتور رسمی و گارانتی شرکتی</b> عرضه می‌شوند و امکان <b>خرید اقساطی، عمده برای مطب و کلینیک، و ارسال به سراسر کشور</b> فراهم است. کارشناسان مهندسی پزشکی ما قبل از خرید، رایگان مشاوره می‌دهند تا دقیقاً همان چیزی را بخرید که نیاز دارید — نه بیشتر، نه کمتر.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
