import { Award, BadgeCheck, FileCheck2, Gem } from "lucide-react";
import { faNum } from "../utils/format";

const POINTS = [
  {
    icon: Gem,
    title: "طلای ۱۸ عیار استاندارد",
    desc: "تمامی محصولات با عیار ۷۵۰ و مهر استاندارد ملی ایران عرضه می‌شوند و در آزمایشگاه قابل استعلام‌اند.",
  },
  {
    icon: Award,
    title: "ساخت دست‌ساز استادکاران",
    desc: "هر طرح ابتدا با دست مدل‌سازی و سپس توسط استادکارانی با بیش از ۲۰ سال تجربه ساخته می‌شود.",
  },
  {
    icon: FileCheck2,
    title: "شناسنامه اصالت و گارانتی",
    desc: "برای هر قطعه شناسنامه اصالت با عکس و مشخصات سنگ صادر و گارانتی مادام‌العمر تعویض ارائه می‌شود.",
  },
];

const STATS = [
  { v: 28, suffix: " سال", label: "سابقه در بازار بزرگ تهران" },
  { v: 14, suffix: " نفر", label: "استادکار و طراح جواهر" },
  { v: 12500, suffix: "+", label: "مشتری وفادار در سراسر کشور" },
  { v: 3, suffix: " شعبه", label: "تهران، اصفهان و شیراز" },
];

export default function Craft() {
  return (
    <section className="relative overflow-hidden py-16 lg:py-24">
      <div className="absolute right-0 top-16 hidden select-none font-display text-[11rem] font-bold leading-none text-gold-500/5 xl:block">
        ZARIN
      </div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        {/* images */}
        <div className="relative">
          <div className="grid grid-cols-12 gap-4">
            <img
              src="https://images.pexels.com/photos/7167019/pexels-photo-7167019.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
              alt="استادکار در حال ساخت انگشتر طلا"
              loading="lazy"
              className="col-span-7 aspect-[3/4] w-full rounded-[1.8rem] object-cover shadow-xl"
            />
            <img
              src="https://images.pexels.com/photos/6263068/pexels-photo-6263068.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
              alt="جواهرساز در کارگاه زرین"
              loading="lazy"
              className="col-span-5 mt-14 aspect-[3/4] w-full rounded-[1.8rem] object-cover shadow-xl"
            />
          </div>
          <div className="absolute -bottom-6 right-6 flex items-center gap-3 rounded-3xl bg-ink-900 py-4 pe-6 ps-4 text-cream-50 shadow-2xl shadow-ink-900/40">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 text-ink-950">
              <BadgeCheck className="h-6 w-6" />
            </span>
            <span className="leading-tight">
              <b className="block text-xl font-black text-gold-300">از سال ۱۳۷۵</b>
              <span className="text-[11px] text-cream-100/70">سه نسل تجربه در هنر طلاسازی ایران</span>
            </span>
          </div>
          <div className="absolute -left-2 top-6 -z-10 h-40 w-40 rounded-full bg-gold-400/25 blur-2xl" />
        </div>

        {/* text */}
        <div>
          <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-gold-600">
            <span className="h-px w-8 bg-gold-500" />
            داستان زرّین
          </p>
          <h2 className="mt-3 text-3xl font-black leading-snug tracking-tight text-ink-950 sm:text-4xl sm:leading-snug">
            هنری که از دل آتش،
            <br />
            <span className="text-gold-gradient">برای یک عمر ساخته می‌شود</span>
          </h2>
          <p className="mt-5 text-[15px] leading-8 text-ink-500">
            گالری زرّین در سال ۱۳۷۵ با یک کارگاه کوچک در بازار بزرگ تهران آغاز به کار کرد. امروز،
            پس از سه نسل، ما همچنان به همان اصل وفاداریم: هیچ قطعه‌ای پیش از آنکه بارها با دست
            لمس و با چشم استاد بازبینی شود، کارگاه را ترک نمی‌کند. نتیجه، جواهری است که نه‌فقط
            زینت، که میراثی برای نسل‌های بعد است.
          </p>

          <ul className="mt-8 space-y-5">
            {POINTS.map((pt) => (
              <li key={pt.title} className="flex gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold-100 text-gold-700 ring-1 ring-gold-500/25">
                  <pt.icon className="h-6 w-6" strokeWidth={1.7} />
                </span>
                <span>
                  <b className="block text-[15px] font-extrabold text-ink-900">{pt.title}</b>
                  <span className="mt-1 block text-sm leading-6 text-ink-500">{pt.desc}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* stats band */}
      <div className="relative mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[1.8rem] bg-gold-500/20 ring-1 ring-gold-500/20 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="bg-cream-100 px-6 py-7 text-center">
              <p className="text-3xl font-black text-ink-950">
                {faNum(s.v)}
                <span className="text-base font-extrabold text-gold-600">{s.suffix}</span>
              </p>
              <p className="mt-1.5 text-xs font-semibold text-ink-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
