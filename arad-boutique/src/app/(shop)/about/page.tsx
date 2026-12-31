import type { Metadata } from "next";
import Link from "next/link";
import { Award, Clock, Gem, HeartHandshake, Mail, MapPin, Phone, Scissors } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { STORE } from "@/lib/constants";
import { asset } from "@/lib/format";

export const metadata: Metadata = { title: "درباره ما و تماس" };

const VALUES = [
  { icon: Gem, title: "کیفیت بی‌چون‌وچرا", text: "تمام پارچه‌ها و چرم‌ها پیش از تولید، آزمایش کیفی می‌شوند." },
  { icon: Scissors, title: "دوخت اختصاصی", text: "کت و شلوارهای آراد تیلورینگ توسط خیاطان باتجربه دوخته می‌شوند." },
  { icon: HeartHandshake, title: "مشتری‌مداری", text: "مشاوره رایگان استایل و انتخاب سایز، قبل و بعد از خرید." },
  { icon: Award, title: "ضمانت اصالت", text: "اصالت و کیفیت تمام محصولات را تضمین می‌کنیم." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader title="درباره بوتیک آراد" crumbs={[{ label: "خانه", href: "/" }, { label: "درباره ما" }]} />

      <section className="container-x grid items-center gap-12 py-16 lg:grid-cols-2">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-brand-600">از سال ۱۳۸۸</p>
          <h2 className="mt-3 text-3xl font-black leading-[1.5]">ما لباس نمی‌فروشیم؛ اعتمادبه‌نفس می‌دوزیم.</h2>
          <p className="mt-6 leading-8 text-stone-600">
            بوتیک آراد کار خود را با یک فروشگاه کوچک در خیابان ولیعصر تهران آغاز کرد. امروز پس از بیش از یک دهه، با تکیه بر
            تجربه، سلیقه و همکاری با بهترین تولیدکنندگان داخلی و خارجی، مجموعه‌ای کامل از پوشاک و اکسسوری مردانه را عرضه
            می‌کنیم.
          </p>
          <p className="mt-4 leading-8 text-stone-600">
            فروشگاه اینترنتی آراد این امکان را فراهم کرده تا آقایان در سراسر ایران، با همان کیفیت و خدمات بوتیک حضوری، خریدی
            مطمئن و لذت‌بخش را تجربه کنند.
          </p>
          <Link href="/shop" className="btn btn-dark mt-8 px-8">
            مشاهده محصولات
          </Link>
        </div>
        <div className="relative h-96 overflow-hidden rounded-3xl lg:h-[480px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/images/hero-1.jpg")} alt="بوتیک آراد" className="absolute inset-0 h-full w-full object-cover" />
        </div>
      </section>

      <section className="bg-cream py-16">
        <div className="container-x grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-2xl bg-white p-6">
              <v.icon size={28} className="text-brand-600" />
              <h3 className="mt-4 font-bold">{v.title}</h3>
              <p className="mt-2 text-sm leading-7 text-stone-600">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-16">
        <h2 className="mb-8 text-2xl font-extrabold">تماس با ما</h2>
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <ul className="space-y-4">
            {[
              { icon: MapPin, label: "آدرس بوتیک", value: STORE.address },
              { icon: Phone, label: "تلفن", value: STORE.phone, ltr: true },
              { icon: Phone, label: "موبایل / واتساپ", value: STORE.mobile, ltr: true },
              { icon: Mail, label: "ایمیل", value: STORE.email, ltr: true },
              { icon: Clock, label: "ساعات کاری", value: STORE.hours },
            ].map((c) => (
              <li key={c.label} className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream text-brand-600">
                  <c.icon size={20} />
                </span>
                <span>
                  <span className="block text-xs text-stone-500">{c.label}</span>
                  <span className="mt-1 block text-sm font-semibold leading-7" dir={c.ltr ? "ltr" : undefined}>
                    {c.value}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <div className="min-h-80 overflow-hidden rounded-2xl border border-stone-200">
            <iframe
              title="نقشه بوتیک آراد"
              src="https://www.openstreetmap.org/export/embed.html?bbox=51.4040%2C35.7380%2C51.4200%2C35.7480&layer=mapnik&marker=35.743%2C51.412"
              className="h-full min-h-80 w-full"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </>
  );
}
