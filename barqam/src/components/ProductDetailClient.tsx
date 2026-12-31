"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/components/store";
import {
  BoltIcon,
  CartIcon,
  CheckIcon,
  ClockIcon,
  CompareIcon,
  HeartIcon,
  MinusIcon,
  PinIcon,
  PlusIcon,
  RefreshIcon,
  ShieldIcon,
  StarIcon,
  ToolIcon,
  TruckIcon,
} from "@/components/icons";
import { Rating } from "@/components/ui";
import { getLocalReviews, IS_STATIC, submitReview } from "@/lib/demo-bridge";
import { ProductCard } from "@/components/ProductCard";
import {
  cn,
  discountPercent,
  formatDate,
  formatNumber,
  formatToman,
  installmentPlan,
} from "@/lib/format";
import type { ProductCardData, ProductDetail, ReviewData } from "@/lib/types";

/* ───────────────────────── گالری ───────────────────────── */

export function Gallery({ product }: { product: ProductDetail }) {
  const [active, setActive] = useState(0);
  const images = product.images.length ? product.images : [""];

  return (
    <div className="card-soft overflow-hidden p-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[active]}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500"
        />
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          {product.oldPrice && (
            <span className="chip bg-accent-400 text-brand-950">
              {discountPercent(product.price, product.oldPrice).toLocaleString("fa-IR")}٪ تخفیف
            </span>
          )}
          {product.badges.slice(0, 2).map((b) => (
            <span key={b} className="chip bg-brand-900/90 text-sand-50">
              {b}
            </span>
          ))}
        </div>
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              className={cn(
                "h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2 transition",
                i === active ? "ring-brand-600" : "ring-sand-200 hover:ring-brand-200",
              )}
              aria-label={`تصویر ${formatNumber(i + 1)}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────── جعبه خرید ─────────────────────── */

export function PurchaseBox({ product }: { product: ProductDetail }) {
  const { addToCart, toggleWishlist, isWishlisted, toggleCompare, isCompared, notify } =
    useStore();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [months, setMonths] = useState(12);
  const soldOut = product.stock <= 0;

  const mini = useMemo(
    () => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      price: product.price,
      oldPrice: product.oldPrice,
      image: product.image,
    }),
    [product],
  );

  useEffect(() => {
    setQty(1);
  }, [product.id]);

  const perMonth = installmentPlan(product.price * 0.3, months);

  return (
    <div className="card-soft flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/products?brand=${encodeURIComponent(product.brand)}`}
          className="chip bg-brand-50 text-brand-700 hover:bg-brand-100"
        >
          برند {product.brand}
        </Link>
        {product.energyLabel && (
          <span className="chip bg-emerald-50 text-emerald-700">
            رده انرژی {product.energyLabel}
          </span>
        )}
        <span className="chip bg-sand-100 text-ink-soft">
          کد کالا {product.sku}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Rating value={product.rating} count={product.reviewCount} size="md" />
        <span className="h-3 w-px bg-sand-300" />
        <span className="text-[11.5px] text-ink-soft">
          {formatNumber(product.soldCount)} فروش موفق
        </span>
      </div>

      <div className="rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-200">
        <div className="flex items-end justify-between gap-3">
          <div>
            {product.oldPrice && (
              <p className="text-[12.5px] text-ink-soft/70 line-through tabular-nums">
                {formatNumber(product.oldPrice)} تومان
              </p>
            )}
            <p className="text-[26px] font-black leading-tight text-brand-800 tabular-nums">
              {formatToman(product.price)}
            </p>
            {product.oldPrice && (
              <p className="mt-1 text-[11.5px] font-bold text-emerald-700">
                {formatToman(product.oldPrice - product.price)} سود شما از این خرید
              </p>
            )}
          </div>
          <div className="text-left">
            {soldOut ? (
              <span className="chip bg-rose-50 text-rose-600">ناموجود</span>
            ) : product.stock < 8 ? (
              <span className="chip bg-amber-50 text-amber-700">
                تنها {formatNumber(product.stock)} عدد باقی مانده
              </span>
            ) : (
              <span className="chip bg-emerald-50 text-emerald-700">
                <CheckIcon className="h-3 w-3" />
                موجود در انبار مرکزی
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-white p-1 ring-1 ring-sand-200">
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(q + 1, Math.max(1, product.stock)))}
              className="grid h-9 w-9 place-items-center rounded-lg text-brand-700 transition hover:bg-brand-50 disabled:opacity-40"
              disabled={soldOut || qty >= product.stock}
              aria-label="افزایش تعداد"
            >
              <PlusIcon className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-sm font-black tabular-nums">
              {formatNumber(qty)}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="grid h-9 w-9 place-items-center rounded-lg text-brand-700 transition hover:bg-brand-50"
              aria-label="کاهش تعداد"
            >
              <MinusIcon className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={soldOut}
            onClick={() => addToCart(mini, qty, product.stock)}
            className={cn("btn h-11 flex-1 px-5 text-sm", soldOut ? "btn-ghost" : "btn-primary")}
          >
            <CartIcon className="h-4.5 w-4.5" />
            {soldOut ? "ناموجود — اطلاع‌رسانی" : "افزودن به سبد خرید"}
          </button>
        </div>

        <button
          type="button"
          disabled={soldOut}
          onClick={() => {
            addToCart(mini, qty, product.stock);
            router.push("/checkout");
          }}
          className="btn btn-accent mt-2 h-11 w-full text-sm"
        >
          <BoltIcon className="h-4 w-4" />
          خرید فوری
        </button>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            className={cn(
              "btn h-10 flex-1 gap-2 border px-3 text-[12.5px]",
              isWishlisted(product.id)
                ? "border-rose-200 bg-rose-50 text-rose-600"
                : "border-sand-300 text-ink-soft hover:bg-sand-50",
            )}
          >
            <HeartIcon className="h-4 w-4" filled={isWishlisted(product.id)} />
            علاقه‌مندی
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product)}
            className={cn(
              "btn h-10 flex-1 gap-2 border px-3 text-[12.5px]",
              isCompared(product.id)
                ? "border-brand-200 bg-brand-50 text-brand-700"
                : "border-sand-300 text-ink-soft hover:bg-sand-50",
            )}
          >
            <CompareIcon className="h-4 w-4" />
            مقایسه
          </button>
        </div>
      </div>

      {product.installmentEligible && !soldOut && (
        <div className="rounded-2xl border border-accent-200 bg-accent-50/60 p-4">
          <p className="flex items-center gap-2 text-[13px] font-extrabold text-accent-800">
            <CartIcon className="h-4 w-4" />
            خرید اقساطی تا {formatNumber(36)} ماه
          </p>
          <div className="mt-3 flex items-center gap-2">
            {[6, 12, 18, 24, 36].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMonths(m)}
                className={cn(
                  "h-8 rounded-lg px-2.5 text-[11.5px] font-bold transition",
                  months === m
                    ? "bg-accent-400 text-brand-950"
                    : "bg-white text-ink-soft ring-1 ring-sand-200 hover:bg-accent-100",
                )}
              >
                {formatNumber(m)} ماهه
              </button>
            ))}
          </div>
          <dl className="mt-3 space-y-1.5 text-[12px]">
            <div className="flex justify-between">
              <dt className="text-ink-soft">پیش‌پرداخت (۳۰٪)</dt>
              <dd className="font-bold text-ink tabular-nums">
                {formatToman(Math.round(product.price * 0.3))}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">قسط ماهانه</dt>
              <dd className="font-black text-brand-800 tabular-nums">
                {formatToman(perMonth)}
              </dd>
            </div>
          </dl>
          <Link
            href="/installment"
            className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-bold text-accent-700 hover:underline"
          >
            شرایط و مدارک خرید اقساطی
            <span aria-hidden>←</span>
          </Link>
        </div>
      )}

      <ul className="space-y-2.5 border-t border-dashed border-sand-200 pt-4 text-[12px]">
        <li className="flex items-start gap-2 text-ink-soft">
          <TruckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          ارسال از انبار تهران؛ تهران ۱ تا ۳ روز کاری، شهرستان ۳ تا ۵ روز کاری
        </li>
        <li className="flex items-start gap-2 text-ink-soft">
          <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          {product.warranty ?? "گارانتی اصالت و سلامت فیزیکی کالا"}
        </li>
        <li className="flex items-start gap-2 text-ink-soft">
          <ToolIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          نصب و راه‌اندازی توسط تکنسین رسمی (هزینه نصب در مرحله تسویه محاسبه می‌شود)
        </li>
        <li className="flex items-start gap-2 text-ink-soft">
          <RefreshIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          ۷ روز مهلت بازگشت کالا در صورت ایراد یا مغایرت
        </li>
      </ul>

      <button
        type="button"
        onClick={() => notify("کارشناسان برقام تا ۱۰ دقیقه دیگر تماس می‌گیرند", "info")}
        className="btn btn-ghost h-10 w-full text-[12.5px]"
      >
        <PinIcon className="h-4 w-4" />
        مشاوره رایگان خرید این محصول
      </button>
    </div>
  );
}

