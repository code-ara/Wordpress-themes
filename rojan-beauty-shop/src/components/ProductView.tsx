"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { useCart } from "@/components/CartContext";
import {
  CartIcon,
  CheckIcon,
  ChevronLeft,
  ClockIcon,
  DropIcon,
  HeartIcon,
  LeafIcon,
  MinusIcon,
  PlusIcon,
  ShieldIcon,
  SparkleIcon,
  TruckIcon,
} from "@/components/Icons";
import { Rating } from "@/components/Rating";
import type { ProductData } from "@/lib/types";
import { discountPercent, formatNumber, formatPrice } from "@/lib/utils";

type TabKey = "description" | "ingredients" | "howto" | "shipping";

export function ProductView({
  product,
  categoryName,
  ratingValue,
}: {
  product: ProductData;
  categoryName: string;
  ratingValue: number;
}) {
  const { addItem, openCart, toast, toggleWishlist, isWishlisted } = useCart();
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [shade, setShade] = useState(product.shades?.[0]?.name ?? undefined);
  const [tab, setTab] = useState<TabKey>("description");

  const off = discountPercent(product.price, product.oldPrice);
  const soldOut = product.stock <= 0;
  const liked = isWishlisted(product.slug);

  const handleAdd = (buyNow = false) => {
    if (soldOut) {
      toast("این محصول فعلاً ناموجود است.", "error");
      return;
    }
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      price: product.price,
      image: product.images[0] ?? "",
      qty,
      shade,
      maxStock: product.stock,
    });
    toast(buyNow ? "در حال انتقال به پرداخت…" : `${product.name} به سبد اضافه شد`);
    if (buyNow) {
      window.location.href = "/checkout";
    } else {
      openCart();
    }
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: "description", label: "معرفی و بررسی" },
    { key: "ingredients", label: "ترکیبات" },
    { key: "howto", label: "طرز استفاده" },
    { key: "shipping", label: "ارسال و بازگشت" },
  ];

  return (
    <div className="container-x py-8">
      <nav className="flex flex-wrap items-center gap-2 text-[12px] text-plum-500">
        <Link href="/" className="hover:text-brand-600">
          خانه
        </Link>
        <ChevronLeft className="size-3.5 -rotate-180 opacity-50" />
        <Link href="/shop" className="hover:text-brand-600">
          فروشگاه
        </Link>
        <ChevronLeft className="size-3.5 -rotate-180 opacity-50" />
        <Link href={`/shop?category=${product.categorySlug}`} className="hover:text-brand-600">
          {categoryName}
        </Link>
        <ChevronLeft className="size-3.5 -rotate-180 opacity-50" />
        <span className="line-clamp-1 font-bold text-plum-800">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] xl:grid-cols-[minmax(0,1fr)_27rem]">
        {/* گالری */}
        <div>
          <div className="relative overflow-hidden rounded-[2rem] border border-plum-100 bg-white">
            <Image
              key={activeImage}
              src={product.images[activeImage] ?? product.images[0] ?? ""}
              alt={product.name}
              width={1000}
              height={1000}
              priority
              className="animate-fade-in aspect-square w-full object-cover"
            />
            <div className="absolute right-4 top-4 flex flex-col gap-2">
              {off > 0 && (
                <span className="chip bg-brand-600 text-white shadow-soft">
                  {off.toLocaleString("fa-IR")}٪ تخفیف
                </span>
              )}
              {product.isNew && <span className="chip bg-emerald-500 text-white">جدید</span>}
              {product.isBestseller && (
                <span className="chip bg-plum-900 text-cream-100">
                  <SparkleIcon className="size-3" />
                  پرفروش
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => toggleWishlist(product.slug)}
              aria-label="علاقه‌مندی"
              className={`btn absolute left-4 top-4 size-10 backdrop-blur transition ${
                liked
                  ? "bg-brand-600 text-white"
                  : "border border-plum-200 bg-white/85 text-plum-500 hover:text-brand-600"
              }`}
            >
              <HeartIcon className="size-5" filled={liked} />
            </button>
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`relative size-20 shrink-0 overflow-hidden rounded-2xl border-2 transition sm:size-24 ${
                    index === activeImage
                      ? "border-brand-500 shadow-soft"
                      : "border-plum-100 hover:border-brand-200"
                  }`}
                >
                  <Image src={image} alt="" width={200} height={200} className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { icon: TruckIcon, title: "ارسال سریع", text: "تهران همان روز، شهرستان ۲ تا ۴ روز کاری" },
              { icon: ShieldIcon, title: "ضمانت اصالت", text: "بچ‌کد قابل استعلام + بازگشت ۷ روزه" },
              { icon: LeafIcon, title: "تست درماتولوژیک", text: "مناسب پوست‌های حساس و مستعد جوش" },
            ].map((item) => (
              <div key={item.title} className="card flex items-start gap-3 p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <item.icon className="size-5" />
                </span>
                <div>
                  <p className="text-[12.5px] font-extrabold text-plum-900">{item.title}</p>
                  <p className="mt-1 text-[11px] leading-5 text-plum-500">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* اطلاعات و خرید */}
        <div className="lg:sticky lg:top-36 lg:self-start">
          <div className="card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="chip bg-cream-200 text-plum-700">{product.brand}</span>
              <span className="text-[11.5px] text-plum-400">
                کد محصول: RJ-{String(product.id).padStart(4, "0")}
              </span>
            </div>

            <h1 className="mt-3 text-[clamp(1.3rem,2.6vw,1.75rem)] font-black leading-snug text-plum-950">
              {product.name}
            </h1>

            <p className="mt-2 text-[13px] leading-7 text-plum-600">{product.shortDescription}</p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Rating value={ratingValue} count={product.reviewCount} showValue size="md" />
              <span className="text-[11.5px] text-plum-500">
                {formatNumber(product.sold)} فروش موفق
              </span>
              <span className="text-[11.5px] text-plum-500">
                {formatNumber(product.views)} بازدید
              </span>
            </div>

            {product.volume && (
              <p className="mt-3 flex items-center gap-1.5 text-[12px] font-semibold text-plum-500">
                <DropIcon className="size-4 text-brand-500" />
                حجم: {product.volume}
              </p>
            )}

            <div className="mt-5 rounded-2xl bg-cream-100 p-4">
              {product.oldPrice && (
                <div className="flex items-center gap-2">
                  <p className="text-[13px] text-plum-400 line-through">
                    {formatPrice(product.oldPrice)}
                  </p>
                  <span className="chip bg-brand-600 text-white">
                    {off.toLocaleString("fa-IR")}٪ تخفیف
                  </span>
                </div>
              )}
              <div className="mt-1 flex items-end gap-2">
                <p className="text-[28px] font-black leading-none text-plum-950">
                  {formatPrice(product.price)}
                </p>
                <span className="pb-1 text-[12px] font-bold text-plum-500">تومان</span>
              </div>
            </div>

            {product.shades && product.shades.length > 0 && (
              <div className="mt-5">
                <p className="text-[12.5px] font-extrabold text-plum-900">
                  انتخاب رنگ:{" "}
                  <span className="font-semibold text-brand-700">{shade}</span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.shades.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setShade(item.name)}
                      title={item.name}
                      aria-label={item.name}
                      className={`relative grid size-10 place-items-center rounded-full ring-2 ring-offset-2 transition ${
                        shade === item.name ? "ring-brand-600" : "ring-plum-100 hover:ring-brand-200"
                      }`}
                      style={{ backgroundColor: item.hex }}
                    >
                      {shade === item.name && <CheckIcon className="size-4 text-white drop-shadow" />}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 flex items-center gap-3">
              <div className="flex items-center gap-1 rounded-full border border-plum-200 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.min(prev + 1, product.stock || 1))}
                  className="btn size-9 text-plum-700 hover:text-brand-600"
                  aria-label="افزایش تعداد"
                >
                  <PlusIcon className="size-4" />
                </button>
                <span className="min-w-8 text-center text-[14px] font-black text-plum-950">
                  {qty.toLocaleString("fa-IR")}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  className="btn size-9 text-plum-700 hover:text-rose-500"
                  aria-label="کاهش تعداد"
                >
                  <MinusIcon className="size-4" />
                </button>
              </div>

              {soldOut ? (
                <span className="chip bg-stone-100 text-stone-600">ناموجود</span>
              ) : product.stock < 10 ? (
                <span className="flex items-center gap-1.5 text-[12px] font-bold text-amber-600">
                  <ClockIcon className="size-4" />
                  تنها {formatNumber(product.stock)} عدد در انبار
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-[12px] font-bold text-emerald-600">
                  <CheckIcon className="size-4" />
                  موجود در انبار
                </span>
              )}
            </div>

            <div className="mt-5 grid gap-2.5">
              <button
                type="button"
                onClick={() => handleAdd(false)}
                disabled={soldOut}
                className="btn btn-primary h-13 text-sm"
              >
                <CartIcon className="size-5" />
                افزودن به سبد خرید
              </button>
              <button
                type="button"
                onClick={() => handleAdd(true)}
                disabled={soldOut}
                className="btn btn-dark h-12 text-[13px]"
              >
                خرید فوری
              </button>
            </div>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-[11.5px] text-plum-500">
              <ShieldIcon className="size-4 text-brand-500" />
              پرداخت امن از طریق درگاه بانکی معتبر
            </p>
          </div>

          <div className="card mt-4 flex items-center gap-3 p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gold-300/25 text-gold-600">
              <SparkleIcon className="size-5.5" />
            </span>
            <div>
              <p className="text-[12.5px] font-extrabold text-plum-900">
                مشاوره رایگان انتخاب محصول
              </p>
              <p className="mt-0.5 text-[11.5px] leading-5 text-plum-500">
                مطمئن نیستید این محصول مناسب پوست شماست؟ با کارشناسان ما تماس بگیرید.
              </p>
              <a
                href="tel:02191001234"
                className="mt-1.5 inline-block text-[12px] font-bold text-brand-700 hover:underline"
                dir="ltr"
              >
                ۰۲۱-۹۱۰۰۱۲۳۴
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* تب‌ها */}
      <section className="mt-12">
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-plum-100 pb-px">
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`relative shrink-0 px-4 py-3 text-[13.5px] font-bold transition ${
                tab === item.key ? "text-brand-700" : "text-plum-500 hover:text-plum-800"
              }`}
            >
              {item.label}
              {tab === item.key && (
                <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600" />
              )}
            </button>
          ))}
        </div>

        <div key={tab} className="animate-fade-in card mt-5 p-6">
          {tab === "description" && (
            <div className="max-w-3xl space-y-4 text-[13.5px] leading-8 text-plum-700">
              <p>{product.description}</p>
              {product.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {product.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/shop?tag=${encodeURIComponent(tag)}`}
                      className="chip border border-plum-200 bg-white text-plum-600 transition hover:border-brand-300 hover:text-brand-700"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "ingredients" &&
            (product.ingredients ? (
              <p className="max-w-3xl text-[13.5px] leading-8 text-plum-700">{product.ingredients}</p>
            ) : (
              <p className="text-[13px] text-plum-500">
                برای دریافت لیست ترکیبات با پشتیبانی تماس بگیرید.
              </p>
            ))}

          {tab === "howto" &&
            (product.howToUse ? (
              <p className="max-w-3xl text-[13.5px] leading-8 text-plum-700">{product.howToUse}</p>
            ) : (
              <p className="text-[13px] text-plum-500">
                دستور مصرف روی بسته‌بندی محصول درج شده است.
              </p>
            ))}

          {tab === "shipping" && (
            <div className="grid gap-4 text-[13px] leading-7 text-plum-700 md:grid-cols-2">
              <div>
                <p className="font-extrabold text-plum-900">روش‌های ارسال</p>
                <ul className="mt-2 space-y-1.5 text-plum-600">
                  <li>• پیک فوری در تهران (تحویل ۴ ساعته) — ۸۹٬۰۰۰ تومان</li>
                  <li>• پست پیشتاز به سراسر کشور — ۶۹٬۰۰۰ تومان</li>
                  <li>• ارسال رایگان برای سفارش‌های بالای ۱٬۵۰۰٬۰۰۰ تومان</li>
                </ul>
              </div>
              <div>
                <p className="font-extrabold text-plum-900">شرایط بازگشت کالا</p>
                <ul className="mt-2 space-y-1.5 text-plum-600">
                  <li>• تا ۷ روز پس از تحویل، در صورت مغایرت یا نقص</li>
                  <li>• پلمپ محصول باز نشده باشد (به‌جز موارد معیوب)</li>
                  <li>• بازگشت وجه حداکثر ۷۲ ساعت پس از تأیید کارشناس</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
