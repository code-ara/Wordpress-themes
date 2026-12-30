import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ContactForm } from "@/components/ContactForm";
import {
  ClockIcon,
  InstagramIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  TelegramIcon,
  WhatsappIcon,
} from "@/components/Icons";
import { px } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: "راه‌های ارتباطی با فروشگاه اینترنتی رُژان بیوتی؛ تلفن، ایمیل، شبکه‌های اجتماعی و فرم تماس.",
};

const channels = [
  { icon: PhoneIcon, title: "تلفن پشتیبانی", value: "۰۲۱-۹۱۰۰۱۲۳۴", href: "tel:02191001234", note: "شنبه تا پنجشنبه ۹ تا ۲۱" },
  { icon: MailIcon, title: "ایمیل", value: "hello@rojan.beauty", href: "mailto:hello@rojan.beauty", note: "پاسخ حداکثر ۲۴ ساعته" },
  { icon: WhatsappIcon, title: "واتساپ و چت", value: "۰۹۱۲۰۰۰۱۲۳۴", href: "#", note: "مشاوره رایگان انتخاب محصول" },
  { icon: PinIcon, title: "نمایشگاه حضوری", value: "تهران، شریعتی، برج گلستان، طبقه ۷", href: "#", note: "هر روز ۱۰ تا ۲۰" },
];

const faqs = [
  {
    q: "زمان تحویل سفارش‌ها چقدر است؟",
    a: "سفارش‌های تهران با پیک فوری همان روز و سفارش‌های شهرستان با پست پیشتاز بین ۲ تا ۴ روز کاری تحویل می‌شوند.",
  },
  {
    q: "آیا محصولات اصل هستند؟",
    a: "بله. تمام کالاها از نمایندگان رسمی وارد می‌شوند و دارای بچ‌کد و هولوگرام اصالت هستند که قابل استعلام است.",
  },
  {
    q: "امکان بازگشت کالا وجود دارد؟",
    a: "تا ۷ روز پس از تحویل، در صورت مغایرت با توضیحات صفحه محصول یا نقص فیزیکی، کالا بازگردانده و وجه ظرف ۷۲ ساعت برگشت می‌خورد.",
  },
  {
    q: "هزینه ارسال چقدر است؟",
    a: "پست پیشتاز ۶۹٬۰۰۰ تومان و پیک فوری تهران ۸۹٬۰۰۰ تومان است. سفارش‌های بالای ۱٬۵۰۰٬۰۰۰ تومان رایگان ارسال می‌شوند.",
  },
];

export default function ContactPage() {
  return (
    <div className="container-x py-10">
      <header className="max-w-2xl">
        <p className="kicker">ارتباط با رُژان</p>
        <h1 className="mt-2 text-[clamp(1.6rem,4vw,2.4rem)] font-black leading-snug text-plum-950">
          هر سؤالی دارید، ما اینجاییم
        </h1>
        <p className="mt-3 text-[13.5px] leading-8 text-plum-600">
          تیم پشتیبانی رُژان بیوتی در تمام روزهای هفته از ساعت ۹ تا ۲۱ پاسخگوی شماست. برای مشاوره
          انتخاب محصول، پیگیری سفارش یا همکاری تجاری از راه‌های زیر با ما در تماس باشید.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {channels.map((channel) => (
          <a
            key={channel.title}
            href={channel.href}
            className="card group p-5 transition hover:-translate-y-1 hover:shadow-lift"
          >
            <span className="grid size-11 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
              <channel.icon className="size-5.5" />
            </span>
            <p className="mt-4 text-[12px] font-bold text-plum-400">{channel.title}</p>
            <p className="mt-1 text-[13.5px] font-extrabold leading-6 text-plum-900">{channel.value}</p>
            <p className="mt-1.5 text-[11.5px] leading-5 text-plum-500">{channel.note}</p>
          </a>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <ContactForm />

        <aside className="space-y-4">
          <div className="card overflow-hidden">
            <div className="relative aspect-[4/3]">
              <Image
                src={px(5205695, 900, 700)}
                alt="نمایشگاه رُژان بیوتی"
                fill
                sizes="(max-width: 1024px) 100vw, 320px"
                className="object-cover"
              />
            </div>
            <div className="p-5">
              <p className="text-[13.5px] font-extrabold text-plum-950">ساعات کاری</p>
              <ul className="mt-3 space-y-2 text-[12px] text-plum-600">
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ClockIcon className="size-4 text-brand-500" />
                    شنبه تا چهارشنبه
                  </span>
                  <span className="font-bold text-plum-800">۹ تا ۲۱</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ClockIcon className="size-4 text-brand-500" />
                    پنجشنبه
                  </span>
                  <span className="font-bold text-plum-800">۹ تا ۱۸</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ClockIcon className="size-4 text-brand-500" />
                    جمعه
                  </span>
                  <span className="font-bold text-emerald-600">فقط پشتیبانی آنلاین</span>
                </li>
              </ul>

              <div className="mt-4 flex items-center gap-2 border-t border-plum-100 pt-4">
                {[InstagramIcon, TelegramIcon, WhatsappIcon].map((Icon, index) => (
                  <span
                    key={index}
                    className="btn size-10 border border-plum-200 text-plum-600 transition hover:border-brand-300 hover:text-brand-600"
                  >
                    <Icon className="size-4.5" />
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-plum-950 to-brand-900 p-5 text-white">
            <p className="text-[14px] font-extrabold">سؤالات پرتکرار</p>
            <div className="mt-4 space-y-4">
              {faqs.map((faq) => (
                <details key={faq.q} className="group rounded-2xl bg-white/8 p-3.5">
                  <summary className="cursor-pointer list-none text-[12.5px] font-bold text-white transition group-open:text-brand-200">
                    {faq.q}
                  </summary>
                  <p className="mt-2 text-[11.5px] leading-6 text-cream-100/70">{faq.a}</p>
                </details>
              ))}
            </div>
            <Link
              href="/track"
              className="btn mt-5 h-11 w-full bg-white/15 text-[13px] ring-1 ring-white/25 transition hover:bg-white/25"
            >
              پیگیری سفارش من
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
