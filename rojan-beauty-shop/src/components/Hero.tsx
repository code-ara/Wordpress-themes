import Image from "next/image";
import Link from "next/link";

import { Rating } from "@/components/Rating";
import { ArrowLeft, ShieldIcon, SparkleIcon, TruckIcon } from "@/components/Icons";
import type { ProductData } from "@/lib/types";
import { discountPercent, formatPrice, px } from "@/lib/utils";

export function Hero({ featured }: { featured: ProductData | null }) {
  const avg = featured && featured.reviewCount ? featured.rating / 10 : 0;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-cream-50 to-cream-50">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full bg-brand-200/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-40 size-[28rem] rounded-full bg-plum-200/30 blur-3xl"
      />

      <div className="container-x relative grid items-center gap-10 py-12 lg:grid-cols-12 lg:gap-6 lg:py-20">
        <div className="animate-fade-up lg:col-span-6">
          <span className="chip gap-2 bg-white/80 text-brand-700 ring-1 ring-brand-200">
            <SparkleIcon className="size-3.5" />
            کالکشن پاییز و زمستان ۱۴۰۴ رسید
          </span>

          <h1 className="mt-5 text-[clamp(2.1rem,6vw,3.7rem)] font-black leading-[1.25] tracking-tight text-plum-950">
            زیبایی تو،
            <br />
            با <span className="bg-gradient-to-l from-brand-600 via-brand-500 to-gold-500 bg-clip-text text-transparent">اصالت</span>{" "}
            کامل می‌شود
          </h1>

          <p className="mt-5 max-w-lg text-[14.5px] leading-8 text-plum-600">
            بیش از ۲۰۰ محصول آرایشی و مراقبتی از معتبرترین برندهای دنیا، همگی اصل، با بچ‌کد
            قابل استعلام و ضمانت بازگشت ۷ روزه. روتین مناسب پوستت را با مشاوره رایگان کارشناسان
            رُژان پیدا کن.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/shop" className="btn btn-primary h-13 px-7 text-sm">
              مشاهده فروشگاه
              <ArrowLeft className="size-4.5" />
            </Link>
            <Link
              href="/blog"
              className="btn btn-ghost h-13 px-7 text-sm"
            >
              راهنمای انتخاب روتین
            </Link>
          </div>

          <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
            {[
              { value: "۱۲۰٬۰۰۰+", label: "مشتری وفادار" },
              { value: "۴٫۸ از ۵", label: "امتیاز رضایت" },
              { value: "۱۰۰٪", label: "کالای اصل" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-plum-100 bg-white/70 px-4 py-3 backdrop-blur"
              >
                <p className="text-lg font-black text-plum-950">{stat.value}</p>
                <p className="mt-0.5 text-[11.5px] font-semibold text-plum-500">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-semibold text-plum-500">
            <span className="flex items-center gap-1.5">
              <TruckIcon className="size-4 text-brand-500" />
              ارسال همان روز در تهران
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldIcon className="size-4 text-brand-500" />
              ضمانت بازگشت ۷ روزه
            </span>
          </div>
        </div>

        <div className="relative lg:col-span-6">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-md lg:max-w-none">
            <div
              aria-hidden
              className="absolute inset-0 rotate-3 rounded-[3rem] bg-gradient-to-br from-brand-300/60 to-plum-300/40"
            />
            <Image
              src={px(2823975, 1000, 1250)}
              alt="مدل با آرایش حرفه‌ای محصولات رُژان"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 520px"
              className="rounded-[3rem] object-cover shadow-lift"
            />

            <div className="animate-float absolute -right-3 top-10 hidden rounded-2xl bg-white/95 p-3 shadow-lift backdrop-blur sm:block lg:-right-8">
              <p className="text-[10.5px] font-bold text-plum-400">امتیاز کاربران</p>
              <div className="mt-1 flex items-center gap-2">
                <Rating value={4.8} size="md" />
                <span className="text-[13px] font-black text-plum-900">۴٫۸</span>
              </div>
              <p className="mt-1 text-[10.5px] text-plum-400">از ۳٬۲۴۰ نظر ثبت‌شده</p>
            </div>

            {featured && (
              <Link
                href={`/product/${featured.slug}`}
                className="absolute -left-2 bottom-8 flex w-[16.5rem] items-center gap-3 rounded-3xl bg-white/95 p-3 shadow-lift backdrop-blur transition hover:-translate-y-1 sm:-left-6"
              >
                <Image
                  src={featured.images[0] ?? ""}
                  alt={featured.name}
                  width={200}
                  height={200}
                  className="size-16 shrink-0 rounded-2xl object-cover"
                />
                <div className="min-w-0">
                  <p className="text-[10.5px] font-bold text-brand-600">پیشنهاد امروز</p>
                  <p className="line-clamp-1 text-[12.5px] font-extrabold text-plum-900">
                    {featured.name}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <p className="text-[13px] font-black text-plum-950">
                      {formatPrice(featured.price)}
                      <span className="ms-1 text-[9.5px] font-semibold text-plum-400">تومان</span>
                    </p>
                    {discountPercent(featured.price, featured.oldPrice) > 0 && (
                      <span className="chip bg-brand-50 px-1.5 py-0 text-[9.5px] text-brand-700">
                        {discountPercent(featured.price, featured.oldPrice).toLocaleString("fa-IR")}٪−
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            )}

            <div className="absolute -bottom-4 right-6 hidden items-center gap-2 rounded-full bg-plum-950/90 px-4 py-2.5 text-[11.5px] font-bold text-cream-100 shadow-lift backdrop-blur lg:flex">
              <SparkleIcon className="size-4 text-gold-400" />
              مشاوره رایگان پوست و مو
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
