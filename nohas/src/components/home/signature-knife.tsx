"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Eye, Flame, Minus, Plus, ShoppingBag, Star, ZoomIn } from "lucide-react";
import type { ProductData } from "@/data/catalog-data";
import { KNIFE_COLORS } from "@/data/catalog-data";
import { discountPercent, faDecimal, faNum, priceFa } from "@/lib/format";
import { prefersReducedMotion, useShop } from "@/components/shop-provider";

const NOTES: Record<string, string> = {
  "چوب گردو": "رنگ گرم و دودی چوب گردوی ایرانی که با گذر زمان لطیف‌تر و تیره‌تر می‌شود.",
  "آبنوس تیره": "عمق مشکیِ بی‌رحم چوب آبنوس با کنتراست برنجِ طلایی؛ جدی و بی‌زمان.",
  "چوب زیتون": "رگه‌های شعله‌وار و طلایی چوب زیتون که هیچ دو دسته‌ای شبیه هم نیستند.",
};

const ZOOM = 2.6;
const LENS_SIZE = 176;

export function SignatureKnife({ product }: { product: ProductData }) {
  const { addToCart } = useShop();
  const [colorIdx, setColorIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [lens, setLens] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [touchZoom, setTouchZoom] = useState(false);
  const [showSticky, setShowSticky] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const mainBtnRef = useRef<HTMLButtonElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  const activeColor = KNIFE_COLORS[colorIdx] ?? KNIFE_COLORS[0];
  const activeImage = activeColor.image ?? product.images[0];
  const off = discountPercent(product.price, product.oldPrice);

  useEffect(() => {
    const update = () => {
      const sec = sectionRef.current;
      const btn = mainBtnRef.current;
      if (!sec || !btn) return;
      const sRect = sec.getBoundingClientRect();
      const bRect = btn.getBoundingClientRect();
      const inSection = sRect.top < window.innerHeight * 0.7 && sRect.bottom > 200;
      const pastBtn = bRect.bottom < 0;
      setShowSticky(inSection && pastBtn);
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || !window.matchMedia("(hover: hover)").matches) return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      setLens(null);
      return;
    }
    setLens({ x, y, w: rect.width, h: rect.height });
  };

  const addSelected = () => {
    addToCart(
      {
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: activeImage,
        color: activeColor.name,
      },
      qty,
    );
  };

  return (
    <section
      ref={sectionRef}
      id="signature"
      className="border-b border-ink bg-paper py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* صحنه چسبان چاقو */}
          <div className="lg:col-span-7 lg:sticky lg:top-36">
            <div className="relative">
              <div
                ref={stageRef}
                onMouseMove={onMove}
                onMouseLeave={() => setLens(null)}
                className="relative aspect-[16/11] w-full cursor-crosshair overflow-hidden border border-ink bg-[#F0E9DC] hard-shadow-clay"
              >
                {KNIFE_COLORS.map((c, idx) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={c.name}
                    src={c.image ?? product.images[0]}
                    alt={`${product.name} — دسته ${c.name}`}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                      idx === colorIdx ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}

                {/* بج */}
                <div className="pointer-events-none absolute top-4 right-4 flex flex-col gap-2">
                  <span className="border border-ink bg-ink px-3 py-1.5 text-[11px] font-bold text-paper">
                    چاقوی امضا • دست‌ساز زنجان
                  </span>
                  {off > 0 && (
                    <span className="w-fit border border-ink bg-clay px-3 py-1 text-[11px] font-bold text-paper">
                      {faNum(off)}٪ تخفیف
                    </span>
                  )}
                </div>

                {/* لنز ماکرو */}
                {lens && (
                  <div
                    className="pointer-events-none absolute z-20 rounded-full border-2 border-clay hard-shadow-sm"
                    style={{
                      width: LENS_SIZE,
                      height: LENS_SIZE,
                      left: lens.x - LENS_SIZE / 2,
                      top: lens.y - LENS_SIZE / 2,
                      backgroundImage: `url(${activeImage})`,
                      backgroundRepeat: "no-repeat",
                      backgroundSize: `${lens.w * ZOOM}px ${lens.h * ZOOM}px`,
                      backgroundPosition: `${-(lens.x * ZOOM - LENS_SIZE / 2)}px ${-(lens.y * ZOOM - LENS_SIZE / 2)}px`,
                    }}
                  />
                )}

                {/* دکمه لنز لمسی */}
                <button
                  onClick={() => setTouchZoom((v) => !v)}
                  className="absolute bottom-4 left-4 flex items-center gap-2 border border-ink bg-paper px-3 py-2 text-xs font-bold text-ink transition-colors hover:bg-ink hover:text-paper"
                >
                  {touchZoom ? <Eye className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                  {touchZoom ? "بستن لنز ماکرو" : "لنز ماکرو تیغه"}
                </button>
              </div>

              {/* حالت لنز ماکرو برای لمس / موبایل */}
              {touchZoom && (
                <div className="mt-3 grid grid-cols-3 gap-2 border border-ink bg-paper-2 p-2">
                  {[
                    { pos: "18% 32%", label: "نوک و خط لبه" },
                    { pos: "50% 52%", label: "رگه‌های دمشق" },
                    { pos: "82% 70%", label: "دسته و برنج" },
                  ].map((z) => (
                    <div key={z.label} className="text-center">
                      <div className="aspect-square w-full overflow-hidden border border-ink bg-[#F0E9DC]">
                        <div
                          className="h-full w-full bg-no-repeat"
                          style={{
                            backgroundImage: `url(${activeImage})`,
                            backgroundSize: "260%",
                            backgroundPosition: z.pos,
                          }}
                        />
                      </div>
                      <p className="mt-1.5 text-[11px] font-bold">{z.label}</p>
                    </div>
                  ))}
                </div>
              )}

              <p className="mt-4 flex items-center gap-2 text-xs text-ink-soft">
                <ZoomIn className="h-4 w-4 text-clay" />
                نشانگر ماوس را روی تیغه بچرخانید تا بافت فولاد ۶۷ لایه را بزرگ‌نمایی ببینید — یا از دکمهٔ لنز ماکرو استفاده کنید.
              </p>
            </div>

            {/* نوار ویژگی‌های سریع زیر عکس */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { big: faNum(67), small: "لایه فولاد دمشق" },
                { big: `${faNum(61)} HRC`, small: "سختی هسته تیغه" },
                { big: `${faNum(21)} سانت`, small: "طول تیغه استاندارد" },
                { big: `${faNum(15)}°`, small: "زاویه تیزی دستی" },
              ].map((s) => (
                <div key={s.small} className="border border-ink bg-paper-2 px-3 py-4 text-center">
                  <p className="font-serif text-2xl font-bold text-clay">{s.big}</p>
                  <p className="mt-1 text-[11px] text-ink-soft">{s.small}</p>
                </div>
              ))}
            </div>
          </div>

          {/* پنل خرید */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-bold text-clay">
              <Flame className="h-4 w-4" />
              قهرمان این فصل از آشپزخانه‌های ما
            </div>
            <h2 className="mt-3 font-serif text-4xl font-bold leading-[1.2] text-ink md:text-6xl">
              «تیغه‌ی استاد»
            </h2>
            <p className="mt-2 font-serif text-xl text-ink-soft">{product.name.split("«")[0]} با دسته‌ی انتخابیِ شما</p>

            <div className="mt-4 flex items-center gap-3 text-sm">
              <span className="flex items-center gap-1 font-bold">
                <Star className="h-4 w-4 text-clay" fill="currentColor" />
                {faDecimal(product.rating)}
              </span>
              <span className="text-ink-soft underline decoration-dotted underline-offset-4">
                بر پایه‌ی {faNum(product.reviewsCount)} دیدگاه ثبت‌شده
              </span>
            </div>

            <p className="mt-6 text-sm leading-8 text-ink-soft">{product.description}</p>

            {/* سواچ‌های سه رنگ */}
            <div className="mt-8 border-y border-ink/20 py-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold">
                  جنس دسته: <span className="text-clay">{activeColor.name}</span>
                </p>
                <span className="text-[11px] text-ink-soft">تمامی دسته‌ها با بوستر برنجی</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-4">
                {KNIFE_COLORS.map((c, i) => (
                  <button
                    key={c.name}
                    onClick={() => {
                      setColorIdx(i);
                      setTouchZoom(false);
                    }}
                    className={`flex items-center gap-3 border px-4 py-3 transition-all ${
                      colorIdx === i
                        ? "border-ink bg-paper-2 hard-shadow-sm -translate-y-0.5"
                        : "border-ink/30 bg-paper hover:border-ink"
                    }`}
                  >
                    <span
                      className="relative flex h-8 w-8 items-center justify-center rounded-full border border-ink"
                      style={{ backgroundColor: c.hex }}
                    >
                      {colorIdx === i && <Check className="h-4 w-4 text-paper drop-shadow" />}
                    </span>
                    <span className="text-xs font-bold">{c.name}</span>
                  </button>
                ))}
              </div>

              <p className="mt-4 border-r-2 border-sage bg-sage/15 px-3 py-2 text-xs leading-6 text-ink-soft">
                {NOTES[activeColor.name]}
              </p>
            </div>

            {/* قیمت و افزودن */}
            <div className="mt-7 flex items-end justify-between">
              <div>
                {product.oldPrice && (
                  <p className="text-sm text-ink-soft line-through">{priceFa(product.oldPrice)}</p>
                )}
                <p className="text-3xl font-extrabold text-ink">
                  {priceFa(product.price)}{" "}
                  <span className="text-sm font-medium text-ink-soft">تومان</span>
                </p>
              </div>
              <span className="text-xs font-bold text-sage-deep">موجود — آماده ارسال از کارگاه</span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex h-14 items-center border border-ink bg-paper">
                <button
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  aria-label="افزایش تعداد"
                  className="flex h-full w-11 items-center justify-center hover:bg-paper-2"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <span className="w-9 text-center font-bold">{faNum(qty)}</span>
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="کاهش تعداد"
                  className="flex h-full w-11 items-center justify-center hover:bg-paper-2"
                >
                  <Minus className="h-4 w-4" />
                </button>
              </div>

              <button
                ref={mainBtnRef}
                onClick={addSelected}
                className="flex h-14 flex-1 items-center justify-center gap-3 border border-ink bg-clay px-6 text-sm font-bold text-paper transition-colors hover:bg-ink hard-shadow-sm"
              >
                <ShoppingBag className="h-5 w-5" />
                افزودن به سبد — {activeColor.name}
              </button>
            </div>

            <Link
              href={`/product/${product.slug}`}
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-ink underline decoration-clay decoration-2 underline-offset-8 hover:text-clay"
            >
              مشاهده صفحه کامل محصول، تب مشخصات و گالری
            </Link>
          </div>
        </div>
      </div>

      {/* افزودن چسبان در کف هنگام عبور از بخش */}
      <div
        className={`fixed inset-x-0 bottom-0 z-[65] border-t border-ink bg-paper px-4 py-3 transition-transform duration-300 md:px-8 ${
          showSticky ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={activeImage} alt="" className="h-12 w-16 shrink-0 border border-ink object-cover" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold sm:text-sm">{product.name}</p>
              <p className="text-[11px] text-clay font-bold">{activeColor.name} • {priceFa(product.price)} تومان</p>
            </div>
          </div>
          <button
            onClick={addSelected}
            className="shrink-0 border border-ink bg-clay px-5 py-3 text-xs font-bold text-paper hover:bg-ink sm:px-8 sm:text-sm"
          >
            افزودن به سبد خرید
          </button>
        </div>
      </div>
    </section>
  );
}
