import Link from "next/link";
import { Stethoscope, Phone, Mail, MapPin, Send, Globe, AtSign, ShieldCheck, Truck, RotateCcw, Headset } from "lucide-react";
import { categories } from "@/lib/catalog";

export default function Footer() {
  return (
    <footer className="bg-[#0b2e38] text-slate-300 mt-16">
      {/* trust strip */}
      <div className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Truck, t: "ارسال سراسری", d: "تیپاکس، پست و باربری به کل کشور" },
            { icon: ShieldCheck, t: "ضمانت اصالت", d: "کالای اورجینال با فاکتور رسمی" },
            { icon: RotateCcw, t: "۷ روز بازگشت", d: "بدون قید و شرط برای کالای آکبند" },
            { icon: Headset, t: "پشتیبانی تخصصی", d: "مشاوره مهندسی پزشکی ۸ تا ۲۲" },
          ].map((f) => (
            <div key={f.t} className="flex items-center gap-3 bg-white/5 rounded-2xl p-4">
              <span className="w-11 h-11 rounded-xl bg-teal-500/20 text-teal-300 grid place-items-center shrink-0"><f.icon size={20} /></span>
              <span><span className="block font-black text-white text-sm">{f.t}</span><span className="block text-[12px] text-slate-400 mt-0.5">{f.d}</span></span>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-500 grid place-items-center text-white"><Stethoscope size={24} /></span>
            <span><span className="block font-black text-xl text-white">طب‌کالا</span><span className="block text-[11px] text-teal-300">فروشگاه تجهیزات پزشکی</span></span>
          </div>
          <p className="text-[13px] leading-7 mt-4 text-slate-400">
            از سال ۱۳۹۲ همراه مطب‌ها، کلینیک‌ها، بیمارستان‌ها و خانواده‌ها؛ با بیش از ۱٬۲۰۰ قلم کالای پزشکی اورجینال، گارانتی شرکتی و خدمات پس از فروش واقعی.
          </p>
          <div className="flex gap-2 mt-4">
            {[Globe, Send, AtSign, Mail].map((I, idx) => (
              <a key={idx} href="#" className="w-10 h-10 rounded-xl bg-white/10 hover:bg-teal-500 grid place-items-center transition"><I size={17} /></a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-black text-white mb-4">دسته‌بندی‌های پرطرفدار</h4>
          <ul className="space-y-2.5 text-[13.5px]">
            {categories.slice(0, 7).map((c) => (
              <li key={c.slug}><Link href={`/shop?category=${c.slug}`} className="hover:text-teal-300 transition">{c.name}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-black text-white mb-4">دسترسی سریع</h4>
          <ul className="space-y-2.5 text-[13.5px]">
            <li><Link href="/shop" className="hover:text-teal-300">فروشگاه</Link></li>
            <li><Link href="/shop?filter=amazing" className="hover:text-teal-300">پیشنهادهای شگفت‌انگیز</Link></li>
            <li><Link href="/blog" className="hover:text-teal-300">مجله سلامت طب‌کالا</Link></li>
            <li><Link href="/track" className="hover:text-teal-300">پیگیری سفارش</Link></li>
            <li><Link href="/faq" className="hover:text-teal-300">سوالات متداول</Link></li>
            <li><Link href="/warranty" className="hover:text-teal-300">شرایط گارانتی و مرجوعی</Link></li>
            <li><Link href="/admin" className="hover:text-teal-300">پنل مدیریت فروشگاه</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-black text-white mb-4">تماس و نمادها</h4>
          <ul className="space-y-3 text-[13px]">
            <li className="flex gap-2"><MapPin size={16} className="text-teal-300 shrink-0 mt-0.5" /> تهران، خیابان جمهوری، بین حافظ و شیخ‌هادی، پاساژ پزشکی نور، طبقه ۲، واحد ۱۴</li>
            <li className="flex gap-2 items-center"><Phone size={16} className="text-teal-300" /> <span dir="ltr" className="font-bold text-white">021 - 9100 9000</span></li>
            <li className="flex gap-2 items-center"><Mail size={16} className="text-teal-300" /> support@tebkala.ir</li>
            <li className="text-slate-400">شنبه تا پنجشنبه ۸ تا ۲۰ — جمعه‌ها ۹ تا ۱۳</li>
          </ul>
          <div className="flex gap-2 mt-4">
            <div className="flex-1 h-20 rounded-xl bg-white/10 grid place-items-center text-[11px] font-bold text-center leading-5">نماد اعتماد<br />الکترونیکی</div>
            <div className="flex-1 h-20 rounded-xl bg-white/10 grid place-items-center text-[11px] font-bold text-center leading-5">عضو اتحادیه<br />تجهیزات پزشکی</div>
            <div className="flex-1 h-20 rounded-xl bg-white/10 grid place-items-center text-[11px] font-bold text-center leading-5">نشان ملی<br />ثبت رسانه</div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-slate-500">
          <p>© ۱۴۰۵ طب‌کالا — تمامی حقوق محفوظ است. قیمت‌ها به تومان است.</p>
          <p>طراحی‌شده با دقت برای کادر درمان ایران 🤍</p>
        </div>
      </div>
    </footer>
  );
}
