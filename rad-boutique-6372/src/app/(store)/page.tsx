import Link from "next/link";
import { ArrowIcon, CheckIcon, ReturnIcon, ScissorsIcon, TruckIcon, WalletIcon } from "@/components/icons";
import { ProductGrid } from "@/components/product-card";
import { Tape } from "@/components/tape";
import { getCategories, getFeaturedProducts, getSaleProducts } from "@/lib/data";
import { effectivePrice, formatPrice, persianSeasonLabel, toFa } from "@/lib/format";
import { sized } from "@/lib/images";

export const dynamic = "force-dynamic";

const PERKS = [
  { icon: TruckIcon, title: "ارسال به همهٔ استان‌ها", text: "رایگان برای خرید بالای ۵ میلیون تومان" },
  { icon: ReturnIcon, title: "۷ روز مهلت تعویض", text: "اگر سایز یا رنگ مناسب نبود" },
  { icon: ScissorsIcon, title: "اصلاح سایز رایگان", text: "قد آستین، قد شلوار و دور کمر" },
  { icon: WalletIcon, title: "پرداخت هنگام تحویل", text: "در همهٔ شهرها" },
];

function SectionHead({
  title,
  sub,
  href,
  linkLabel,
}: {
  title: string;
  sub?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <h2 className="display text-4xl sm:text-5xl">{title}</h2>
        {sub && <p className="mt-2 text-[15px] text-muted">{sub}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group inline-flex items-center gap-2 border-b border-ink/30 pb-1 text-[15px] font-semibold transition-colors hover:border-ink"
        >
          {linkLabel}
          <ArrowIcon className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [categories, featured, sale] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getSaleProducts(4),
  ]);
  const season = persianSeasonLabel();
  const heroProduct = featured.find((p) => p.categorySlug === "suits" && p.stock > 0) ?? null;

  return (
    <>
      {/* Hero */}
      <section className="on-dark relative overflow-hidden bg-flannel text-chalk">
        <div className="pinstripe absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col justify-center px-4 pt-12 pb-10 sm:px-6 lg:col-span-6 lg:px-0 lg:py-24 xl:py-28">
            <p className="rise flex items-center gap-3 text-sm text-tape">
              <span className="h-px w-10 bg-tape" aria-hidden="true" />
              کلکسیون {season}
            </p>
            <h1
              className="display rise mt-5 text-[46px] leading-[1.12] font-bold sm:text-6xl xl:text-[76px]"
              style={{ animationDelay: "80ms" }}
            >
              کت‌وشلوار،
              <br />
              آن‌طور که باید بنشیند.
            </h1>
            <p
              className="rise mt-6 max-w-md text-base leading-8 text-white/75 lg:text-[17px]"
              style={{ animationDelay: "160ms" }}
            >
              پارچهٔ پشمی، دوخت نیمه‌کانواس و اصلاح سایز رایگان در آتلیهٔ راد. از پیراهن تا کفش، هر چه برای یک
              ظاهر مرتب لازم است همین‌جاست.
            </p>
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
              <Link href="/shop" className="btn btn-tape">
                دیدن کلکسیون
                <ArrowIcon className="h-[18px] w-[18px]" />
              </Link>
              <Link href="/shop?cat=suits" className="btn btn-outline-light">
                کت‌وشلوارها
              </Link>
            </div>
          </div>

          <div className="relative min-h-[400px] sm:min-h-[480px] lg:col-span-5 lg:col-start-8 lg:min-h-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero.jpg"
              alt="کت پشمی زغالی روی مانکن خیاطی، با متر زرد روی یقه"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
            <div
              className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-flannel to-transparent lg:hidden"
              aria-hidden="true"
            />
            <div
              className="absolute inset-y-0 right-0 hidden w-28 bg-gradient-to-l from-flannel to-transparent lg:block"
              aria-hidden="true"
            />
            <div
              className="absolute inset-y-0 left-0 hidden w-36 bg-gradient-to-r from-flannel to-transparent lg:block"
              aria-hidden="true"
            />
            {heroProduct && (
              <Link
                href={`/product/${heroProduct.slug}`}
                className="group absolute bottom-5 left-4 max-w-[78%] bg-chalk px-4 py-3 text-ink shadow-xl transition-transform hover:-translate-y-0.5 sm:left-6 lg:left-0"
              >
                <span className="block text-xs text-muted">در تصویر</span>
                <span className="mt-0.5 block text-[15px] font-semibold">{heroProduct.name}</span>
                <span className="mt-0.5 flex items-center gap-2 text-sm">
                  {formatPrice(effectivePrice(heroProduct))}
                  <ArrowIcon className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </span>
              </Link>
            )}
          </div>
        </div>
        <Tape className="relative" />
      </section>

      {/* Perks */}
      <section aria-label="مزایای خرید از راد" className="border-b border-line bg-chalk">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3 py-5 lg:py-6">
              <Icon className="mt-0.5 h-6 w-6 shrink-0 text-tape-deep" />
              <div>
                <p className="text-[14.5px] leading-6 font-semibold">{title}</p>
                <p className="text-[13px] leading-6 text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <SectionHead title="دسته‌بندی‌ها" href="/shop" linkLabel="همهٔ محصولات" />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:auto-rows-[236px] lg:grid-cols-5">
          {categories.map((c, i) => {
            const big = i === 0;
            return (
              <Link
                key={c.id}
                href={`/shop?cat=${c.slug}`}
                className={`group relative block overflow-hidden bg-flannel ${
                  big ? "col-span-2 aspect-[16/11] lg:row-span-2 lg:aspect-auto" : "aspect-[4/5] lg:aspect-auto"
                }`}
              >
                {c.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sized(c.image, big ? 900 : 520, big ? 1000 : 650)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                  />
                )}
                <span
                  className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-transparent"
                  aria-hidden="true"
                />
                <span className="absolute inset-x-0 bottom-0 p-4 text-chalk lg:p-5">
                  <span className={`display block ${big ? "text-4xl lg:text-5xl" : "text-[26px] lg:text-3xl"}`}>
                    {c.name}
                  </span>
                  <span className="mt-1 block text-[13px] text-white/75">
                    {big ? c.blurb : `${toFa(c.productCount)} محصول`}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <SectionHead
            title="منتخب راد"
            sub="چیزهایی که مشتری‌ها بیشتر از همه برمی‌دارند."
            href="/shop?sort=popular"
            linkLabel="پرفروش‌ترین‌ها"
          />
          <div className="mt-8">
            <ProductGrid products={featured} />
          </div>
        </section>
      )}

      {/* Atelier */}
      <section className="on-dark mt-20 bg-ink text-chalk lg:mt-28">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
          <div className="relative min-h-[280px] sm:min-h-[380px] lg:min-h-[540px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/atelier.jpg"
              alt="دست خیاط که با صابون خیاطی روی پارچهٔ پشمی زغالی خط می‌کشد"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-14 lg:py-20">
            <p className="text-sm text-tape">آتلیهٔ راد</p>
            <h2 className="display mt-3 text-4xl sm:text-5xl">هر کت، به اندازهٔ صاحبش</h2>
            <p className="mt-5 max-w-lg leading-8 text-white/75">
              کت‌وشلوار آماده کمتر پیش می‌آید که از اول دقیق بنشیند. برای همین هر چه از راد بخرید، در آتلیهٔ خودمان
              به اندازهٔ شما درمی‌آید و هزینه‌ای ندارد.
            </p>
            <ul className="mt-7 max-w-lg space-y-3 text-[15px]">
              {[
                "کوتاه و بلند کردن قد آستین و قد شلوار",
                "تنگ و گشاد کردن دور کمر تا چهار سانتی‌متر",
                "تحویل سه‌روزه؛ برای سفارش اینترنتی، اندازه‌ها را در توضیحات سفارش بنویسید",
              ].map((line) => (
                <li key={line} className="flex gap-3">
                  <CheckIcon className="mt-1 h-5 w-5 shrink-0 text-tape" />
                  <span className="text-white/85">{line}</span>
                </li>
              ))}
            </ul>
            <Link href="/about#atelier" className="btn btn-outline-light mt-9 self-start">
              آتلیه چطور کار می‌کند
            </Link>
          </div>
        </div>
      </section>

      {/* Sale */}
      {sale.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <SectionHead
            title="حراج فصل"
            sub="تا تمام شدن موجودی، با همان ضمانت تعویض و اصلاح سایز."
            href="/shop?sale=1"
            linkLabel="همهٔ کالاهای حراجی"
          />
          <div className="mt-8">
            <ProductGrid products={sale} />
          </div>
        </section>
      )}
    </>
  );
}
