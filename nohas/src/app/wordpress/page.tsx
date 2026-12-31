import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Code2, Check } from "lucide-react";
import { faNum } from "@/lib/format";
import { IS_STATIC, asset } from "@/lib/paths";

export const metadata: Metadata = {
  title: "قالب وردپرس نُحاس (سازگار با ووکامرس)",
  description:
    "مشخصات قالب فروشگاهی نُحاس برای وردپرس و ووکامرس؛ پشتیبانی RTL، قلاب‌های استاندارد، سبد خرید ایجکسی و REST API.",
};

const hooks = [
  {
    hook: "add_theme_support( 'woocommerce' );",
    note: "فعال‌سازی کامل قالب برای گالری تصاویر زوم‌شونده، لایت‌باکس و دکمه‌های تعداد ووکامرس.",
  },
  {
    hook: "woocommerce_before_add_to_cart_form",
    note: "جایگاه سواچ‌های سه رنگ چاقو و گزینه‌های انتخاب متریال قبل از دکمه افزودن به سبد.",
  },
  {
    hook: "woocommerce_add_to_cart_ajax",
    note: "باز کردن خودکار کشوی سمت راست و نمایش توست خاک‌رسی پس از افزودن ایجکسی.",
  },
  {
    hook: "woocommerce_checkout_fields",
    note: "فیلدهای فارسی سفارشی‌شده کد پستی ۱۰ رقمی و موبایل ۱۱ رقمی با پلاگین ووکامرس فارسی.",
  },
];

const plugins = [
  { name: "WooCommerce 9.x", desc: "هسته فروشگاه، ۲۴ محصول ساده و متغیر در ۶ دسته‌بندی" },
  { name: "ووکامرس فارسی و PersianToolkit", desc: "تومان به‌عنوان واحد پول، ارقام فارسی و تاریخ شمسی" },
  { name: "درگاه زرین‌پال (Zarinpal Gateway)", desc: "پرداخت آنلاین امن و فیلدهای اعتبارسنجی فارسی" },
  { name: "Elementor Pro + قالب چایلد نُحاس", desc: "سفارشی‌سازی بخش‌های فرش چرخان، درب‌های دسته و چاقوی امضا" },
];

export default function WordPressGuidePage() {
  return (
    <div className="bg-paper pb-24">
      <section className="border-b border-ink bg-night py-20 text-paper md:py-28">
        <div className="mx-auto max-w-[1200px] px-5 md:px-10">
          <p className="text-xs font-bold tracking-widest text-gold">WordPress Theme • WooCommerce Ready</p>
          <h1 className="mt-4 font-serif text-4xl font-bold leading-tight md:text-6xl">
            قالب فروشگاهی «نُحاس» برای وردپرس
          </h1>
          <p className="mt-6 max-w-3xl text-sm leading-8 text-paper/80 md:text-base md:leading-9">
            این پیش‌نمایش زنده با Next.js و PostgreSQL ساخته شده تا دقیقاً همان تجربه‌ی خرید «نُحاس» را با عملکرد کامل نشان بدهد. برای استفاده در وردپرس نیز ساختار، استایل‌ها و منطق صفحات کاملاً مطابق استاندارد ووکامرس و چیدمان راست‌به‌چپ طراحی شده است.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 border border-paper bg-clay px-6 py-3.5 text-xs font-bold text-paper"
            >
              مشاهده دموی زنده فروشگاه
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <a
              href={IS_STATIC ? asset("/wp-json/wc/v3/products.json") : "/wp-json/wc/v3/products"}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 border border-gold px-6 py-3.5 text-xs font-bold text-gold hover:bg-gold hover:text-night"
            >
              <Code2 className="h-4 w-4" />
              تست خروجی زنده REST API ووکامرس
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-16 max-w-[1200px] space-y-16 px-5 md:px-10">
        {/* مشخصات فنی */}
        <section className="grid gap-8 md:grid-cols-3">
          {[
            { k: "نسخه سازگار", v: `WordPress ${faNum(6)}.${faNum(7)}+ / WooCommerce ${faNum(9)}` },
            { k: "واحد پول و اعداد", v: "تومان (IRT) و ارقام فارسی کامل در تمام مراحل" },
            { k: "مسیریابی پیشنهادی وردپرس", v: "shop / product-category / product / checkout" },
          ].map((b) => (
            <div key={b.k} className="border border-ink bg-paper-2 p-6 hard-shadow-sm">
              <p className="text-xs font-bold text-clay">{b.k}</p>
              <p className="mt-2 font-serif text-2xl font-bold">{b.v}</p>
            </div>
          ))}
        </section>

        {/* قلاب‌ها */}
        <section className="border border-ink bg-paper p-8">
          <h2 className="font-serif text-3xl font-bold">قلاب‌های استاندارد ووکامرس در قالب</h2>
          <div className="mt-6 space-y-3">
            {hooks.map((h) => (
              <div key={h.hook} className="border border-ink/20 bg-paper-2 p-4">
                <code dir="ltr" className="block text-left font-mono text-xs font-bold text-clay sm:text-sm">
                  {h.hook}
                </code>
                <p className="mt-2 text-xs text-ink-soft">{h.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* افزونه‌ها و شورتکد */}
        <section className="grid gap-8 lg:grid-cols-2">
          <div className="border border-ink bg-paper p-8">
            <h2 className="font-serif text-3xl font-bold">بسته پیشنهادی افزونه‌ها</h2>
            <ul className="mt-6 space-y-4">
              {plugins.map((p) => (
                <li key={p.name} className="flex items-start gap-3 border-b border-ink/10 pb-4">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-sage-deep" />
                  <div>
                    <p className="text-sm font-bold">{p.name}</p>
                    <p className="mt-1 text-xs text-ink-soft">{p.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-ink bg-paper p-8">
            <h2 className="font-serif text-3xl font-bold">شورتکدهای آماده نُحاس</h2>
            <p className="mt-2 text-xs leading-6 text-ink-soft">
              این شورتکدها را می‌توانید در صفحات سازنده المنتور یا ویرایشگر گوتنبرگ قرار دهید:
            </p>
            <div className="mt-5 space-y-4" dir="ltr">
              <pre className="overflow-x-auto bg-night p-4 text-left font-mono text-xs text-paper">
{`[nohas_featured limit="3" layout="signature"]
[nohas_categories columns="3" slugs="mesi,ceramic,wood"]
[products limit="6" best_selling="true" orderby="popularity"]
[nohas_cart_drawer]`}
              </pre>
            </div>
            <p className="mt-5 text-xs leading-7 text-ink-soft">
              برای دریافت خروجی داده‌ها به فرمت استاندارد ووکامرس (برای انتقال به فروشگاه وردپرسی خودتان) کافی است آدرس REST پایین را در ابزار واردات (CSV/JSON) یا Request وردپرس بخوانید.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
