import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Truck,
  Headphones,
  Award,
  Phone,
  MapPin,
  Mail,
  Clock,
} from "lucide-react";

export default function StoreFooter() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16 border-t border-slate-800">
      {/* Trust Highlights Bar */}
      <div className="border-b border-slate-800 bg-slate-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-teal-500/15 text-teal-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">ضمانت اصالت و مجوز</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                کد رهگیری رسمی اداره تجهیزات پزشکی
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">ارسال ایمن سراسری</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                بسته‌بندی ضربه‌گیر و بیمه کامل مرسوله
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">مشاوره مهندسی پزشکی</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                پشتیبانی تخصصی پیش و پس از خرید
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">صدور فاکتور رسمی</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                ویژه بیمارستان‌ها، مطب‌ها و کلینیک‌ها
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* About */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5"
                stroke="currentColor"
                strokeWidth="2.4"
              >
                <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <div className="text-lg font-black text-white">طب‌کالا</div>
              <div className="text-[11px] text-slate-400">
                فروشگاه تخصصی کالای پزشکی
              </div>
            </div>
          </div>
          <p className="text-sm leading-7 text-slate-400">
            طب‌کالا مرجع تخصصی تامین تجهیزات پزشکی خانگی، مطبی و بیمارستانی با
            گارانتی معتبر شرکتی و تضمین اصالت کالا از برترین برندهای جهانی
            (امرن، بیورر، لیتمن، آکیوچک و زنیت مد) است.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h5 className="font-bold text-white text-sm mb-4">دسترسی سریع</h5>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/shop" className="hover:text-teal-400 transition-colors">
                فروشگاه تجهیزات پزشکی
              </Link>
            </li>
            <li>
              <Link
                href="/shop?onSale=true"
                className="hover:text-teal-400 transition-colors"
              >
                پیشنهادهای شگفت‌انگیز
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-teal-400 transition-colors">
                مجله سلامت و راهنمای خرید
              </Link>
            </li>
            <li>
              <Link
                href="/track-order"
                className="hover:text-teal-400 transition-colors"
              >
                پیگیری وضعیت سفارش
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-teal-400 transition-colors">
                ورود به پیشخوان مدیریت وردپرس
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h5 className="font-bold text-white text-sm mb-4">اطلاعات تماس</h5>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-1" />
              <span>تهران، خیابان ولیعصر، نبش خیابان طالقانی، مجتمع تجهیزات پزشکی طب‌کالا، طبقه ۲</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-teal-400 shrink-0" />
              <span dir="ltr">۰۲۱-۸۸۷۷۶۶۵۵</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-teal-400 shrink-0" />
              <span>support@tebkala-med.ir</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-teal-400 shrink-0" />
              <span>شنبه تا پنج‌شنبه: ۸:۳۰ تا ۲۰:۰۰</span>
            </li>
          </ul>
        </div>

        {/* Trust Seals */}
        <div>
          <h5 className="font-bold text-white text-sm mb-4">
            مجوزها و نمادهای اعتماد
          </h5>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/5 border border-slate-700/80 p-3.5 text-center">
              <div className="w-10 h-10 mx-auto rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center mb-2">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-xs font-bold text-white">نماد اعتماد</div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                تایید شده (eNamad)
              </div>
            </div>
            <div className="rounded-xl bg-white/5 border border-slate-700/80 p-3.5 text-center">
              <div className="w-10 h-10 mx-auto rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center mb-2">
                <Award className="w-5 h-5" />
              </div>
              <div className="text-xs font-bold text-white">مجوز IMED</div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                وزارت بهداشت و درمان
              </div>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 mt-3 leading-5">
            کد تخفیف خرید اول: <strong className="text-teal-400">TEB10</strong>{" "}
            (۱۰٪ تخفیف ویژه)
          </p>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-slate-800 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© ۱۴۰۴ فروشگاه اینترنتی تجهیزات پزشکی طب‌کالا. تمامی حقوق محفوظ است.</p>
          <p>طراحی فروشگاه مدرن با معماری الهام‌گرفته از ووکامرس / وردپرس</p>
        </div>
      </div>
    </footer>
  );
}
