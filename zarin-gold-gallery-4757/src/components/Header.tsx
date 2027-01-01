import { useEffect, useState } from "react";
import { ChevronDown, Gem, Heart, Menu, Phone, Search, ShoppingBag, User, X } from "lucide-react";
import { faNum } from "../utils/format";
import type { CategoryKey } from "../data/products";

interface HeaderProps {
  cartCount: number;
  cartTotal: number;
  wishlistCount: number;
  query: string;
  onQueryChange: (q: string) => void;
  onCartOpen: () => void;
  onSelectCategory: (c: CategoryKey) => void;
}

const NAV: { label: string; cat: CategoryKey }[] = [
  { label: "صفحه اصلی", cat: "all" },
  { label: "گردنبند و زنجیر", cat: "necklace" },
  { label: "انگشتر", cat: "ring" },
  { label: "گوشواره", cat: "earrings" },
  { label: "دستبند و النگو", cat: "bracelet" },
  { label: "سرویس و نیم‌ست", cat: "set" },
];

export default function Header({ cartCount, cartTotal, wishlistCount, query, onQueryChange, onCartOpen, onSelectCategory }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goCategory = (c: CategoryKey) => {
    onSelectCategory(c);
    setMobileOpen(false);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b bg-cream-50/90 backdrop-blur-xl transition-all duration-300 ${
          scrolled ? "border-gold-500/25 shadow-[0_10px_40px_-18px_rgba(169,134,33,0.45)]" : "border-transparent"
        }`}
      >
        {/* main row */}
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-3 sm:gap-6 sm:px-6 lg:px-8">
          {/* mobile menu btn */}
          <button
            onClick={() => setMobileOpen(true)}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ink-900/10 text-ink-800 transition hover:border-gold-500/50 hover:text-gold-700 lg:hidden"
            aria-label="منوی موبایل"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* logo */}
          <a href="#" className="flex shrink-0 items-center gap-2 sm:gap-3" onClick={(e) => e.preventDefault()}>
            <span className="relative grid h-12 w-12 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-gold-300 via-gold-500 to-gold-700 text-ink-950 shadow-lg shadow-gold-500/30">
              <Gem className="h-6 w-6" strokeWidth={1.8} />
              <span className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent" />
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-black tracking-tight text-ink-900 sm:text-2xl">
                طلای <span className="text-gold-gradient">زرّین</span>
              </span>
              <span className="hidden font-display text-[10px] tracking-[0.42em] text-ink-500 sm:block">ZARIN GOLD GALLERY</span>
            </span>
          </a>

          {/* search */}
          <div className="mx-auto hidden w-full max-w-xl items-center md:flex">
            <div className="group relative w-full">
              <Search className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400 transition group-focus-within:text-gold-600" />
              <input
                value={query}
                onChange={(e) => {
                  onQueryChange(e.target.value);
                }}
                onFocus={() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" })}
                placeholder="جستجو در طلا و جواهر… مثلاً «گردنبند کارتیه»"
                className="h-12 w-full rounded-full border border-ink-900/10 bg-white/80 ps-11 pe-32 text-sm text-ink-900 shadow-sm outline-none transition placeholder:text-ink-400 focus:border-gold-500/60 focus:ring-4 focus:ring-gold-500/15"
              />
              <span className="absolute left-2 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-full bg-cream-100 px-3 py-1.5 text-[11px] font-semibold text-ink-500 lg:flex">
                همه دسته‌ها
                <ChevronDown className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          {/* actions */}
          <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button className="hidden h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink-800 transition hover:bg-gold-500/10 hover:text-gold-700 xl:flex">
              <User className="h-5 w-5" strokeWidth={1.8} />
              <span className="leading-tight text-start">
                <span className="block text-[10px] font-normal text-ink-400">حساب کاربری</span>
                ورود / ثبت‌نام
              </span>
            </button>
            <button className="relative grid h-11 w-11 place-items-center rounded-full text-ink-800 transition hover:bg-gold-500/10 hover:text-gold-700" aria-label="علاقه‌مندی‌ها">
              <Heart className="h-5 w-5" strokeWidth={1.8} />
              {wishlistCount > 0 && (
                <span className="absolute -left-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-wine-600 px-1 text-[10px] font-bold text-white">
                  {faNum(wishlistCount)}
                </span>
              )}
            </button>
            <button
              onClick={onCartOpen}
              className="group flex h-11 items-center gap-2.5 rounded-full bg-ink-900 ps-4 pe-1.5 text-cream-50 shadow-lg shadow-ink-900/20 transition hover:bg-ink-800"
            >
              <span className="hidden text-start leading-tight sm:block">
                <span className="block text-[10px] text-cream-100/60">سبد خرید</span>
                <span className="block text-xs font-bold text-gold-300">{faNum(cartTotal)} تومان</span>
              </span>
              <span className="relative grid h-8 w-8 place-items-center rounded-full bg-gold-500 text-ink-950 transition group-hover:bg-gold-400">
                <ShoppingBag className="h-4.5 w-4.5" strokeWidth={2} />
                {cartCount > 0 && (
                  <span className="absolute -left-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-wine-600 px-1 text-[10px] font-bold text-white ring-2 ring-ink-900">
                    {faNum(cartCount)}
                  </span>
                )}
              </span>
            </button>
          </div>
        </div>

        {/* mobile search */}
        <div className="px-4 pb-3 md:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute right-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-400" />
            <input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onFocus={() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" })}
              placeholder="جستجوی طلا و جواهر…"
              className="h-11 w-full rounded-full border border-ink-900/10 bg-white ps-11 pe-4 text-sm outline-none placeholder:text-ink-400 focus:border-gold-500/60 focus:ring-4 focus:ring-gold-500/15"
            />
          </div>
        </div>

        {/* nav row */}
        <nav className="hidden border-t border-ink-900/5 lg:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-8">
            <ul className="flex items-center">
              {NAV.map((item, i) => (
                <li key={item.label}>
                  <button
                    onClick={() => (i === 0 ? window.scrollTo({ top: 0, behavior: "smooth" }) : goCategory(item.cat))}
                    className="group relative px-4 py-3 text-sm font-semibold text-ink-800 transition hover:text-gold-700"
                  >
                    {item.label}
                    <span className="absolute inset-x-4 -bottom-px h-0.5 origin-center scale-x-0 rounded-full bg-gradient-to-l from-gold-300 to-gold-600 transition-transform duration-300 group-hover:scale-x-100" />
                  </button>
                </li>
              ))}
              <li>
                <a
                  href="#offer"
                  className="flex items-center gap-1.5 px-4 py-3 text-sm font-bold text-wine-600 transition hover:text-wine-700"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute h-full w-full animate-ping rounded-full bg-wine-600/60" />
                    <span className="h-2 w-2 rounded-full bg-wine-600" />
                  </span>
                  پیشنهاد شگفت‌انگیز
                </a>
              </li>
            </ul>
            <div className="flex items-center gap-5 text-xs font-semibold text-ink-500">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-emerald-500" />
                هر گرم طلای ۱۸ عیار: <b className="text-gold-700">۷٬۵۱۲٬۰۰۰ تومان</b>
              </span>
              <span className="hidden h-4 w-px bg-ink-900/10 xl:block" />
              <a href="tel:02191008800" className="hidden items-center gap-1.5 transition hover:text-gold-700 xl:flex">
                <Phone className="h-4 w-4 text-gold-600" />
                <span dir="ltr">۰۲۱ - ۹۱۰۰ ۸۸۰۰</span>
              </a>
            </div>
          </div>
        </nav>
      </header>

      {/* mobile drawer */}
      <div className={`fixed inset-0 z-50 overflow-hidden lg:hidden ${mobileOpen ? "" : "pointer-events-none"}`}>
        <div
          onClick={() => setMobileOpen(false)}
          className={`absolute inset-0 bg-ink-950/50 backdrop-blur-sm transition-opacity duration-300 ${mobileOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute inset-y-0 right-0 flex w-80 max-w-[85vw] flex-col bg-cream-50 shadow-2xl transition-transform duration-400 ${
            mobileOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-ink-900/8 p-5">
            <span className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-600 text-ink-950">
                <Gem className="h-5 w-5" />
              </span>
              <span className="text-lg font-black">
                طلای <span className="text-gold-gradient">زرّین</span>
              </span>
            </span>
            <button
              onClick={() => setMobileOpen(false)}
              className="grid h-9 w-9 place-items-center rounded-full border border-ink-900/10 text-ink-700"
              aria-label="بستن منو"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <ul className="flex-1 overflow-y-auto p-4">
            {NAV.map((item, i) => (
              <li key={item.label}>
                <button
                  onClick={() => (i === 0 ? (setMobileOpen(false), window.scrollTo({ top: 0, behavior: "smooth" })) : goCategory(item.cat))}
                  className="flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-start text-[15px] font-semibold text-ink-800 transition hover:bg-gold-500/10 hover:text-gold-700"
                >
                  {item.label}
                  <ChevronDown className="h-4 w-4 -rotate-90 text-ink-400" />
                </button>
              </li>
            ))}
            <li>
              <a
                href="#offer"
                onClick={() => setMobileOpen(false)}
                className="mt-1 flex w-full items-center gap-2 rounded-xl bg-wine-600/10 px-4 py-3.5 text-[15px] font-bold text-wine-600"
              >
                پیشنهاد شگفت‌انگیز هفته
              </a>
            </li>
          </ul>
          <div className="border-t border-ink-900/8 p-5 text-sm text-ink-500">
            <p className="mb-1 flex items-center gap-2">
              <Phone className="h-4 w-4 text-gold-600" /> پشتیبانی: <b dir="ltr" className="text-ink-800">۰۲۱ - ۹۱۰۰ ۸۸۰۰</b>
            </p>
            <p className="text-xs">شنبه تا پنجشنبه، ۹ صبح تا ۹ شب</p>
          </div>
        </aside>
      </div>
    </>
  );
}
