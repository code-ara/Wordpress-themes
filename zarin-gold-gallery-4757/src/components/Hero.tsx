import { ArrowLeft, BadgeCheck, Gem, ShieldCheck, Sparkles, Star } from "lucide-react";
import { faNum } from "../utils/format";

function RotatingBadge() {
  return (
    <div className="absolute -left-6 top-10 z-20 hidden h-28 w-28 sm:block lg:-left-10">
      <div className="absolute inset-0 animate-spin-slow">
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <defs>
            <path id="circlePath" d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" />
          </defs>
          <text className="fill-ink-800 font-display text-[8.2px] uppercase" style={{ letterSpacing: "2.6px" }}>
            <textPath href="#circlePath">Zarin Gold • Handcrafted • Since 1375 •</textPath>
          </text>
        </svg>
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-ink-900 text-gold-400 shadow-xl shadow-ink-900/30">
          <Gem className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

export default function Hero({ onShopClick }: { onShopClick: () => void }) {
  return (
    <section className="relative overflow-hidden bg-cream-50">
      {/* decorations */}
      <div className="pattern-dots absolute inset-0 opacity-60 [mask-image:radial-gradient(70%_60%_at_50%_35%,black,transparent)]" />
      <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-gold-400/20 blur-3xl" />
      <div className="absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-gold-500/10 blur-3xl" />
      <div className="absolute left-6 top-24 hidden text-gold-500/30 xl:block">
        <Sparkles className="h-8 w-8 animate-float" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:pb-28 lg:pt-16">
        {/* text */}
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/35 bg-white/70 py-1.5 pe-4 ps-1.5 text-xs font-bold text-gold-700 shadow-sm">
            <span className="rounded-full bg-gradient-to-l from-gold-500 to-gold-600 px-2.5 py-1 text-[10px] text-white">جدید</span>
            کالکشن بهار ۱۴۰۴ «شکوفه‌های طلا» رسید
          </span>

          <h1 className="mt-6 text-[2.6rem] font-black leading-[1.15] tracking-tight text-ink-950 sm:text-6xl lg:text-[4.2rem]">
            درخششِ اصالت،
            <br />
            در <span className="gold-shine">طلای دست‌ساز</span> ایرانی
          </h1>

          <p className="mt-5 max-w-xl text-base leading-8 text-ink-500 sm:text-lg sm:leading-9">
            هر قطعه در کارگاه زرّین با دستان استادکاران ایرانی و طلای ۱۸ عیار استاندارد ساخته می‌شود؛
            همراه با فاکتور رسمی، شناسنامه اصالت و گارانتی مادام‌العمر تعویض.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={onShopClick}
              className="group flex items-center gap-2 rounded-full bg-ink-900 py-3.5 pe-7 ps-5 text-sm font-bold text-cream-50 shadow-xl shadow-ink-900/25 transition hover:bg-ink-800 sm:text-base"
            >
              مشاهده فروشگاه
              <ArrowLeft className="h-5 w-5 text-gold-400 transition-transform group-hover:-translate-x-1" />
            </button>
            <a
              href="#offer"
              className="rounded-full border border-gold-600/40 bg-white/60 px-7 py-3.5 text-sm font-bold text-gold-700 backdrop-blur transition hover:border-gold-500 hover:bg-gold-500/10 sm:text-base"
            >
              کالکشن عروس
            </a>
          </div>

          {/* social proof */}
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-center">
              {["س م", "م ک", "ن ر", "ز ت"].map((t, i) => (
                <span
                  key={i}
                  className={`grid h-10 w-10 place-items-center rounded-full text-[11px] font-black text-ink-900 ring-2 ring-cream-50 ${
                    i > 0 ? "-ms-3" : ""
                  }`}
                  style={{ background: `linear-gradient(135deg, ${["#e6c878", "#dbb356", "#f0dda3", "#c9a227"][i]}, #a98621)` }}
                >
                  {t}
                </span>
              ))}
              <span className="-ms-3 grid h-10 w-10 place-items-center rounded-full bg-ink-900 text-[10px] font-bold text-gold-300 ring-2 ring-cream-50">
                ۱۲k+
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-gold-500 text-gold-500" />
                ))}
                <b className="ms-1 text-sm text-ink-900">۴٫۹ از ۵</b>
              </div>
              <p className="mt-0.5 text-xs text-ink-500">بر اساس ۲٬۳۴۰ دیدگاه تأییدشده مشتریان</p>
            </div>
          </div>

          {/* stats */}
          <dl className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-ink-900/10 border-t border-ink-900/10 pt-6">
            {[
              { v: "۲۸+", l: "سال تجربه و اصالت" },
              { v: faNum(12500) + "+", l: "مشتری وفادار" },
              { v: faNum(340) + "+", l: "طرح اختصاصی دست‌ساز" },
            ].map((s) => (
              <div key={s.l} className="px-4 first:ps-0">
                <dt className="sr-only">{s.l}</dt>
                <dd className="text-2xl font-black text-ink-950">{s.v}</dd>
                <dd className="mt-1 text-[11px] leading-5 text-ink-500 sm:text-xs">{s.l}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* visual */}
        <div className="relative mx-auto w-full max-w-md animate-fade-up lg:max-w-none" style={{ animationDelay: "0.15s" }}>
          <RotatingBadge />
          <div className="relative">
            <div className="absolute -inset-3 rounded-t-[999px] rounded-b-[2rem] border border-gold-500/40" />
            <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[2rem] shadow-2xl shadow-gold-800/25">
              <img
                src="https://images.pexels.com/photos/10944923/pexels-photo-10944923.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
                alt="مدل با سرویس طلای دست‌ساز زرین"
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/35 via-transparent to-transparent" />
              {/* bottom caption */}
              <div className="absolute inset-x-5 bottom-5 flex items-end justify-between text-white">
                <div>
                  <p className="text-[11px] font-semibold text-gold-300">کالکشن امضا</p>
                  <p className="mt-0.5 text-lg font-black">سرویس «مِهر» — طلای ۱۸ عیار</p>
                </div>
                <p className="rounded-2xl bg-white/15 px-3 py-2 text-sm font-bold backdrop-blur-md">
                  {faNum(186000000)} <span className="text-[10px] font-medium text-white/80">تومان</span>
                </p>
              </div>
            </div>

            {/* floating card: live price */}
            <div className="absolute -right-3 top-24 animate-float rounded-2xl border border-white/60 bg-white/85 p-3.5 shadow-xl shadow-ink-900/10 backdrop-blur-md sm:-right-8">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-500">
                <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-500" />
                طلای ۱۸ عیار — لحظه‌ای
              </p>
              <p className="mt-1 text-base font-black text-ink-900">
                ۷٬۵۱۲٬۰۰۰ <span className="text-[11px] font-semibold text-ink-400">تومان / گرم</span>
              </p>
              <p className="mt-0.5 text-[11px] font-bold text-emerald-600">▲ ۰٫۸۴٪ نسبت به دیروز</p>
            </div>

            {/* floating card: guarantee */}
            <div className="absolute -left-3 bottom-24 flex animate-float-late items-center gap-3 rounded-2xl border border-white/60 bg-white/85 py-3 pe-5 ps-3 shadow-xl shadow-ink-900/10 backdrop-blur-md sm:-left-8">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 text-white shadow-md shadow-gold-500/40">
                <ShieldCheck className="h-5.5 w-5.5" />
              </span>
              <span className="leading-tight">
                <b className="block text-sm text-ink-900">فاکتور رسمی + گارانتی</b>
                <span className="text-[11px] text-ink-500">تعویض مادام‌العمر بدون قید و شرط</span>
              </span>
            </div>

            {/* floating chip */}
            <div className="absolute -bottom-5 right-10 flex items-center gap-2 rounded-full bg-ink-900 py-2.5 pe-5 ps-3 text-xs font-bold text-cream-50 shadow-xl shadow-ink-900/30">
              <BadgeCheck className="h-4.5 w-4.5 text-gold-400" />
              دارای نماد اعتماد الکترونیکی
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
