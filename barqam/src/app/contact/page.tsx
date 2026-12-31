import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import {
  ClockIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  TruckIcon,
} from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تماس با ما",
  description:
    "پشتیبانی تلفنی، فرم تماس، آدرس انبار و فروشگاه حضوری برقام — پاسخ‌گویی ۹ صبح تا ۹ شب در تمام روزهای هفته.",
};

const FAQ = [
  {
    q: "هزینه ارسال لوازم سنگین چقدر است؟",
    a: "برای سفارش‌های بالای ۲۰ میلیون تومان ارسال رایگان است. در غیر این صورت هزینه باربری تخصصی ۲۹۰ هزار تومان و برای شهرستان‌ها بر اساس تعرفه تیپاکس محاسبه می‌شود.",
  },
  {
    q: "نصب کولر گازی و پکیج شامل گارانتی می‌شود؟",
    a: "بله. نصب باید توسط تکنسین مورد تأیید انجام شود؛ در غیر این صورت گارانتی کمپرسور باطل می‌گردد. هزینه نصب کولر گازی بسته به متراژ لوله‌کشی از ۱٫۲ میلیون تومان شروع می‌شود.",
  },
  {
    q: "امکان بازگرداندن کالا وجود دارد؟",
    a: "تا ۷ روز پس از تحویل، در صورت ایراد فنی یا مغایرت با سفارش، کالا با هماهنگی پشتیبانی و باربری رایگان بازگردانده و مبلغ حداکثر تا ۷۲ ساعت مسترد می‌شود.",
  },
  {
    q: "فاکتور رسمی صادر می‌کنید؟",
    a: "بله. برای اشخاص حقوقی فاکتور رسمی با ارزش افزوده صادر می‌شود؛ کافی است شناسه ملی و کد اقتصادی را در بخش توضیحات سفارش بنویسید.",
  },
  {
    q: "خرید اقساطی برای چه کالاهایی ممکن است؟",
    a: "تمام کالاهای بالای ۱۰ میلیون تومان شامل یخچال، لباسشویی، ظرفشویی، کولر گازی، پکیج و تلویزیون با پیش‌پرداخت ۳۰ درصد و اقساط تا ۳۶ ماه قابل خرید هستند.",
  },
];

export default function ContactPage() {
  return (
    <div className="container-x py-8">
      <header className="mb-8 overflow-hidden rounded-3xl bg-brand-950 p-6 text-sand-100 md:p-9">
        <span className="chip bg-accent-400 text-brand-950">پشتیبانی ۹ تا ۲۱</span>
        <h1 className="mt-4 text-2xl font-black text-sand-50 md:text-3xl">تماس با برقام</h1>
        <p className="mt-3 max-w-2xl text-[13px] leading-8 text-sand-300">
          سؤال فنی، پیگیری سفارش، درخواست تکنسین یا مشاوره خرید اقساطی — از هر کانالی که
          راحت‌ترید با ما در ارتباط باشید.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            icon: PhoneIcon,
            title: "تلفن پشتیبانی",
            lines: ["۰۲۱-۹۱۰۰۹۲۰۰", "۰۲۱-۹۱۰۰۹۲۰۱ (خدمات پس از فروش)"],
          },
          {
            icon: MailIcon,
            title: "ایمیل",
            lines: ["sales@barqam.shop", "support@barqam.shop"],
          },
          {
            icon: PinIcon,
            title: "فروشگاه و انبار مرکزی",
            lines: ["تهران، میرداماد، برج پایتخت، طبقه ۴", "انبار: جاده مخصوص کرج، شهرک صنعتی چهاردانگه"],
          },
          {
            icon: ClockIcon,
            title: "ساعات کاری",
            lines: ["شنبه تا پنجشنبه: ۹ تا ۲۱", "جمعه‌ها: ۱۰ تا ۱۶ (فقط ارسال اکسپرس)"],
          },
        ].map((c) => (
          <div key={c.title} className="card-soft p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <c.icon className="h-5 w-5" />
            </span>
            <h2 className="mt-3.5 text-[13.5px] font-extrabold text-ink">{c.title}</h2>
            <ul className="mt-2 space-y-1 text-[12px] leading-6 text-ink-soft">
              {c.lines.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <ContactForm />

        <aside className="space-y-4">
          <div className="overflow-hidden rounded-3xl bg-sand-100 ring-1 ring-sand-200">
            <div className="grid-noise relative h-44 bg-brand-900/10">
              <div className="absolute inset-0 grid place-items-center">
                <div className="text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-800 text-accent-300">
                    <PinIcon className="h-6 w-6" />
                  </span>
                  <p className="mt-2 text-[12px] font-bold text-ink">تهران، میرداماد</p>
                  <p className="text-[11px] text-ink-soft">برج پایتخت، طبقه ۴، واحد ۱۲</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-4">
              <p className="flex items-center gap-2 text-[12px] font-bold text-ink">
                <TruckIcon className="h-4 w-4 text-brand-600" />
                مراجعه حضوری با هماهنگی قبلی
              </p>
              <p className="mt-1.5 text-[11.5px] leading-6 text-ink-soft">
                نمایشگاه دائمی محصولات در انبار چهاردانگه دایر است؛ برای بازدید از کالاهای
                سنگین حتماً از قبل هماهنگ کنید.
              </p>
              <a
                href="tel:02191009200"
                dir="ltr"
                className="btn btn-ghost mt-3 h-9 w-full text-[12px]"
              >
                ۰۲۱-۹۱۰۰۹۲۰۰
              </a>
            </div>
          </div>

          <Link href="/installment" className="card-soft block p-4 transition hover:ring-brand-300">
            <p className="text-[13px] font-extrabold text-ink">مشاوره خرید اقساطی</p>
            <p className="mt-1.5 text-[11.5px] leading-6 text-ink-soft">
              شرایط اعتبارسنجی، مدارک لازم و محاسبه قسط ماهانه را در صفحه خرید اقساطی
              ببینید.
            </p>
            <span className="mt-2 inline-block text-[12px] font-bold text-brand-700">
              مشاهده صفحه اقساط ←
            </span>
          </Link>
        </aside>
      </div>

      <section className="mt-12">
        <h2 className="text-lg font-extrabold text-ink">پرسش‌های پرتکرار</h2>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {FAQ.map((f) => (
            <details key={f.q} className="card-soft group p-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13px] font-bold text-ink">
                {f.q}
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-sand-100 text-brand-700 transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-[12.5px] leading-8 text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
