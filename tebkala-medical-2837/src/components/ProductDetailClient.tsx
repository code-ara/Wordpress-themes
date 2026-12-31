"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "./CartContext";
import {
  calcDiscountPercent,
  formatDateFa,
  formatToman,
  toPersianDigits,
} from "@/lib/format";
import type { ProductSpec, Review } from "@/db/schema";
import {
  ShoppingCart,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Star,
  Plus,
  Minus,
  FileText,
  ListChecks,
  MessageSquare,
  Award,
  Loader2,
  Send,
} from "lucide-react";

type ProductDetailProps = {
  product: {
    id: number;
    title: string;
    slug: string;
    sku: string;
    categoryName: string;
    categorySlug: string;
    brand: string;
    shortDescription: string;
    description: string;
    price: number;
    salePrice: number | null;
    stock: number;
    imageUrl: string;
    gallery: string[];
    specs: ProductSpec[];
    warranty: string;
    licenseCode: string;
    rating: number;
    reviewCount: number;
  };
  initialReviews: Review[];
};

export default function ProductDetailClient({
  product,
  initialReviews,
}: ProductDetailProps) {
  const { addToCart, showToast } = useCart();
  const router = useRouter();

  const images =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [product.imageUrl];
  const [activeImage, setActiveImage] = useState(images[0]);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<"desc" | "specs" | "reviews">(
    "specs"
  );

  // Reviews state
  const [reviewsList, setReviewsList] = useState<Review[]>(initialReviews);
  const [currentRating, setCurrentRating] = useState(product.rating);
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("خریدار کالا");
  const [newRating, setNewRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const discount = calcDiscountPercent(product.price, product.salePrice);
  const unitPrice = product.salePrice ?? product.price;
  const outOfStock = product.stock <= 0;

  const handleAddToCart = async (goCheckout = false) => {
    if (outOfStock || adding) return;
    setAdding(true);
    const ok = await addToCart(product.id, quantity, !goCheckout);
    setAdding(false);
    if (ok && goCheckout) {
      router.push("/checkout");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) {
      showToast("لطفاً نام و متن دیدگاه خود را وارد کنید", "error");
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName,
          authorRole,
          rating: newRating,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "خطا در ثبت دیدگاه", "error");
        return;
      }
      setReviewsList((prev) => [data.review, ...prev]);
      if (data.stats?.avgRating) {
        setCurrentRating(data.stats.avgRating);
      }
      setAuthorName("");
      setComment("");
      setNewRating(5);
      showToast("دیدگاه شما با موفقیت ثبت و منتشر شد", "success");
    } catch {
      showToast("خطا در ارتباط با سرور", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
        <Link href="/" className="hover:text-teal-700">
          خانه
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-teal-700">
          فروشگاه
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${product.categorySlug}`}
          className="hover:text-teal-700"
        >
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-slate-800 font-bold">{product.title}</span>
      </nav>

      {/* Main Product Box */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Gallery */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative aspect-square rounded-2xl border border-slate-100 bg-white p-6 flex items-center justify-center overflow-hidden">
              {discount > 0 && (
                <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-red-500 text-white text-xs font-bold shadow">
                  {toPersianDigits(discount)}٪ تخفیف ویژه
                </span>
              )}
              <span className="absolute top-4 left-4 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                <span>{product.licenseCode}</span>
              </span>
              <img
                src={activeImage}
                alt={product.title}
                className="w-full h-full object-contain"
              />
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-2.5">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-20 rounded-xl border p-1.5 bg-white overflow-hidden cursor-pointer transition-all ${
                      activeImage === img
                        ? "border-teal-600 ring-2 ring-teal-600/20"
                        : "border-slate-200 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Purchase Box */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 font-bold">
                برند: {product.brand}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-medium">
                شناسه کالا (SKU): {product.sku}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{toPersianDigits(currentRating.toFixed(1))}</span>
                <span className="text-slate-500 font-normal">
                  ({toPersianDigits(reviewsList.length)} دیدگاه)
                </span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
              {product.title}
            </h1>

            <p className="text-sm text-slate-600 leading-7 bg-slate-50 rounded-2xl p-4 border border-slate-100">
              {product.shortDescription}
            </p>

            {/* Quick Key Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/70 text-emerald-900 font-semibold">
                <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{product.warranty}</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-sky-50/70 border border-sky-200/70 text-sky-900 font-semibold">
                <Truck className="w-4 h-4 text-sky-600 shrink-0" />
                <span>ارسال سریع بیمه شده به سراسر کشور</span>
              </div>
            </div>

            {/* Price & Stock */}
            <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500 mb-1">
                    قیمت مصرف‌کننده:
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl sm:text-3xl font-black text-teal-800">
                      {formatToman(unitPrice)}
                    </span>
                    {product.salePrice && product.salePrice < product.price && (
                      <span className="text-sm text-slate-400 line-through font-medium">
                        {formatToman(product.price)}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  {outOfStock ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold">
                      ناموجود در انبار
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      موجود ({toPersianDigits(product.stock)} عدد در انبار)
                    </span>
                  )}
                </div>
              </div>

              {/* Quantity & Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="inline-flex items-center bg-white border border-slate-300 rounded-xl h-12">
                  <button
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock, q + 1))
                    }
                    disabled={outOfStock || quantity >= product.stock}
                    className="w-10 h-full flex items-center justify-center text-slate-700 hover:text-teal-700 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-extrabold text-slate-900">
                    {toPersianDigits(quantity)}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="w-10 h-full flex items-center justify-center text-slate-700 hover:text-teal-700 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => handleAddToCart(false)}
                  disabled={outOfStock || adding}
                  className="flex-1 min-w-[180px] h-12 px-6 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-teal-700/20 transition-all cursor-pointer"
                >
                  {adding ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5" />
                      <span>افزودن به سبد خرید</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleAddToCart(true)}
                  disabled={outOfStock || adding}
                  className="h-12 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  خرید سریع
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Classic WooCommerce Tabs */}
      <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50/70 px-4 sm:px-6">
          <button
            onClick={() => setActiveTab("specs")}
            className={`px-5 py-4 text-sm font-bold inline-flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === "specs"
                ? "border-teal-700 text-teal-800 bg-white"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <ListChecks className="w-4 h-4" />
            <span>مشخصات فنی</span>
          </button>
          <button
            onClick={() => setActiveTab("desc")}
            className={`px-5 py-4 text-sm font-bold inline-flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === "desc"
                ? "border-teal-700 text-teal-800 bg-white"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>توضیحات تکمیلی</span>
          </button>
          <button
            onClick={() => setActiveTab("reviews")}
            className={`px-5 py-4 text-sm font-bold inline-flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === "reviews"
                ? "border-teal-700 text-teal-800 bg-white"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>دیدگاه کاربران ({toPersianDigits(reviewsList.length)})</span>
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {activeTab === "specs" && (
            <div className="max-w-3xl">
              <h2 className="text-base font-extrabold text-slate-900 mb-4">
                جدول مشخصات فنی و استانداردهای کالا
              </h2>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {product.specs.map((spec, idx) => (
                  <div
                    key={idx}
                    className={`grid grid-cols-1 sm:grid-cols-3 gap-2 p-3.5 text-sm ${
                      idx % 2 === 0 ? "bg-slate-50/70" : "bg-white"
                    }`}
                  >
                    <div className="font-bold text-slate-600">{spec.label}</div>
                    <div className="sm:col-span-2 font-semibold text-slate-900">
                      {spec.value}
                    </div>
                  </div>
                ))}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3.5 text-sm bg-teal-50/40">
                  <div className="font-bold text-slate-600">
                    کد مجوز وزارت بهداشت (IMED)
                  </div>
                  <div className="sm:col-span-2 font-mono font-bold text-teal-800">
                    {product.licenseCode}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "desc" && (
            <div className="max-w-3xl space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">
                نقد و بررسی تخصصی {product.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-8 whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Review List */}
              <div className="lg:col-span-7 space-y-4">
                <h2 className="text-base font-extrabold text-slate-900">
                  نظرات ثبت‌شده توسط پزشکان و خریداران
                </h2>
                {reviewsList.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-500">
                    هنوز دیدگاهی برای این کالا ثبت نشده است. اولین نفر باشید!
                  </div>
                ) : (
                  reviewsList.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/40 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {rev.authorName}
                          </div>
                          <div className="text-[11px] text-teal-700 font-medium">
                            {rev.authorRole} • {formatDateFa(rev.createdAt)}
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < rev.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-slate-300"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-slate-700 leading-7">
                        {rev.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Add Review Form */}
              <div className="lg:col-span-5">
                <form
                  onSubmit={handleReviewSubmit}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4"
                >
                  <h3 className="text-sm font-extrabold text-slate-900">
                    ثبت دیدگاه جدید شما
                  </h3>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      امتیاز شما به کیفیت و دقت کالا
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setNewRating(star)}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              star <= newRating
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      نام و نام خانوادگی *
                    </label>
                    <input
                      type="text"
                      required
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="مثلاً: دکتر رضا محمدی"
                      className="w-full h-10 px-3.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-teal-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      سمت / نوع استفاده
                    </label>
                    <select
                      value={authorRole}
                      onChange={(e) => setAuthorRole(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-teal-600"
                    >
                      <option value="خریدار تایید شده">خریدار خانگی</option>
                      <option value="پزشک / متخصص • خریدار تایید شده">
                        پزشک / متخصص
                      </option>
                      <option value="پرستار / کادر درمان">
                        پرستار / کادر درمان
                      </option>
                      <option value="مدیر کلینیک / مطب">مدیر کلینیک / مطب</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      تجربه و دیدگاه شما *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="تجربه کار با این دستگاه را برای سایر خریداران بنویسید..."
                      className="w-full p-3.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-teal-600 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {submittingReview ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>انتشار دیدگاه</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
