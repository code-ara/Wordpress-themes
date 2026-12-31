import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";

type FooterCategory = { slug: string; name: string };

export function SiteFooter({ categories }: { categories: FooterCategory[] }) {
  return (
    <footer className="mt-16 bg-ink text-cream">
      <div className="container-shop grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-4 flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-600 font-black text-[#241a09]">
              ن
            </span>
            <span className="text-lg font-black gold-shine">گالری طلا نگین</span>
          </div>
          <p className="text-sm leading-7 text-cream/80">
            فروشگاه تخصصی طلا و جواهر با بیش از ۲۵ سال سابقه در بازار طلای تهران. تمام محصولات با
            فاکتور رسمی، شناسنامه‌ی نگین و ضمانت اصالت ارسال می‌شوند.
          </p>
          <div className="mt-4 flex gap-2 text-lg">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10">📷</span>
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10">✈️</span>
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10">💬</span>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-base font-black text-gold-200">دسته‌بندی محصولات</h3>
          <ul className="space-y-2 text-sm text-cream/85">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link href={`/shop?category=${category.slug}`} className="hover:text-gold-300">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-base font-black text-gold-200">دسترسی سریع</h3>
          <ul className="space-y-2 text-sm text-cream/85">
            <li>
              <Link href="/shop" className="hover:text-gold-300">
                فروشگاه
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-gold-300">
                مجله طلا
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-gold-300">
                درباره ما و نماد اعتماد
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-gold-300">
                تماس و راهنمای خرید
              </Link>
            </li>
            <li>
              <Link href="/order/lookup" className="hover:text-gold-300">
                پیگیری سفارش
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-base font-black text-gold-200">خبرنامه‌ی نرخ طلا</h3>
          <p className="mb-3 text-sm leading-6 text-cream/80">
            هر صبح، نرخ روز طلا و کدهای تخفیف ویژه را در ایمیل خود دریافت کنید.
          </p>
          <NewsletterForm />
          <div className="mt-5 space-y-1 text-sm text-cream/70">
            <p>📍 تهران، بازار طلای عباس‌آباد، پلاک ۱۱۲</p>
            <p>☎ ۰۲۱-۵۵۶۶۷۷۸۸</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-cream/60">
        <div className="container-shop">
          © تمامی حقوق برای گالری طلا نگین محفوظ است — قالب فروشگاهی نگین (نسخه‌ی ۱.۴) | قیمت‌ها بر
          پایه‌ی نرخ لحظه‌ای بازار به‌روزرسانی می‌شوند.
        </div>
      </div>
    </footer>
  );
}
