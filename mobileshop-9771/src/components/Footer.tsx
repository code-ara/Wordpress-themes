import Link from "next/link";
import { Phone, Mail, MapPin, Clock, ShieldCheck, Truck, RefreshCcw, CreditCard } from "lucide-react";
import { CATEGORIES } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 grid place-items-center text-white font-black">م</div>
            <div className="font-black text-white text-lg">موبایل‌شاپ</div>
          </div>
          <p className="text-sm leading-7 text-slate-400">فروشگاه تخصصی لوازم جانبی موبایل با بیش از ۱۰ سال تجربه. تمام محصولات اورجینال با گارانتی معتبر و ضمانت بازگشت ۷ روزه.</p>
          <div className="flex gap-2 mt-4">
            {["اینستاگرام", "تلگرام", "واتساپ"].map((s) => (
              <span key={s} className="bg-slate-800 hover:bg-orange-600 cursor-pointer text-xs px-3 py-1.5 rounded-full transition">{s}</span>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">دسترسی سریع</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/shop" className="hover:text-orange-400">فروشگاه</Link></li>
            <li><Link href="/shop?sort=discount" className="hover:text-orange-400">پیشنهاد شگفت‌انگیز</Link></li>
            <li><Link href="/cart" className="hover:text-orange-400">سبد خرید</Link></li>
            <li><Link href="/checkout" className="hover:text-orange-400">تسویه حساب</Link></li>
            <li><Link href="/admin" className="hover:text-orange-400">پنل مدیریت فروشگاه</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">دسته‌بندی‌ها</h4>
          <ul className="space-y-2 text-sm">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.slug}><Link href={`/shop?cat=${c.slug}`} className="hover:text-orange-400">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">تماس با ما</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2"><Phone size={16} className="text-orange-400 shrink-0" /> ۰۲۱-۹۱۰۰۹۰۰۰ (۹ صبح تا ۹ شب)</li>
            <li className="flex gap-2"><Mail size={16} className="text-orange-400 shrink-0" /> info@mobileshop.ir</li>
            <li className="flex gap-2"><MapPin size={16} className="text-orange-400 shrink-0" /> تهران، خیابان ولیعصر، مجتمع موبایل ایران، طبقه ۲</li>
            <li className="flex gap-2"><Clock size={16} className="text-orange-400 shrink-0" /> شنبه تا پنجشنبه ۹ تا ۲۱</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-xs">
          {[
            { icon: Truck, t: "ارسال سریع", d: "تهران همان روز" },
            { icon: ShieldCheck, t: "گارانتی اصل", d: "ضمانت بازگشت کالا" },
            { icon: RefreshCcw, t: "۷ روز مهلت بازگشت", d: "بدون قید و شرط" },
            { icon: CreditCard, t: "پرداخت امن", d: "درگاه بانکی معتبر" },
          ].map((f) => (
            <div key={f.t} className="flex flex-col items-center gap-1">
              <f.icon size={22} className="text-orange-400" />
              <span className="text-white font-bold">{f.t}</span>
              <span className="text-slate-500">{f.d}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-slate-950 text-center text-xs text-slate-500 py-4">© ۱۴۰۴ موبایل‌شاپ — تمامی حقوق محفوظ است. ساخته‌شده با Next.js (جایگزین وردپرس + ووکامرس)</div>
    </footer>
  );
}
