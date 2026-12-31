import { useState } from "react";
import { Check, Clock, CreditCard, Gem, Mail, MapPin, Phone, Send, ShieldCheck } from "lucide-react";
import { InstagramIcon } from "./Social";

const QUICK_LINKS = ["صفحه اصلی", "فروشگاه", "کالکشن عروس", "پیشنهادهای شگفت‌انگیز", "مجله زرین", "درباره ما"];
const SUPPORT_LINKS = ["پیگیری سفارش", "رویه بازگرداندن کالا", "شرایط خرید اقساطی", "حریم خصوصی", "شرایط و قوانین", "پرسش‌های متداول"];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer className="relative mt-4">
      {/* newsletter */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative -mb-16 overflow-hidden rounded-[2rem] bg-ink-900 px-6 py-10 shadow-2xl shadow-ink-900/30 sm:px-10 lg:px-14">
          <div className="pattern-lattice absolute inset-0 opacity-50" />
          <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-gold-500/20 blur-3xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-2">
            <div>
              <h3 className="text-2xl font-black text-cream-50 sm:text-3xl">
                از تخفیف‌های طلایی <span className="gold-shine">جا نمانید!</span>
              </h3>
              <p className="mt-2.5 max-w-md text-sm leading-7 text-cream-100/70">
                در خبرنامه زرّین عضو شوید تا از کالکشن‌های جدید، جشنواره‌ها و تحلیل هفتگی قیمت طلا زودتر از همه باخبر شوید.
              </p>
            </div>
            {subscribed ? (
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-5 py-4 text-emerald-300">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-400 text-ink-950">
                  <Check className="h-5 w-5" strokeWidth={3} />
                </span>
                <p className="text-sm font-bold leading-6">
                  عضویت شما با موفقیت ثبت شد!
                  <span className="block text-xs font-medium text-emerald-200/80">کد تخفیف اولین خرید به ایمیل‌تان ارسال می‌شود.</span>
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (email.trim()) setSubscribed(true);
                }}
                className="flex flex-col gap-3 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-cream-100/40" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ایمیل شما…"
                    className="h-14 w-full rounded-full border border-white/15 bg-white/8 ps-12 pe-5 text-sm text-white outline-none backdrop-blur transition placeholder:text-cream-100/40 focus:border-gold-400/60 focus:ring-4 focus:ring-gold-500/15"
                  />
                </div>
                <button
                  type="submit"
                  className="flex h-14 items-center justify-center gap-2 rounded-full bg-gradient-to-l from-gold-400 to-gold-600 px-8 text-sm font-black text-ink-950 shadow-xl shadow-gold-900/40 transition hover:brightness-110 active:scale-[0.98]"
                >
                  <Send className="h-4.5 w-4.5 -scale-x-100" />
                  عضویت در خبرنامه
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* main footer */}
      <div className="bg-ink-950 pb-8 pt-32 text-cream-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
            {/* brand */}
            <div>
              <a href="#" onClick={(e) => e.preventDefault()} className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-gold-300 via-gold-500 to-gold-700 text-ink-950">
                  <Gem className="h-6 w-6" strokeWidth={1.8} />
                </span>
                <span className="leading-tight">
                  <span className="block text-2xl font-black text-white">
                    طلای <span className="text-gold-gradient">زرّین</span>
                  </span>
                  <span className="block font-display text-[10px] tracking-[0.42em] text-cream-100/50">ZARIN GOLD GALLERY</span>
                </span>
              </a>
              <p className="mt-5 max-w-sm text-sm leading-7.5 text-cream-100/60">
                گالری طلای زرّین از سال ۱۳۷۵ با تکیه بر هنر طلاسازان ایرانی، جواهراتی دست‌ساز و
                ماندگار خلق می‌کند. خرید آنلاین امن، با فاکتور رسمی و ارسال بیمه‌شده به سراسر کشور.
              </p>
              <div className="mt-6 flex items-center gap-2.5">
                {[
                  { icon: InstagramIcon, label: "اینستاگرام" },
                  { icon: Send, label: "تلگرام" },
                  { icon: Phone, label: "تماس" },
                  { icon: Mail, label: "ایمیل" },
                ].map((s) => (
                  <a
                    key={s.label}
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    aria-label={s.label}
                    className="grid h-10 w-10 place-items-center rounded-full border border-white/12 text-cream-100/70 transition hover:border-gold-400 hover:bg-gold-500 hover:text-ink-950"
                  >
                    <s.icon className="h-4.5 w-4.5" />
                  </a>
                ))}
              </div>
            </div>

            {/* quick links */}
            <nav>
              <h4 className="mb-5 text-sm font-black tracking-wide text-gold-300">دسترسی سریع</h4>
              <ul className="space-y-3 text-sm text-cream-100/65">
                {QUICK_LINKS.map((l) => (
                  <li key={l}>
                    <a
                      href="#shop"
                      className="group flex items-center gap-2 transition hover:text-gold-300"
                    >
                      <span className="h-px w-3 bg-gold-500/50 transition-all group-hover:w-5 group-hover:bg-gold-400" />
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* support */}
            <nav>
              <h4 className="mb-5 text-sm font-black tracking-wide text-gold-300">خدمات مشتریان</h4>
              <ul className="space-y-3 text-sm text-cream-100/65">
                {SUPPORT_LINKS.map((l) => (
                  <li key={l}>
                    <a href="#" onClick={(e) => e.preventDefault()} className="group flex items-center gap-2 transition hover:text-gold-300">
                      <span className="h-px w-3 bg-gold-500/50 transition-all group-hover:w-5 group-hover:bg-gold-400" />
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* contact + trust */}
            <div>
              <h4 className="mb-5 text-sm font-black tracking-wide text-gold-300">تماس با زرّین</h4>
              <ul className="space-y-4 text-sm text-cream-100/65">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-500" strokeWidth={1.7} />
                  <span className="leading-6">تهران، بازار بزرگ، راسته طلافروشان، پلاک ۱۲۴ — گالری زرّین</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5 shrink-0 text-gold-500" strokeWidth={1.7} />
                  <span dir="ltr" className="font-semibold">۰۲۱ - ۹۱۰۰ ۸۸۰۰</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-5 w-5 shrink-0 text-gold-500" strokeWidth={1.7} />
                  <span dir="ltr">support@zarin-gold.ir</span>
                </li>
                <li className="flex items-center gap-3">
                  <Clock className="h-5 w-5 shrink-0 text-gold-500" strokeWidth={1.7} />
                  شنبه تا پنجشنبه، ۹ صبح تا ۹ شب
                </li>
              </ul>
              <div className="mt-6 flex gap-3">
                {[
                  { icon: ShieldCheck, t: "نماد اعتماد", s: "الکترونیکی" },
                  { icon: CreditCard, t: "درگاه پرداخت", s: "امن بانکی" },
                ].map((b) => (
                  <div key={b.t} className="flex flex-1 items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3">
                    <b.icon className="h-7 w-7 shrink-0 text-gold-400" strokeWidth={1.4} />
                    <span className="text-[11px] font-bold leading-4.5 text-cream-100/80">
                      {b.t}
                      <span className="block text-cream-100/45">{b.s}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* bottom bar */}
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/8 pt-6 text-xs text-cream-100/45 sm:flex-row">
            <p>© ۱۴۰۴ گالری طلای زرّین — تمامی حقوق مادی و معنوی محفوظ است.</p>
            <p className="flex items-center gap-1.5">
              قیمت‌ها بر مبنای نرخ لحظه‌ای طلا محاسبه می‌شوند
              <span className="h-1 w-1 rounded-full bg-gold-500" />
              ساخته‌شده با افتخار در ایران
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
