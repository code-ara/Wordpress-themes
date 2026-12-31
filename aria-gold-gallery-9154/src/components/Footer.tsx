import Link from "next/link";
import { Gem, Phone, Mail, MapPin, ShieldCheck, Truck, BadgeCheck, Headset } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-stone-950 text-stone-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 text-white">
              <Gem className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-xl font-black text-white">طلای آریا</span>
              <span className="block text-[11px] text-amber-400">ARIA GOLD GALLERY</span>
            </span>
          </div>
          <p className="text-sm leading-7 text-stone-400">
            گالری طلای آریا با بیش از ۲۰ سال سابقه درخشان، ارائه‌دهنده طلای ۱۸ و ۲۱ عیار با گارانتی اصالت، فاکتور رسمی و ارسال بیمه‌شده به سراسر کشور.
          </p>
          <div className="mt-4 flex gap-2">
            {["نماد اعتماد الکترونیکی", "درگاه پرداخت امن", "فاکتور رسمی"].map((b) => (
              <span key={b} className="flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                <BadgeCheck className="h-3.5 w-3.5" /> {b}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-black text-white">دسترسی سریع</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/" className="hover:text-amber-400">خانه</Link></li>
            <li><Link href="/#shop" className="hover:text-amber-400">فروشگاه</Link></li>
            <li><Link href="/#calculator" className="hover:text-amber-400">محاسبه‌گر قیمت طلا</Link></li>
            <li><Link href="/cart" className="hover:text-amber-400">سبد خرید</Link></li>
            <li><Link href="/checkout" className="hover:text-amber-400">تسویه حساب</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-black text-white">دسته‌بندی‌ها</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/#shop" className="hover:text-amber-400">گردنبند طلا</Link></li>
            <li><Link href="/#shop" className="hover:text-amber-400">انگشتر طلا</Link></li>
            <li><Link href="/#shop" className="hover:text-amber-400">دستبند طلا</Link></li>
            <li><Link href="/#shop" className="hover:text-amber-400">گوشواره طلا</Link></li>
            <li><Link href="/#shop" className="hover:text-amber-400">سرویس طلا</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-black text-white">تماس با ما</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-amber-400" /> <span dir="ltr">۰۲۱-۹۱۰۰۱۲۳۴</span></li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-amber-400" /> info@aria-gold.ir</li>
            <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" /> تهران، بازار بزرگ، راسته طلافروش‌ها، پلاک ۱۲</li>
          </ul>
          <div className="mt-5 grid grid-cols-2 gap-2 text-[12px]">
            <span className="flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2"><Truck className="h-4 w-4 text-amber-400" /> ارسال بیمه‌شده</span>
            <span className="flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2"><ShieldCheck className="h-4 w-4 text-amber-400" /> گارانتی اصالت</span>
            <span className="flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2"><Headset className="h-4 w-4 text-amber-400" /> پشتیبانی ۲۴ ساعته</span>
            <span className="flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2"><BadgeCheck className="h-4 w-4 text-amber-400" /> ۷ روز مهلت بازگشت</span>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-[13px] text-stone-500">
        © ۱۴۰۴ گالری طلای آریا — تمامی حقوق محفوظ است. | ساخته‌شده با ♥ در ایران
      </div>
    </footer>
  );
}
