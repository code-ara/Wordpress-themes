import type { Metadata } from "next";
import Link from "next/link";
import { InstallmentCalculator } from "@/components/InstallmentCalculator";
import { CardIcon, CheckIcon, ClockIcon, ShieldIcon, ToolIcon } from "@/components/icons";
import { getFeatured } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "خرید اقساطی لوازم خانگی",
  description:
    "محاسبه آنلاین قسط ماهانه، شرایط اعتبارسنجی و مدارک لازم برای خرید اقساطی یخچال، لباسشویی، کولر گازی و تلویزیون تا ۳۶ ماه.",
};

const STEPS = [
  {
    icon: CardIcon,
    title: "۱. انتخاب کالا و ثبت درخواست",
    text: "کالای مورد نظر را به سبد اضافه کنید و در مرحله پرداخت، گزینه «خرید اقساطی» را انتخاب کنید.",
  },
  {
    icon: ClockIcon,
    title: "۲. اعتبارسنجی یک‌روزه",
    text: "فرم اعتبارسنجی را با کد ملی و چک صیادی بنفش تکمیل کنید؛ نتیجه حداکثر یک روز کاری اعلام می‌شود.",
  },
  {
    icon: ShieldIcon,
    title: "۳. تأیید و انعقاد قرارداد",
    text: "پس از تأیید، قرارداد دیجیتال امضا و پیش‌پرداخت ۳۰ درصد از حساب شما کسر می‌شود.",
  },
  {
    icon: ToolIcon,
    title: "۴. ارسال و نصب کالا",
    text: "کالا با باربری اختصاصی ارسال و در صورت درخواست، توسط تکنسین رسمی نصب می‌شود.",
  },
];

const RULES = [
  "حداقل مبلغ سفارش برای خرید اقساطی ۱۰ میلیون تومان است.",
  "سقف اقساط ۳۶ ماه و پیش‌پرداخت حداقل ۳۰ درصد مبلغ کالا است.",
  "چک صیادی بنفش به تعداد اقساط یا سفته معادل، به‌عنوان تضمین دریافت می‌شود.",
  "کارمزد سالانه تسهیلات ۲۳ درصد محاسبه و روی اقساط تقسیم می‌شود.",
  "امکان تسویه زودهنگام با کسر کارمزد باقی‌مانده وجود دارد.",
  "خرید اقساطی فقط برای اشخاص حقیقی با سابقه اعتباری بدون چک برگشتی فعال است.",
];

export default async function InstallmentPage() {
  const products = await getFeatured(4);

  return (
    <div className="container-x py-8">
      <div className="mb-8 overflow-hidden rounded-3xl bg-gradient-to-l from-brand-900 to-brand-950 p-6 text-sand-100 md:p-9">
        <span className="chip bg-accent-400 text-brand-950">اقساط ۶ تا ۳۶ ماهه</span>
        <h1 className="mt-4 text-2xl font-black leading-snug text-sand-50 md:text-[2rem]">
          خرید اقساطی لوازم خانگی سنگین، بدون ضامن
        </h1>
        <p className="mt-3 max-w-2xl text-[13px] leading-8 text-sand-300">
          یخچال فریزر، لباسشویی، ظرفشویی، کولر گازی و پکیج دیواری را با پیش‌پرداخت ۳۰ درصد
          و اقساط ماهانه بخرید. محاسبه‌گر زیر را بر اساس بودجه ماهانه‌تان تنظیم کنید تا
          ببینید کدام مدل در توان پرداخت شماست.
        </p>
      </div>

      <InstallmentCalculator products={products} />

      <section className="mt-12">
        <h2 className="text-lg font-extrabold text-ink">مراحل خرید اقساطی</h2>
        <ol className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.title} className="card-soft p-5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <s.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3.5 text-[13.5px] font-bold text-ink">{s.title}</h3>
              <p className="mt-2 text-[12px] leading-7 text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="card-soft p-6">
          <h2 className="text-lg font-extrabold text-ink">قوانین و شرایط</h2>
          <ul className="mt-4 space-y-2.5">
            {RULES.map((r) => (
              <li key={r} className="flex gap-2.5 text-[12.5px] leading-7 text-ink-soft">
                <CheckIcon className="mt-1.5 h-4 w-4 shrink-0 text-brand-600" />
                {r}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-accent-50 p-6 ring-1 ring-accent-200">
          <h2 className="text-lg font-extrabold text-accent-900">مدارک لازم</h2>
          <ul className="mt-4 space-y-2 text-[12.5px] leading-7 text-accent-900/85">
            <li>· تصویر کارت ملی و شناسنامه</li>
            <li>· چک صیادی بنفش یا سفته معادل مبلغ تسهیلات</li>
            <li>· فیش حقوقی یا گردش حساب سه ماه اخیر</li>
            <li>· قبض آب، برق یا گاز به نام متقاضی (احراز سکونت)</li>
            <li>· شماره حساب شبا برای بازگشت مازاد پرداختی</li>
          </ul>
          <Link href="/contact" className="btn btn-primary mt-5 h-10 w-full text-[12.5px]">
            درخواست مشاوره اقساط
          </Link>
          <p className="mt-3 text-[11px] leading-6 text-accent-900/70">
            کارشناسان اعتباری برقام از ۹ صبح تا ۹ شب پاسخگوی شما هستند: ۰۲۱-۹۱۰۰۹۲۰۰
          </p>
        </div>
      </section>
    </div>
  );
}
