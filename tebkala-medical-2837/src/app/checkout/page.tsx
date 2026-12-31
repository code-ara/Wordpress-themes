"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartContext";
import { formatToman, toPersianDigits } from "@/lib/format";
import {
  CheckCircle2,
  CreditCard,
  Truck,
  Tag,
  Building2,
  ShieldCheck,
  Loader2,
  ShoppingBag,
  PackageSearch,
  ArrowLeft,
} from "lucide-react";

const PROVINCES = [
  "تهران",
  "اصفهان",
  "خراسان رضوی",
  "فارس",
  "آذربایجان شرقی",
  "البرز",
  "مازندران",
  "گیلان",
  "خوزستان",
  "قم",
  "یزد",
  "کرمان",
  "آذربایجان غربی",
  "همدان",
  "مرکزی",
];

type CreatedOrder = {
  id: number;
  trackingCode: string;
  customerName: string;
  customerPhone: string;
  province: string;
  city: string;
  address: string;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  totalAmount: number;
  items: {
    productTitle: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
};

export default function CheckoutPage() {
  const { items, subtotal, loading, refreshCart, showToast } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [province, setProvince] = useState("تهران");
  const [city, setCity] = useState("تهران");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [isCorporate, setIsCorporate] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [notes, setNotes] = useState("");

  const [shippingMethod, setShippingMethod] = useState<
    "pishtaz" | "tipax" | "express"
  >("pishtaz");
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">(
    "online"
  );

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMsg, setCouponMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<CreatedOrder | null>(
    null
  );

  const baseShipping =
    shippingMethod === "express"
      ? 120000
      : shippingMethod === "tipax"
      ? 95000
      : 65000;
  const shippingCost = subtotal >= 3000000 ? 0 : baseShipping;
  const payableTotal = Math.max(0, subtotal - discountAmount + shippingCost);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    setCouponMsg(null);
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "validate",
          code: couponInput.trim(),
          subtotal,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCoupon(null);
        setDiscountAmount(0);
        setCouponMsg({ type: "error", text: data.error || "کد نامعتبر است" });
        return;
      }
      setAppliedCoupon(data.coupon.code);
      setDiscountAmount(data.discountAmount);
      setCouponMsg({
        type: "success",
        text: `کد ${data.coupon.code} اعمال شد (${formatToman(
          data.discountAmount
        )} تخفیف)`,
      });
    } catch {
      setCouponMsg({ type: "error", text: "خطا در بررسی کد تخفیف" });
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || items.length === 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          province,
          city,
          address,
          postalCode,
          companyName: isCorporate ? companyName : "",
          nationalId: isCorporate ? nationalId : "",
          notes,
          shippingMethod,
          paymentMethod,
          couponCode: appliedCoupon,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "خطا در ثبت سفارش", "error");
        return;
      }

      setCompletedOrder(data.order);
      await refreshCart();
      showToast("سفارش شما با موفقیت ثبت شد!", "success");
    } catch {
      showToast("خطا در ارتباط با سرور", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Order Confirmation Receipt
  if (completedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-3xl border border-emerald-200 shadow-lg p-6 sm:p-10 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h1 className="text-2xl font-black text-slate-900">
              سفارش شما با موفقیت ثبت شد!
            </h1>
            <p className="text-sm text-slate-600">
              از خرید شما از فروشگاه تجهیزات پزشکی <strong>طب‌کالا</strong>{" "}
              سپاسگزاریم. کارشناسان انبار در حال آماده‌سازی و بسته‌بندی ایمن
              مرسوله شما هستند.
            </p>
            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-teal-50 border border-teal-200 mt-2">
              <span className="text-xs font-bold text-teal-800">
                کد رهگیری سفارش شما:
              </span>
              <span
                dir="ltr"
                className="font-mono text-lg font-black text-teal-900"
              >
                {completedOrder.trackingCode}
              </span>
            </div>
          </div>

          <div className="border-t border-b border-slate-100 py-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">تحویل‌گیرنده:</span>
              <span className="font-bold text-slate-900">
                {completedOrder.customerName} ({completedOrder.customerPhone})
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500 shrink-0">نشانی ارسال:</span>
              <span className="font-semibold text-slate-800 text-left">
                {completedOrder.province}، {completedOrder.city} —{" "}
                {completedOrder.address}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-slate-500">اقلام سفارش:</h3>
            {completedOrder.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-sm bg-slate-50 rounded-xl px-4 py-2.5"
              >
                <span className="font-semibold text-slate-800">
                  {item.productTitle}{" "}
                  <span className="text-xs text-teal-700">
                    × {toPersianDigits(item.quantity)}
                  </span>
                </span>
                <span className="font-bold text-slate-900 shrink-0">
                  {formatToman(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>جمع کالاها:</span>
              <span>{formatToman(completedOrder.subtotal)}</span>
            </div>
            {completedOrder.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>تخفیف اعمال شده:</span>
                <span>-{formatToman(completedOrder.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>هزینه ارسال:</span>
              <span>
                {completedOrder.shippingCost === 0
                  ? "رایگان"
                  : formatToman(completedOrder.shippingCost)}
              </span>
            </div>
            <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
              <span>مبلغ نهایی پرداخت شده:</span>
              <span className="text-teal-800">
                {formatToman(completedOrder.totalAmount)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href={`/track-order?code=${completedOrder.trackingCode}`}
              className="px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <PackageSearch className="w-4 h-4" />
              <span>پیگیری آنلاین وضعیت سفارش</span>
            </Link>
            <Link
              href="/shop"
              className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold"
            >
              بازگشت به فروشگاه
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin mx-auto text-teal-700 mb-2" />
        <p className="text-sm">در حال بارگذاری اطلاعات تسویه حساب...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-10 space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-black text-slate-900">
            سبد خرید شما خالی است
          </h1>
          <p className="text-sm text-slate-500">
            برای ثبت سفارش ابتدا تجهیزات پزشکی مورد نظر خود را به سبد خرید اضافه
            کنید.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold"
          >
            <span>رفتن به فروشگاه</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <div className="text-xs text-slate-500 mb-1">
          خانه / سبد خرید / <span className="text-teal-700 font-bold">تسویه حساب</span>
        </div>
        <h1 className="text-2xl font-black text-slate-900">
          تکمیل اطلاعات ارسال و تسویه حساب
        </h1>
      </div>

      <form
        onSubmit={handleSubmitOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start"
      >
        {/* Billing & Shipping Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-5 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              ۱. مشخصات تحویل‌گیرنده و نشانی
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  نام و نام خانوادگی *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="مثلاً: دکتر علی اکبری"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  شماره موبایل (جهت هماهنگی ارسال) *
                </label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="09123456789"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-left outline-none focus:bg-white focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  استان *
                </label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-teal-600"
                >
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  شهر *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="نام شهر"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  کد پستی ۱۰ رقمی *
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="1511943211"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-left outline-none focus:bg-white focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  ایمیل (اختیاری جهت ارسال فاکتور)
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-left outline-none focus:bg-white focus:border-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                آدرس دقیق پستی (خیابان، کوچه، پلاک، واحد) *
              </label>
              <textarea
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="آدرس کامل محل تحویل را وارد نمایید..."
                className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-teal-600 resize-none"
              />
            </div>

            {/* Corporate / Clinic Official Invoice Toggle */}
            <div className="pt-2 border-t border-slate-100">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isCorporate}
                  onChange={(e) => setIsCorporate(e.target.checked)}
                  className="w-4 h-4 accent-teal-700 rounded cursor-pointer"
                />
                <Building2 className="w-4 h-4 text-teal-700" />
                <span className="text-xs font-bold text-slate-800">
                  درخواست صدور فاکتور رسمی به نام کلینیک / بیمارستان / شرکت
                </span>
              </label>

              {isCorporate && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 p-4 rounded-2xl bg-teal-50/50 border border-teal-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      نام مرکز درمانی یا شرکت
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="مثلاً: کلینیک تخصصی شفا"
                      className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-teal-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      شناسه ملی / کد اقتصادی
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={nationalId}
                      onChange={(e) => setNationalId(e.target.value)}
                      placeholder="10102837465"
                      className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm text-left outline-none focus:border-teal-600"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                یادداشت سفارش (اختیاری)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="توضیحات تکمیلی درباره ساعت تحویل یا بسته‌بندی..."
                className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-teal-600"
              />
            </div>
          </div>

          {/* Shipping & Payment Selection */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-5 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              ۲. روش ارسال و پرداخت
            </h2>

            <div className="space-y-2.5">
              <div className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-teal-700" />
                <span>شیوه ارسال مرسوله:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: "pishtaz",
                    title: "پست پیشتاز بیمه شده",
                    sub: "۲ تا ۴ روز کاری",
                    price: subtotal >= 3000000 ? "رایگان" : "۶۵,۰۰۰ تومان",
                  },
                  {
                    id: "tipax",
                    title: "ارسال سریع تیپاکس",
                    sub: "۱ تا ۲ روز کاری",
                    price: subtotal >= 3000000 ? "رایگان" : "۹۵,۰۰۰ تومان",
                  },
                  {
                    id: "express",
                    title: "پیک اکسپرس ویژه تهران",
                    sub: "تحویل ۳ ساعته",
                    price: subtotal >= 3000000 ? "رایگان" : "۱۲۰,۰۰۰ تومان",
                  },
                ].map((opt) => (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() =>
                      setShippingMethod(opt.id as "pishtaz" | "tipax" | "express")
                    }
                    className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer ${
                      shippingMethod === opt.id
                        ? "border-teal-600 bg-teal-50/60 ring-2 ring-teal-600/15"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="text-xs font-extrabold text-slate-900">
                      {opt.title}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {opt.sub}
                    </div>
                    <div className="text-xs font-bold text-teal-700 mt-2">
                      {opt.price}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-teal-700" />
                <span>شیوه پرداخت:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("online")}
                  className={`p-4 rounded-2xl border text-right cursor-pointer transition-all ${
                    paymentMethod === "online"
                      ? "border-teal-600 bg-teal-50/60 ring-2 ring-teal-600/15"
                      : "border-slate-200"
                  }`}
                >
                  <div className="text-sm font-extrabold text-slate-900">
                    پرداخت اینترنتی امن (کلیه کارت‌های شتاب)
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    درگاه پرداخت زرین‌پال / شاپرک با تایید آنی
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`p-4 rounded-2xl border text-right cursor-pointer transition-all ${
                    paymentMethod === "cod"
                      ? "border-teal-600 bg-teal-50/60 ring-2 ring-teal-600/15"
                      : "border-slate-200"
                  }`}
                >
                  <div className="text-sm font-extrabold text-slate-900">
                    پرداخت در محل با کارت‌خوان
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    ویژه سفارش‌های تهران هنگام تحویل کالا
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Left Column: WooCommerce Order Summary & Coupon */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-5 shadow-sm sticky top-28">
            <h2 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              خلاصه سفارش شما ({toPersianDigits(items.length)} ردیف)
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pl-1">
              {items.map((item) => {
                const unitPrice = item.salePrice ?? item.price;
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 text-xs border-b border-slate-100 pb-3 last:border-none"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-12 h-12 rounded-xl border border-slate-100 object-contain p-1 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-800 line-clamp-1">
                        {item.title}
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        تعداد: {toPersianDigits(item.quantity)}
                      </div>
                    </div>
                    <div className="font-extrabold text-slate-900 shrink-0">
                      {formatToman(unitPrice * item.quantity)}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Coupon Box */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 inline-flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-teal-700" />
                  کد تخفیف دارید؟
                </span>
                <span className="text-[11px] text-slate-400">
                  کد فعال: TEB10
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="TEB10"
                  className="flex-1 h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-mono uppercase text-left outline-none focus:border-teal-600"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={validatingCoupon}
                  className="px-4 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {validatingCoupon ? "..." : "اعمال کد"}
                </button>
              </div>
              {couponMsg && (
                <div
                  className={`text-xs font-semibold ${
                    couponMsg.type === "success"
                      ? "text-emerald-700"
                      : "text-red-600"
                  }`}
                >
                  {couponMsg.text}
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2.5 text-sm pt-1">
              <div className="flex justify-between text-slate-600">
                <span>جمع کل کالاها:</span>
                <span className="font-semibold">{formatToman(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>تخفیف کد ({appliedCoupon}):</span>
                  <span>-{formatToman(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>هزینه ارسال:</span>
                <span className="font-semibold">
                  {shippingCost === 0 ? (
                    <span className="text-emerald-600 font-bold">رایگان</span>
                  ) : (
                    formatToman(shippingCost)
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                <span className="font-extrabold text-slate-900">
                  مبلغ قابل پرداخت:
                </span>
                <span className="text-xl font-black text-teal-800">
                  {formatToman(payableTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 rounded-2xl bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 text-white font-extrabold text-sm shadow-lg shadow-teal-700/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>ثبت نهایی و پرداخت سفارش</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-slate-400">
              تمامی تجهیزات پزشکی پیش از ارسال توسط واحد کنترل کیفیت طب‌کالا تست
              و با هولوگرام اصالت پلمپ می‌شوند.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
