"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from "lucide-react";
import type { ProductData } from "@/data/catalog-data";
import type { ReviewItem } from "@/lib/queries";
import { discountPercent, faDecimal, faNum, priceFa } from "@/lib/format";
import { useShop } from "@/components/shop-provider";
import { ReviewsPanel } from "@/components/product/reviews-panel";

type TabKey = "specs" | "care" | "story" | "reviews";

export function ProductDetail({
  product,
  initialReviews,
  categoryName,
}: {
  product: ProductData;
  initialReviews: ReviewItem[];
  categoryName: string;
}) {
  const router = useRouter();
  const { addToCart, wishlist, toggleWishlist } = useShop();

  const [colorIdx, setColorIdx] = useState(0);
  const selectedColor = product.colors[colorIdx];

  const gallery = useMemo(() => {
    const ci = selectedColor?.image;
    const base = product.images;
    if (ci && base[0] !== ci) return [ci, ...base];
    return base;
  }, [selectedColor, product.images]);

  const [imgIdx, setImgIdx] = useState(0);
  const activeIndex = Math.min(imgIdx, gallery.length - 1);
  const activeImage = gallery[activeIndex] ?? product.images[0];

  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<TabKey>("specs");
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const [showSticky, setShowSticky] = useState(false);

  const mainAddRef = useRef<HTMLButtonElement | null>(null);

  const inWishlist = wishlist.includes(product.slug);
  const off = discountPercent(product.price, product.oldPrice);

  useEffect(() => {
    setImgIdx(0);
  }, [colorIdx]);

  useEffect(() => {
    const onScroll = () => {
      const btn = mainAddRef.current;
      if (!btn) return;
      setShowSticky(btn.getBoundingClientRect().bottom < 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowLeft") setImgIdx((i) => (i + 1) % gallery.length);
      if (e.key === "ArrowRight")
        setImgIdx((i) => (i - 1 + gallery.length) % gallery.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, gallery.length]);

  const handleAdd = (goCheckout = false) => {
    addToCart(
      {
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.colors.find((c) => c.image)?.image && !selectedColor?.image ? product.images[0] : activeImage,
        color: selectedColor?.name,
      },
      qty,
    );
    if (goCheckout) router.push("/checkout");
  };

  return (
    <div>
      <div className="mx-auto mt-10 max-w-[1360px] px-5 md:px-10">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* گالری */}
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-36">
              <div
                className="group relative aspect-[4/3.4] w-full overflow-hidden border border-ink bg-paper-2 hard-shadow cursor-zoom-in"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setZoom({
                    x: ((e.clientX - rect.left) / rect.width) * 100,
                    y: ((e.clientY - rect.top) / rect.height) * 100,
                  });
                }}
                onMouseLeave={() => setZoom(null)}
                onClick={() => setLightbox(true)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeImage}
                  alt={`${product.name} — تصویر ${faNum(activeIndex + 1)}`}
                  className="h-full w-full object-cover transition-transform duration-300 ease-out"
                  style={
                    zoom
                      ? { transform: "scale(1.85)", transformOrigin: `${zoom.x}% ${zoom.y}%` }
                      : undefined
                  }
                />

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightbox(true);
                  }}
                  className="absolute bottom-4 left-4 flex items-center gap-2 border border-ink bg-paper px-3.5 py-2.5 text-xs font-bold text-ink transition-colors hover:bg-ink hover:text-paper"
                >
                  <Maximize2 className="h-4 w-4" />
                  گالری و لایت‌باکس
                </button>

                {off > 0 && (
                  <span className="absolute top-4 right-4 border border-ink bg-clay px-3 py-1.5 text-xs font-bold text-paper">
                    {faNum(off)}٪ تخفیف
                  </span>
                )}
              </div>

              {/* تصاویر کوچک */}
              <div className="mt-4 flex flex-wrap gap-3">
                {gallery.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    onClick={() => setImgIdx(i)}
                    aria-label={`نمایش تصویر ${faNum(i + 1)}`}
                    className={`h-20 w-20 overflow-hidden border-2 bg-paper transition-all sm:h-24 sm:w-24 ${
                      i === activeIndex
                        ? "border-clay hard-shadow-sm -translate-y-0.5"
                        : "border-ink/25 opacity-75 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* اطلاعات خرید */}
          <div className="lg:col-span-5">
            <Link
              href={`/shop?category=${product.categorySlug}`}
              className="text-xs font-bold text-clay hover:underline"
            >
              دسته‌بندی: {categoryName}
            </Link>
            <h1 className="mt-3 font-serif text-4xl font-bold leading-[1.25] text-ink md:text-5xl">
              {product.name}
            </h1>
            <p className="mt-3 font-serif text-xl leading-8 text-ink-soft">{product.subtitle}</p>

            <div className="mt-5 flex flex-wrap items-center gap-4 border-y border-ink/15 py-4 text-xs">
              <span className="flex items-center gap-1.5 font-bold text-ink">
                <Star className="h-4 w-4 text-clay" fill="currentColor" />
                {faDecimal(product.rating)}
              </span>
              <button
                onClick={() => {
                  setTab("reviews");
                  document.getElementById("product-tabs")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="text-ink-soft underline decoration-dotted underline-offset-4 hover:text-clay"
              >
                مشاهده دیدگاه‌ها
              </button>
              <span className="text-sage-deep font-bold">• موجود در انبار ({faNum(product.stock)} عدد)</span>
            </div>

            <p className="mt-5 text-sm leading-8 text-ink-soft">{product.description}</p>

            {/* سواچ‌های رنگ */}
            {product.colors.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-bold">
                  انتخاب رنگ / جنس: <span className="text-clay">{selectedColor?.name}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {product.colors.map((c, i) => (
                    <button
                      key={c.name}
                      onClick={() => setColorIdx(i)}
                      className={`flex items-center gap-2.5 border px-3.5 py-2.5 text-xs font-bold transition-all ${
                        colorIdx === i
                          ? "border-ink bg-paper-2 hard-shadow-sm"
                          : "border-ink/25 bg-paper hover:border-ink"
                      }`}
                    >
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-ink"
                        style={{ backgroundColor: c.hex }}
                      >
                        {colorIdx === i && <Check className="h-3.5 w-3.5 text-paper" />}
                      </span>
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* قیمت */}
            <div className="mt-7 flex items-end justify-between border-y border-ink/20 py-5">
              <div>
                {product.oldPrice && product.oldPrice > product.price && (
                  <p className="text-sm text-ink-soft line-through">
                    {priceFa(product.oldPrice)} تومان
                  </p>
                )}
                <p className="text-3xl font-extrabold text-ink">
                  {priceFa(product.price)}{" "}
                  <span className="text-sm font-medium text-ink-soft">تومان</span>
                </p>
              </div>
              <div className="text-left text-[11px] text-ink-soft">
                <p>کد کالا: <span dir="ltr">{product.sku}</span></p>
                <p className="mt-1">وزن: {product.weight}</p>
              </div>
            </div>

            {/* تعداد و دکمه‌ها */}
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
                ref={mainAddRef}
                onClick={() => handleAdd(false)}
                className="flex h-14 flex-1 items-center justify-center gap-2.5 border border-ink bg-clay px-5 text-sm font-bold text-paper transition-colors hover:bg-ink hard-shadow-sm"
              >
                <ShoppingBag className="h-5 w-5" />
                افزودن به سبد خرید
              </button>
            </div>

            <div className="mt-3 flex gap-3">
              <button
                onClick={() => handleAdd(true)}
                className="flex h-12 flex-1 items-center justify-center border border-ink bg-ink text-xs font-bold text-paper transition-colors hover:bg-clay"
              >
                خرید سریع و رفتن به پرداخت
              </button>
              <button
                onClick={() => toggleWishlist(product.slug)}
                className={`flex h-12 items-center justify-center gap-2 border border-ink px-4 text-xs font-bold transition-colors ${
                  inWishlist ? "bg-clay text-paper" : "bg-paper text-ink hover:bg-paper-2"
                }`}
              >
                <Heart className="h-4 w-4" fill={inWishlist ? "currentColor" : "none"} />
                {inWishlist ? "در علاقه‌مندی‌ها" : "علاقه‌مندی"}
              </button>
            </div>

            {/* ضمانت‌ها */}
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                { icon: Truck, t: "ارسال رایگان", s: "بالای ۳٫۵ میلیون" },
                { icon: RotateCcw, t: "۷ روز مهلت", s: "ضمانت بازگشت" },
                { icon: ShieldCheck, t: "اصالت کارگاهی", s: "قولنامه‌ی نُحاس" },
              ].map((b) => (
                <div key={b.t} className="flex flex-col items-center border border-ink/25 bg-paper-2/70 p-3 text-center">
                  <b.icon className="h-5 w-5 text-clay" />
                  <p className="mt-2 text-xs font-bold">{b.t}</p>
                  <p className="text-[10px] text-ink-soft">{b.s}</p>
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs text-ink-soft">منشأ و کارگاه: {product.origin}</p>
          </div>
        </div>

        {/* تب‌ها */}
        <section id="product-tabs" className="mt-24 scroll-mt-32">
          <div className="flex flex-wrap border-b-2 border-ink gap-1">
            {(
              [
                { key: "specs", label: "مشخصات فنی و ابعاد" },
                { key: "care", label: "نگهداری و مراقبت" },
                { key: "story", label: "قصه‌ی ساخت" },
                { key: "reviews", label: "دیدگاه‌ها و امتیاز" },
              ] as { key: TabKey; label: string }[]
            ).map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`border border-b-0 px-5 py-3.5 text-xs font-bold transition-colors sm:text-sm ${
                  tab === t.key
                    ? "border-ink bg-ink text-paper translate-y-[2px]"
                    : "border-transparent text-ink hover:text-clay"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="border border-t-0 border-ink bg-paper-2/40 p-6 md:p-10">
            {tab === "specs" && (
              <div className="grid gap-10 lg:grid-cols-2">
                <div>
                  <h3 className="font-serif text-2xl font-bold">جدول مشخصات</h3>
                  <dl className="mt-5 divide-y divide-ink/15 border border-ink bg-paper">
                    {product.specs.map((s) => (
                      <div key={s.label} className="grid grid-cols-3 gap-3 p-4 text-sm">
                        <dt className="font-bold text-ink-soft">{s.label}</dt>
                        <dd className="col-span-2 font-medium text-ink">{s.value}</dd>
                      </div>
                    ))}
                    <div className="grid grid-cols-3 gap-3 p-4 text-sm">
                      <dt className="font-bold text-ink-soft">متریال اصلی</dt>
                      <dd className="col-span-2">{product.materials.join("، ")}</dd>
                    </div>
                    <div className="grid grid-cols-3 gap-3 p-4 text-sm">
                      <dt className="font-bold text-ink-soft">محل ساخت</dt>
                      <dd className="col-span-2">{product.origin}</dd>
                    </div>
                  </dl>
                </div>
                <div className="flex flex-col justify-center">
                  <h4 className="font-serif text-2xl font-bold">چرا کالای دست‌ساز؟</h4>
                  <p className="mt-4 text-sm leading-8 text-ink-soft">
                    ابعاد و وزن در محصولات دست‌ساز ممکن است تا ±{faNum(3)} درصد تلورانس طبیعی داشته باشند؛ همین تفاوت‌های ناچیز است که تضمین می‌کند ظرف شما با دست ساخته شده، نه از خط تزریق کارخانه.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {product.materials.map((m) => (
                      <span key={m} className="border border-ink bg-sage/20 px-3 py-1.5 text-xs font-bold">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === "care" && (
              <div className="max-w-3xl">
                <h3 className="font-serif text-2xl font-bold">تا سال‌ها نو بماند</h3>
                <p className="mt-3 text-sm leading-7 text-ink-soft">
                  کالای خوب نیمی از ارزشش را از نحوه نگهداری ما می‌گیرد. این چند نکته ساده را جدی بگیرید:
                </p>
                <ul className="mt-6 space-y-4">
                  {product.care.map((c, i) => (
                    <li key={i} className="flex items-start gap-3 border border-ink/20 bg-paper p-4 text-sm leading-7">
                      <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center bg-sage-deep text-paper">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === "story" && (
              <div className="grid items-center gap-10 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <h3 className="font-serif text-3xl font-bold">از سندان تا سفره</h3>
                  <p className="mt-5 font-serif text-xl leading-10 text-ink">{product.story}</p>
                  <p className="mt-4 text-sm leading-8 text-ink-soft">{product.description}</p>
                </div>
                <div className="lg:col-span-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.images[product.images.length > 1 ? 1 : 0]}
                    alt={product.name}
                    className="aspect-[4/3] w-full border border-ink object-cover hard-shadow-clay"
                  />
                </div>
              </div>
            )}

            {tab === "reviews" && (
              <ReviewsPanel productSlug={product.slug} initialReviews={initialReviews} />
            )}
          </div>
        </section>
      </div>

      {/* افزودن چسبان پایین صفحه */}
      <div
        className={`fixed inset-x-0 bottom-0 z-[65] border-t border-ink bg-paper px-4 py-3 transition-transform duration-300 ${
          showSticky ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={activeImage} alt="" className="h-12 w-12 border border-ink object-cover" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold sm:text-sm">{product.name}</p>
              <p className="text-xs font-bold text-clay">
                {priceFa(product.price)} تومان {selectedColor ? `• ${selectedColor.name}` : ""}
              </p>
            </div>
          </div>
          <button
            onClick={() => handleAdd(false)}
            className="shrink-0 border border-ink bg-clay px-5 py-3 text-xs font-bold text-paper hover:bg-ink sm:px-8 sm:text-sm"
          >
            افزودن به سبد
          </button>
        </div>
      </div>

      {/* لایت‌باکس گالری */}
      {lightbox && (
        <div className="fixed inset-0 z-[135] flex flex-col bg-night/97 text-paper">
          <div className="flex items-center justify-between border-b border-paper/15 px-6 py-4">
            <p className="font-serif text-xl font-bold">{product.name}</p>
            <div className="flex items-center gap-4">
              <span className="text-xs text-paper/70">
                تصویر {faNum(activeIndex + 1)} از {faNum(gallery.length)}
              </span>
              <button
                onClick={() => setLightbox(false)}
                aria-label="بستن گالری"
                className="flex h-10 w-10 items-center justify-center border border-paper/50 hover:bg-clay"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4 md:p-10">
            <button
              onClick={() => setImgIdx((i) => (i - 1 + gallery.length) % gallery.length)}
              aria-label="تصویر قبلی"
              className="absolute right-4 z-10 flex h-12 w-12 items-center justify-center border border-paper/40 bg-night hover:bg-clay md:right-10"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImage}
              alt={product.name}
              className="max-h-[76vh] max-w-full border border-paper/25 object-contain"
            />

            <button
              onClick={() => setImgIdx((i) => (i + 1) % gallery.length)}
              aria-label="تصویر بعدی"
              className="absolute left-4 z-10 flex h-12 w-12 items-center justify-center border border-paper/40 bg-night hover:bg-clay md:left-10"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          </div>

          <div className="flex justify-center gap-2.5 pb-6">
            {gallery.map((src, i) => (
              <button
                key={`lb-${i}`}
                onClick={() => setImgIdx(i)}
                className={`h-14 w-14 overflow-hidden border-2 ${
                  i === activeIndex ? "border-gold" : "border-paper/20 opacity-60"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
