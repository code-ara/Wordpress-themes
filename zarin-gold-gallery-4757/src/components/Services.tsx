import { Headset, RotateCcw, ShieldCheck, Truck } from "lucide-react";

const SERVICES = [
  {
    icon: Truck,
    title: "ارسال رایگان و بیمه‌شده",
    desc: "بیمه کامل باربری برای سفارش‌های بالای ۱۰ میلیون تومان",
  },
  {
    icon: ShieldCheck,
    title: "فاکتور رسمی و شناسنامه",
    desc: "صدور فاکتور رسمی با کد رهگیری و ضمانت اصالت کالا",
  },
  {
    icon: RotateCcw,
    title: "۷ روز ضمانت بازگشت",
    desc: "بازگشت بی‌قیدوشرط و تعویض سایز رایگان تا ۷ روز",
  },
  {
    icon: Headset,
    title: "مشاوره تخصصی خرید",
    desc: "پاسخگویی کارشناسان طلا، هر روز از ۹ صبح تا ۹ شب",
  },
];

export default function Services() {
  return (
    <section className="relative z-10 mx-auto -mt-2 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-gold-500/20 bg-gold-500/15 shadow-xl shadow-gold-900/5 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map((s) => (
          <div key={s.title} className="group flex items-start gap-3.5 bg-white/90 p-5 backdrop-blur transition-colors hover:bg-cream-100">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-gold-100 to-gold-200 text-gold-700 ring-1 ring-gold-500/25 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
              <s.icon className="h-6 w-6" strokeWidth={1.7} />
            </span>
            <span>
              <b className="block text-sm font-extrabold text-ink-900">{s.title}</b>
              <span className="mt-1 block text-xs leading-5 text-ink-500">{s.desc}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
