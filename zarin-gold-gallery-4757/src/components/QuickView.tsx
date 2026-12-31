import { useEffect, useState } from "react";
import { Check, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck, X } from "lucide-react";
import type { Product } from "../data/products";
import { discountPercent, faDec, faNum } from "../utils/format";

interface Props {
  product: Product | null;
  wished: boolean;
  onClose: () => void;
  onAdd: (p: Product, qty: number) => void;
  onToggleWish: (id: number) => void;
}

export default function QuickView({ product: p, wished, onClose, onAdd, onToggleWish }: Props) {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
    if (p) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [p]);

  if (!p) return null;

  const specs: [string, string][] = [
    ["وزن طلا", `${faDec(p.weight)} گرم`],
    ["عیار", `${faNum(p.karat)} (۷۵۰)`],
    ...(p.stone ? [["سنگ و نگین", p.stone] as [string, string]] : []),
    ["شناسه محصول", p.sku],
    ["دسته‌بندی", p.categoryLabel],
  ];

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm" />
      <div className="relative max-h-[92vh] w-full max-w-4xl animate-scale-in overflow-y-auto rounded-[1.8rem] bg-white shadow-2xl">
        <button
          onClick={onClose}
          className="absolute left-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink-800 shadow-lg backdrop-blur transition hover:rotate-90 hover:text-wine-600"
          aria-label="بستن"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid md:grid-cols-2">
          {/* image */}
          <div className="relative bg-cream-100">
            <img src={p.image} alt={p.name} className="h-64 w-full object-cover sm:h-80 md:h-full" />
            {p.oldPrice && (
              <span className="absolute right-4 top-4 rounded-full bg-wine-600 px-3 py-1.5 text-xs font-black text-white shadow-lg">
                {faNum(discountPercent(p.price, p.oldPrice))}٪ تخفیف
              </span>
            )}
            <span className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-emerald-500/95 px-3 py-1.5 text-[11px] font-black text-white shadow-lg">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              موجود در انبار — آماده ارسال
            </span>
          </div>

          {/* details */}
          <div className="flex flex-col p-6 sm:p-8">
            <span className="text-xs font-bold text-gold-600">{p.categoryLabel}</span>
            <h3 className="mt-2 text-2xl font-black leading-9 text-ink-950">{p.name}</h3>

            <div className="mt-3 flex items-center gap-2 text-sm">
              <span className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${i < Math.round(p.rating) ? "fill-gold-500 text-gold-500" : "fill-cream-200 text-cream-200"}`}
                  />
                ))}
              </span>
              <b className="text-ink-900">{p.rating.toLocaleString("fa-IR")}</b>
              <span className="text-ink-400">|</span>
              <span className="text-ink-500">{faNum(p.reviews)} دیدگاه</span>
              <span className="text-ink-400">|</span>
              <span className="text-ink-500">{faNum(p.sales)} فروش</span>
            </div>

            <p className="mt-4 text-sm leading-7.5 text-ink-500">
              این قطعه در کارگاه زرّین با طلای {faNum(p.karat)} عیار و به‌صورت دست‌ساز تولید شده است.
              {p.stone ? ` نگین ${p.stone} با تراش دقیق و نورپردازی بالا روی آن سوار شده است.` : ""}
              همراه با فاکتور رسمی، شناسنامه اصالت و گارانتی مادام‌العمر تعویض تقدیم شما می‌شود.
            </p>

            {/* specs */}
            <dl className="mt-5 overflow-hidden rounded-2xl border border-ink-900/8">
              {specs.map(([k, v], i) => (
                <div key={k} className={`flex items-center justify-between px-4 py-2.5 text-[13px] ${i % 2 ? "bg-white" : "bg-cream-100/70"}`}>
                  <dt className="font-semibold text-ink-400">{k}</dt>
                  <dd className="font-extrabold text-ink-900">{v}</dd>
                </div>
              ))}
            </dl>

            {/* price */}
            <div className="mt-5 flex items-end gap-3">
              {p.oldPrice && <del className="text-sm font-medium text-ink-400">{faNum(p.oldPrice)} تومان</del>}
              <p className="text-[1.7rem] font-black leading-none text-ink-950">
                {faNum(p.price)} <span className="text-sm font-bold text-ink-400">تومان</span>
              </p>
            </div>

            {/* actions */}
            <div className="mt-5 flex items-center gap-2.5">
              <div className="flex items-center gap-1 rounded-full border border-ink-900/12 p-1">
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="grid h-9 w-9 place-items-center rounded-full text-ink-700 transition hover:bg-gold-500/15 hover:text-gold-700"
                  aria-label="افزایش"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <span className="w-7 text-center font-black text-ink-900">{faNum(qty)}</span>
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="grid h-9 w-9 place-items-center rounded-full text-ink-700 transition hover:bg-ink-900/5"
                  aria-label="کاهش"
                >
                  <Minus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={() => {
                  onAdd(p, qty);
                  onClose();
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-ink-900 py-3.5 text-sm font-black text-cream-50 shadow-lg shadow-ink-900/25 transition hover:bg-gradient-to-l hover:from-gold-500 hover:to-gold-600 hover:text-ink-950 active:scale-[0.98]"
              >
                <ShoppingBag className="h-5 w-5" />
                افزودن به سبد خرید
              </button>
              <button
                onClick={() => onToggleWish(p.id)}
                aria-label="علاقه‌مندی"
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border transition active:scale-90 ${
                  wished ? "border-wine-600 bg-wine-600 text-white" : "border-ink-900/12 text-ink-700 hover:border-wine-600/40 hover:text-wine-600"
                }`}
              >
                <Heart className={`h-5 w-5 ${wished ? "fill-current" : ""}`} />
              </button>
            </div>

            {/* trust */}
            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-dashed border-ink-900/10 pt-5 text-center">
              {[
                { icon: Truck, t: "ارسال بیمه‌شده" },
                { icon: ShieldCheck, t: "گارانتی مادام‌العمر" },
                { icon: Check, t: "فاکتور رسمی" },
              ].map((x) => (
                <span key={x.t} className="flex flex-col items-center gap-1.5 text-[11px] font-bold text-ink-500">
                  <x.icon className="h-5 w-5 text-gold-600" strokeWidth={1.8} />
                  {x.t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
