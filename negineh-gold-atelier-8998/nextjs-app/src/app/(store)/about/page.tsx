import Link from "next/link";
import { getBestSellers } from "@/lib/data";
import { formatToman, toFaDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

const GALLERY = [
  {
    id: 33257668,
    title: "ویترین فروشگاه مرکزی",
    text: "نمایش محصولات در نور پردازی اختصاصی",
  },
  { id: 29043373, title: "مجموعه سرویس و نیم‌ست", text: "طرح‌های دست‌ساز و نگین‌دار" },
  { id: 29528804, title: "بخش سکه و شمش", text: "سرمایه‌گذاری با اجرت پایین" },
  { id: 20858959, title: "کارگاه ساخت", text: "طراحی و ساخت در کارگاه اختصاصی" },
];

const TIMELINE = [
  { year: "۱۳۷۸", title: "شروع با یک ویترین", text: "فعالیت با یک ویترین ۲ متری در بازار طلای عباس‌آباد آغاز شد." },
  { year: "۱۳۸۹", title: "راه‌اندازی کارگاه ساخت", text: "کارگاه اختصاصی ساخت و طراحی با ۷ استادکار تأسیس شد." },
  { year: "۱۳۹۷", title: "گواهی اصالت و آزمایشگاه", text: "همکاری با آزمایشگاه تعیین عیار و ارائه‌ی شناسنامه‌ی نگین برای هر قطعه." },
  { year: "۱۴۰۴", title: "فروشگاه آنلاین نگین", text: "راه‌اندازی فروشگاه اینترنتی با قیمت‌گذاری زنده بر پایه‌ی نرخ روز طلا." },
];

export default async function AboutPage() {
  const bestSellers = await getBestSellers(4);

  return (
    <div className="container-shop py-10">
      <section className="card overflow-hidden">
        <div className="grid md:grid-cols-[0.9fr_1.1fr]">
          <img
            src="https://images.pexels.com/photos/13582658/pexels-photo-13582658.jpeg?auto=compress&cs=tinysrgb&w=1000&h=700&fit=crop"
            alt="درباره گالری طلا نگین"
            className="h-full w-full object-cover"
          />
          <div className="p-8">
            <h1 className="text-2xl font-black leading-10 text-ink">
              ۲۵ سال همراهی شما در انتخاب <span className="gold-shine">طلای</span> درخشان
            </h1>
            <p className="mt-4 text-sm leading-8 text-ink-soft">
              گالری طلا نگین در سال ۱۳۷۸ با یک ویترین کوچک در بازار طلای عباس‌آباد تهران آغاز شد.
              امروز با کارگاه ساخت اختصاصی، آزمایشگاه تعیین عیار و تیمی از کارشناسان طلا و جواهر،
              بیش از ۱۲۴۰ سفارش موفق را به سراسر ایران ارسال کرده‌ایم.
            </p>
            <p className="mt-3 text-sm leading-8 text-ink-soft">
              باور ما ساده است: قیمت شفاف، وزن دقیق و اجرت منطقی. به همین دلیل در فروشگاه آنلاین،
              جزئیات محاسبه‌ی قیمت هر قطعه (ارزش طلای خام، اجرت، نگین و مالیات) به‌صورت کامل نمایش
              داده می‌شود.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              {[
                { value: toFaDigits(1240), label: "سفارش موفق" },
                { value: toFaDigits(25), label: "سال تجربه" },
                { value: "۴.۸/۵", label: "رضایت مشتری" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-cream p-4">
                  <div className="text-xl font-black text-gold-700">{item.value}</div>
                  <div className="mt-1 text-[12px] text-ink-soft/80">{item.label}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-gold">
                مشاهده‌ی فروشگاه
              </Link>
              <Link href="/contact" className="btn btn-outline">
                تماس با ما
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <div className="section-title">مسیر رشد نگین</div>
        <div className="grid gap-5 md:grid-cols-4">
          {TIMELINE.map((item) => (
            <div key={item.year} className="card p-5">
              <span className="badge badge-dark">{item.year}</span>
              <h3 className="mt-3 text-[15px] font-black text-ink">{item.title}</h3>
              <p className="mt-2 text-[12px] leading-7 text-ink-soft/85">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <div className="section-title">نگاهی به فروشگاه</div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {GALLERY.map((item) => (
            <div key={item.id} className="card overflow-hidden">
              <img
                src={`https://images.pexels.com/photos/${item.id}/pexels-photo-${item.id}.jpeg?auto=compress&cs=tinysrgb&w=700&h=500&fit=crop`}
                alt={item.title}
                loading="lazy"
                className="h-40 w-full object-cover"
              />
              <div className="p-4">
                <div className="text-[14px] font-black text-ink">{item.title}</div>
                <div className="mt-1 text-[12px] text-ink-soft/80">{item.text}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="card p-6">
          <h2 className="text-base font-black text-gold-800">تضمین‌های ما</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              "فاکتور رسمی با ذکر عیار، وزن، اجرت و مالیات",
              "شناسنامه‌ی نگین برای تمام جواهرات",
              "ضمانت وزن با اختلاف قابل تحمل ۰.۰۵ گرم",
              "۷ روز مهلت بازگشت بدون قید و شرط",
              "بیمه‌ی کامل مرسوله تا لحظه‌ی تحویل",
              "مشاوره‌ی تخصصی رایگان پیش از خرید",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 rounded-xl bg-cream p-3 text-[13px] font-bold text-ink-soft">
                <span className="text-gold-600">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <aside className="widget">
          <div className="widget-title">🛍️ پرفروش‌های این ماه</div>
          <ul className="space-y-4">
            {bestSellers.map((product) => (
              <li key={product.id} className="flex gap-3">
                <img
                  src={product.images[0] ?? ""}
                  alt={product.title}
                  loading="lazy"
                  className="h-14 w-14 rounded-lg object-cover"
                />
                <Link href={`/product/${product.slug}`} className="flex-1">
                  <div className="line-clamp-2 text-[13px] font-bold leading-6 hover:text-gold-600">
                    {product.title}
                  </div>
                  <div className="text-[12px] font-bold text-gold-700">
                    {formatToman(product.price)} تومان
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </section>
    </div>
  );
}
