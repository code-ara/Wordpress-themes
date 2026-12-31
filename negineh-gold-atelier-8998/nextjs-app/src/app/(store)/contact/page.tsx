import { ContactForm } from "@/components/contact-form";
import { getRate } from "@/lib/data";
import { formatDate, formatToman } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const rate = await getRate();

  return (
    <div className="container-shop py-10">
      <h1 className="section-title">تماس با گالری طلا نگین</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <ContactForm />

          <div className="card grid gap-6 p-6 sm:grid-cols-2">
            <div>
              <h2 className="mb-3 text-base font-black text-gold-800">نشانی فروشگاه</h2>
              <ul className="space-y-2 text-[13px] leading-7 text-ink-soft">
                <li>📍 تهران، خیابان عباس‌آباد، بازار طلای عباس‌آباد، پلاک ۱۱۲</li>
                <li>☎ ۰۲۱-۵۵۶۶۷۷۸۸</li>
                <li>📱 ۰۹۱۲-۳۴۵-۶۷۸۹ (واتس‌اپ)</li>
                <li>✉️ info@negin-gold.ir</li>
                <li>🕐 شنبه تا پنجشنبه، ۹ تا ۲۱</li>
              </ul>
            </div>
            <div className="rounded-xl border border-cream-dark bg-gradient-to-br from-ink to-gold-800 p-5 text-cream">
              <div className="text-sm font-black gold-shine">شعبه‌ی دوم (اصفهان)</div>
              <p className="mt-2 text-[13px] leading-7 text-cream/85">
                اصفهان، خیابان چهارباغ بالا، مجتمع تجاری نگین، طبقه‌ی دوم، واحد ۲۱۴
                <br />
                ☎ ۰۳۱-۳۲۲۲۳۳۴۴
              </p>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="bg-cream p-4 text-[13px] font-black text-ink">
              🗺️ موقعیت فروشگاه روی نقشه
            </div>
            <div className="grid h-56 place-items-center bg-gradient-to-br from-cream to-cream-dark text-center text-sm text-ink-soft/70">
              <div>
                <div className="text-4xl">📍</div>
                بازار طلای عباس‌آباد — تهران
                <div className="mt-2 text-[12px] text-ink-soft/60">
                  دسترسی مترو: خط ۶، ایستگاه عباس‌آباد
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="widget">
            <div className="widget-title">💰 نرخ امروز طلا</div>
            <ul className="divide-y divide-cream-dark text-[13px]">
              {[
                { label: "طلای ۱۸ عیار", value: rate.gram18 },
                { label: "طلای ۲۱ عیار", value: rate.gram21 },
                { label: "طلای ۲۴ عیار", value: rate.gram24 },
                { label: "مثقال طلا", value: rate.mesghal },
                { label: "سکه تمام", value: rate.coin },
              ].map((row) => (
                <li key={row.label} className="flex items-center justify-between py-2">
                  <span className="text-ink-soft">{row.label}</span>
                  <span className="price">{formatToman(row.value)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-ink-soft/70">
              آخرین به‌روزرسانی: {formatDate(rate.updatedAt)} — {rate.source}
            </p>
          </div>

          <div className="widget">
            <div className="widget-title">❓ سؤالات پرتکرار</div>
            <div className="space-y-3 text-[13px]">
              {[
                {
                  q: "قیمت‌ها چند وقت یک بار به‌روز می‌شوند؟",
                  a: "قیمت محصولات به‌صورت زنده از نرخ روز طلا محاسبه می‌شود و در پنل مدیریت به‌روزرسانی می‌گردد.",
                },
                {
                  q: "امکان ساخت سفارشی وجود دارد؟",
                  a: "بله؛ برای وزن‌های بالای ۵ گرم و طرح‌های سفارشی، اجرت توافقی محاسبه می‌شود.",
                },
                {
                  q: "ارسال به شهرستان چگونه است؟",
                  a: "با پست پیشتاز بیمه‌شده و برای سفارش‌های بالای ۸۰ میلیون تومان رایگان.",
                },
              ].map((row) => (
                <details key={row.q} className="rounded-xl border border-cream-dark p-3">
                  <summary className="cursor-pointer font-bold text-ink">{row.q}</summary>
                  <p className="mt-2 leading-7 text-ink-soft/85">{row.a}</p>
                </details>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