/* ─────────────────────── تب‌های محتوا ─────────────────── */

const TABS = [
  { id: "specs", label: "مشخصات فنی" },
  { id: "desc", label: "معرفی و بررسی" },
  { id: "reviews", label: "نظرات کاربران" },
  { id: "service", label: "ارسال و خدمات" },
];

export function ProductTabs({
  product,
  reviews,
}: {
  product: ProductDetail;
  reviews: ReviewData[];
}) {
  const [tab, setTab] = useState("specs");

  return (
    <div className="card-soft overflow-hidden">
      <div className="flex gap-1 overflow-x-auto border-b border-sand-200 bg-sand-50 p-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "shrink-0 rounded-xl px-4 py-2.5 text-[12.5px] font-bold transition",
              tab === t.id
                ? "bg-white text-brand-800 shadow-sm ring-1 ring-sand-200"
                : "text-ink-soft hover:text-brand-700",
            )}
          >
            {t.label}
            {t.id === "reviews" && reviews.length > 0 && (
              <span className="mr-1.5 text-[11px] text-ink-soft/70">
                ({formatNumber(reviews.length)})
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="p-5">
        {tab === "specs" && (
          <div className="space-y-6">
            <dl className="grid gap-x-8 gap-y-0 sm:grid-cols-2">
              <div className="flex items-center justify-between border-b border-dashed border-sand-200 py-2.5 text-[12.5px] sm:col-span-2">
                <dt className="font-bold text-ink">برند</dt>
                <dd className="text-ink-soft">{product.brand}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-sand-200 py-2.5 text-[12.5px]">
                <dt className="font-bold text-ink">رنگ</dt>
                <dd className="text-ink-soft">{product.colorName ?? "—"}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-dashed border-sand-200 py-2.5 text-[12.5px]">
                <dt className="font-bold text-ink">دسته‌بندی</dt>
                <dd className="text-ink-soft">{product.categoryName ?? "—"}</dd>
              </div>
            </dl>

            {product.specs.map((group) => (
              <div key={group.group}>
                <h3 className="mb-3 flex items-center gap-2 text-[14px] font-extrabold text-ink">
                  <span className="h-4 w-1 rounded-full bg-accent-400" />
                  {group.group}
                </h3>
                <dl className="grid gap-x-8 sm:grid-cols-2">
                  {group.items.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4 border-b border-dashed border-sand-200 py-2.5 text-[12.5px]"
                    >
                      <dt className="text-ink-soft">{item.label}</dt>
                      <dd className="font-semibold text-ink">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        )}

        {tab === "desc" && (
          <div className="space-y-4 text-[13.5px] leading-9 text-ink-soft">
            <p className="font-bold text-ink">{product.shortDescription}</p>
            <p>{product.description}</p>
            <div className="grid gap-3 rounded-2xl bg-sand-50 p-4 sm:grid-cols-3">
              {[
                { icon: ShieldIcon, title: "گارانتی", text: product.warranty ?? "گارانتی شرکتی" },
                { icon: TruckIcon, title: "ارسال", text: "باربری تخصصی لوازم سنگین" },
                { icon: ToolIcon, title: "نصب", text: "تکنسین رسمی در محل شما" },
              ].map((i) => (
                <div key={i.title} className="flex items-start gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-brand-700 ring-1 ring-sand-200">
                    <i.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-bold text-ink">{i.title}</p>
                    <p className="text-[11.5px] leading-6">{i.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "reviews" && <ReviewSection product={product} reviews={reviews} />}

        {tab === "service" && (
          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                icon: TruckIcon,
                title: "روش‌های ارسال",
                items: [
                  "تهران: ارسال اکسپرس ۳ ساعته برای کالاهای سبک",
                  "لوازم سنگین: باربری اختصاصی با بیمه محموله و هماهنگی تلفنی",
                  "شهرستان‌ها: تیپاکس یا پست پیشتاز، ۳ تا ۵ روز کاری",
                  "ارسال رایگان برای سفارش‌های بالای ۲۰ میلیون تومان",
                ],
              },
              {
                icon: ToolIcon,
                title: "نصب و راه‌اندازی",
                items: [
                  "نصب لباسشویی، ظرفشویی و یخچال رایگان است",
                  "نصب کولر گازی و پکیج با لوله‌کشی استاندارد (هزینه جداگانه)",
                  "آموزش کار با دستگاه به خریدار در محل",
                  "سرویس دوره‌ای سالانه با تخفیف ویژه مشتریان برقام",
                ],
              },
              {
                icon: RefreshIcon,
                title: "بازگشت و تعویض",
                items: [
                  "۷ روز مهلت بازگشت در صورت ایراد فنی یا مغایرت",
                  "بازگشت کالا با هماهنگی پشتیبانی و باربری رایگان",
                  "استرداد مبلغ حداکثر ۷۲ ساعت پس از تأیید کارشناس",
                  "کالای باز شده بدون ایراد، مشمول ۵٪ کسر هزینه بسته‌بندی است",
                ],
              },
              {
                icon: ShieldIcon,
                title: "گارانتی",
                items: [
                  "گارانتی رسمی شرکتی با هولوگرام اصالت",
                  "پوشش کمپرسور و موتور تا ۱۲۴ ماه در مدل‌های منتخب",
                  "تأمین قطعات اصلی حداقل تا ۱۰ سال",
                  "پشتیبانی تلفنی ۹ صبح تا ۹ شب در تمام روزهای هفته",
                ],
              },
            ].map((block) => (
              <div key={block.title} className="rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-200">
                <h3 className="mb-3 flex items-center gap-2 text-[13.5px] font-extrabold text-ink">
                  <block.icon className="h-4 w-4 text-brand-600" />
                  {block.title}
                </h3>
                <ul className="space-y-2 text-[12.5px] leading-7 text-ink-soft">
                  {block.items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────── نظرات ─────────────────────── */

function ReviewSummary({ reviews }: { reviews: ReviewData[] }) {
  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));
  const total = reviews.length || 1;
  const avg = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-200">
      <div className="flex items-center gap-4">
        <div className="text-center">
          <p className="text-3xl font-black text-brand-800 tabular-nums">
            {avg.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}
          </p>
          <div className="mt-1 flex justify-center text-accent-400">
            {[1, 2, 3, 4, 5].map((i) => (
              <StarIcon key={i} filled={avg >= i - 0.4} className="h-3.5 w-3.5" />
            ))}
          </div>
          <p className="mt-1 text-[11px] text-ink-soft">
            از {formatNumber(reviews.length)} نظر
          </p>
        </div>
        <ul className="flex-1 space-y-1">
          {counts.map((c) => (
            <li key={c.star} className="flex items-center gap-2 text-[11px]">
              <span className="w-8 text-ink-soft">{formatNumber(c.star)} ستاره</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-sand-200">
                <span
                  className="block h-full rounded-full bg-accent-400"
                  style={{ width: `${(c.count / total) * 100}%` }}
                />
              </span>
              <span className="w-6 text-left text-ink-soft tabular-nums">
                {formatNumber(c.count)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ReviewSection({
  product,
  reviews,
}: {
  product: ProductDetail;
  reviews: ReviewData[];
}) {
  const { notify } = useStore();
  // خروجی استاتیک: نظرهای ثبت‌شده‌ی بازدیدکننده در localStorage نگه‌داری می‌شود
  const [localReviews, setLocalReviews] = useState<ReviewData[]>([]);
  useEffect(() => {
    setLocalReviews(getLocalReviews(product.slug));
  }, [product.slug]);
  const allReviews = useMemo(() => [...localReviews, ...reviews], [localReviews, reviews]);
  const [form, setForm] = useState({
    author: "",
    city: "",
    rating: 5,
    title: "",
    text: "",
    pros: "",
    cons: "",
  });
  const [state, setState] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    setError(null);
    try {
      const data = await submitReview({
        productSlug: product.slug,
        author: form.author,
        city: form.city,
        rating: form.rating,
        title: form.title,
        text: form.text,
        pros: form.pros.split("،").map((s) => s.trim()).filter(Boolean),
        cons: form.cons.split("،").map((s) => s.trim()).filter(Boolean),
      });
      if (!data.ok) {
        setError(data.error ?? "ثبت نظر ناموفق بود");
        notify(data.error ?? "ثبت نظر ناموفق بود", "error");
      } else {
        setForm({ author: "", city: "", rating: 5, title: "", text: "", pros: "", cons: "" });
        if (IS_STATIC) {
          setLocalReviews(getLocalReviews(product.slug));
          notify("نظر شما ثبت شد (در نسخه نمایشی فقط در مرورگر شما ذخیره می‌شود)");
        } else {
          notify("نظر شما ثبت شد و پس از تأیید نمایش داده می‌شود");
          window.setTimeout(() => window.location.reload(), 900);
        }
      }
    } catch {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setState("idle");
    }
  }

  return (
    <div className="space-y-6">
      <ReviewSummary reviews={allReviews} />

      {allReviews.length === 0 ? (
        <p className="rounded-2xl bg-sand-50 p-4 text-[12.5px] text-ink-soft ring-1 ring-sand-200">
          هنوز نظری برای این محصول ثبت نشده است. اولین نفری باشید که تجربه خرید خود را
          می‌نویسید.
        </p>
      ) : (
        <ul className="space-y-3">
          {allReviews.map((r) => (
            <li key={r.id} className="rounded-2xl border border-sand-200 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-[13px] font-black text-brand-700">
                  {r.author.slice(0, 1)}
                </span>
                <div className="flex-1">
                  <p className="text-[13px] font-bold text-ink">
                    {r.author}
                    {r.city && <span className="text-ink-soft"> — {r.city}</span>}
                  </p>
                  <p className="flex items-center gap-2 text-[11px] text-ink-soft">
                    <Rating value={r.rating} />
                    <span>{formatDate(r.createdAt)}</span>
                  </p>
                </div>
                {r.verified && (
                  <span className="chip bg-emerald-50 text-emerald-700">
                    <CheckIcon className="h-3 w-3" />
                    خریدار این محصول
                  </span>
                )}
              </div>
              {r.title && (
                <h4 className="mt-3 text-[13px] font-extrabold text-ink">{r.title}</h4>
              )}
              <p className="mt-1.5 text-[12.5px] leading-7 text-ink-soft">{r.body}</p>
              {(r.pros.length > 0 || r.cons.length > 0) && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {r.pros.length > 0 && (
                    <div className="rounded-xl bg-emerald-50/70 p-3">
                      <p className="mb-1.5 text-[11.5px] font-bold text-emerald-800">
                        نقاط قوت
                      </p>
                      <ul className="space-y-1 text-[11.5px] text-emerald-900/80">
                        {r.pros.map((p) => (
                          <li key={p} className="flex gap-1.5">
                            <CheckIcon className="h-3.5 w-3.5 shrink-0" />
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {r.cons.length > 0 && (
                    <div className="rounded-xl bg-rose-50/70 p-3">
                      <p className="mb-1.5 text-[11.5px] font-bold text-rose-800">نقاط ضعف</p>
                      <ul className="space-y-1 text-[11.5px] text-rose-900/80">
                        {r.cons.map((c) => (
                          <li key={c} className="flex gap-1.5">
                            <span className="mt-1.5 h-1 w-3 shrink-0 rounded-full bg-rose-400" />
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={submit} className="rounded-2xl border border-sand-200 bg-sand-50 p-4">
        <h3 className="text-[14px] font-extrabold text-ink">ثبت نظر و امتیاز شما</h3>
        <p className="mt-1 text-[11.5px] text-ink-soft">
          تجربه واقعی‌تان از کار با این دستگاه را بنویسید؛ نظرات تأیید‌شده به خریداران
          دیگر کمک می‌کند.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            className="field h-10 text-[12.5px]"
            placeholder="نام و نام خانوادگی *"
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
            required
            minLength={3}
          />
          <input
            className="field h-10 text-[12.5px]"
            placeholder="شهر (اختیاری)"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="text-[12.5px] font-bold text-ink">امتیاز شما:</span>
          <div className="flex items-center gap-1" dir="ltr">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setForm({ ...form, rating: s })}
                aria-label={`${s} ستاره`}
                className={cn(
                  "transition",
                  s <= form.rating ? "text-accent-400" : "text-sand-300 hover:text-accent-200",
                )}
              >
                <StarIcon filled={s <= form.rating} className="h-5 w-5" />
              </button>
            ))}
          </div>
        </div>

        <input
          className="field mt-3 h-10 text-[12.5px]"
          placeholder="عنوان نظر (اختیاری)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          className="field mt-3 min-h-28 text-[12.5px] leading-7"
          placeholder="متن نظر شما * (حداقل ۱۰ نویسه)"
          value={form.text}
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          required
          minLength={10}
        />
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input
            className="field h-10 text-[12.5px]"
            placeholder="نقاط قوت (با ، جدا کنید)"
            value={form.pros}
            onChange={(e) => setForm({ ...form, pros: e.target.value })}
          />
          <input
            className="field h-10 text-[12.5px]"
            placeholder="نقاط ضعف (با ، جدا کنید)"
            value={form.cons}
            onChange={(e) => setForm({ ...form, cons: e.target.value })}
          />
        </div>

        {error && (
          <p className="mt-3 rounded-xl bg-rose-50 p-2.5 text-[12px] font-semibold text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={state === "loading"}
          className="btn btn-primary mt-4 h-11 px-6 text-sm"
        >
          {state === "loading" ? "در حال ثبت…" : "ثبت نظر"}
        </button>
      </form>
    </div>
  );
}

/* ─────────────────── نوار خرید چسبان موبایل ─────────────────── */

export function StickyBuyBar({ product }: { product: ProductDetail }) {
  const { addToCart } = useStore();
  const router = useRouter();
  if (product.stock <= 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-sand-200 bg-white/96 px-4 py-3 shadow-[0_-12px_30px_-20px_rgba(15,47,44,0.7)] backdrop-blur lg:hidden">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <p className="text-[10.5px] text-ink-soft">قیمت نهایی</p>
          <p className="text-[15px] font-black text-brand-800 tabular-nums">
            {formatToman(product.price)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => addToCart(
            {
              id: product.id,
              slug: product.slug,
              name: product.name,
              brand: product.brand,
              price: product.price,
              oldPrice: product.oldPrice,
              image: product.image,
            },
            1,
            product.stock,
          )}
          className="btn btn-ghost h-11 px-4 text-[12.5px]"
        >
          <CartIcon className="h-4 w-4" />
          سبد
        </button>
        <button
          type="button"
          onClick={() => {
            addToCart(
              {
                id: product.id,
                slug: product.slug,
                name: product.name,
                brand: product.brand,
                price: product.price,
                oldPrice: product.oldPrice,
                image: product.image,
              },
              1,
              product.stock,
            );
            router.push("/checkout");
          }}
          className="btn btn-primary h-11 flex-1 text-[13px]"
        >
          خرید فوری
        </button>
      </div>
    </div>
  );
}

/* ─────────────────── محصولات مرتبط ─────────────────── */

export function RelatedProducts({ products }: { products: ProductCardData[] }) {
  if (!products.length) return null;
  return (
    <section className="container-x mt-14">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-bold text-accent-600">شاید بپسندید</p>
          <h2 className="text-xl font-extrabold text-ink">محصولات مشابه</h2>
        </div>
        <Link href="/products" className="btn btn-ghost px-4 py-2 text-[12.5px]">
          همه محصولات
          <span aria-hidden>←</span>
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

/* ─────────────────── آخرین بازدیدها ─────────────────── */

export function RecentlyViewed() {
  const { recent } = useStore();
  if (recent.length < 2) return null;
  return (
    <section className="container-x mt-12">
      <h2 className="mb-4 flex items-center gap-2 text-[15px] font-extrabold text-ink">
        <ClockIcon className="h-4 w-4 text-brand-600" />
        آخرین بازدیدهای شما
      </h2>
      <div className="hide-scrollbar flex gap-3 overflow-x-auto pb-2">
        {recent.map((p) => (
          <Link
            key={p.id}
            href={`/product/${p.slug}`}
            className="flex w-56 shrink-0 items-center gap-3 rounded-2xl bg-white p-2.5 ring-1 ring-sand-200 transition hover:ring-brand-300"
          >
            <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand-100">
              {p.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" className="h-full w-full object-cover" />
              )}
            </span>
            <span className="min-w-0">
              <span className="line-clamp-2 text-[12px] font-bold leading-5 text-ink">
                {p.name}
              </span>
              <span className="mt-1 block text-[11px] font-bold text-brand-700 tabular-nums">
                {formatToman(p.price)}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
