"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
  Truck,
  UserRound,
} from "lucide-react";
import { useShop } from "@/components/shop-provider";
import {
  BASE_SHIPPING_COST,
  COUPONS,
  EXPRESS_SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  faNum,
  priceFa,
  toEnDigits,
} from "@/lib/format";
import { IS_STATIC, apiUrl } from "@/lib/paths";
import { makeOrderNumber, saveLocalOrder } from "@/lib/local-orders";
import type { OrderView } from "@/lib/queries";

const PROVINCES = [
  "تهران",
  "اصفهان",
  "خراسان رضوی",
  "فارس",
  "آذربایجان شرقی",
  "گیلان",
  "مازندران",
  "خوزستان",
  "کرمان",
  "یزد",
  "مرکزی",
  "کردستان",
  "سیستان و بلوچستان",
  "لرستان",
  "همدان",
  "کرمانشاه",
];

export function CheckoutFlow() {
  const router = useRouter();
  const {
    cart,
    subtotal,
    couponCode,
    discountPercent,
    discountAmount,
    hydrated,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useShop();

  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // گام ۱
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // گام ۲
  const [province, setProvince] = useState("تهران");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [notes, setNotes] = useState("");
  const [shippingMethod, setShippingMethod] = useState<"post" | "express">("post");

  // گام ۳
  const [paymentMethod, setPaymentMethod] = useState<"online" | "card">("online");
  const [localCoupon, setLocalCoupon] = useState("");

  const shippingCost =
    shippingMethod === "express"
      ? EXPRESS_SHIPPING_COST
      : subtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : BASE_SHIPPING_COST;
  const total = Math.max(0, subtotal - discountAmount + shippingCost);

  const goNext = () => {
    setError("");
    if (step === 1) {
      if (customerName.trim().length < 3) {
        setError("لطفاً نام و نام خانوادگی گیرنده را کامل بنویسید.");
        return;
      }
      if (phone.length !== 11 || !phone.startsWith("09")) {
        setError("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود (مثلاً ۰۹۱۲۳۴۵۶۷۸۹).");
        return;
      }
      if (email.trim() && !email.includes("@")) {
        setError("فرمت ایمیل واردشده صحیح نیست؛ اگر ندارید می‌توانید آن را خالی بگذارید.");
        return;
      }
      setStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (step === 2) {
      if (city.trim().length < 2) {
        setError("لطفاً نام شهر را وارد کنید.");
        return;
      }
      if (address.trim().length < 10) {
        setError("نشانی دقیق (خیابان، کوچه، پلاک، واحد) باید حداقل ۱۰ نویسه باشد.");
        return;
      }
      if (postalCode.length !== 10) {
        setError("کد پستی باید دقیقاً ۱۰ رقم باشد.");
        return;
      }
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const submitOrder = async () => {
    setError("");
    setSubmitting(true);
    try {
      // توقف کوتاه برای حس ارتباط امن با درگاه پرداخت
      await new Promise((r) => setTimeout(r, 1000));

      const shippingLabel =
        shippingMethod === "express"
          ? "ارسال اکسپرس ویژه (۲۴ ساعته)"
          : "پست پیشتاز بیمه‌شده (۳ تا ۵ روز کاری)";

      const buildLocalOrder = (orderNumber: string, trackingCode: string): OrderView => ({
        orderNumber,
        trackingCode,
        customerName,
        phone,
        email,
        province,
        city,
        address,
        postalCode,
        shippingMethod,
        shippingLabel,
        shippingCost,
        paymentMethod,
        subtotal,
        discount: discountAmount,
        total,
        couponCode,
        notes,
        items: cart.map((i) => ({
          slug: i.slug,
          name: i.name,
          price: i.price,
          qty: i.qty,
          image: i.image,
          color: i.color,
        })),
        status: "پرداخت شده — در حال آماده‌سازی در کارگاه",
        createdAt: new Date().toISOString(),
      });

      // حالت استاتیک (GitHub Pages): سفارش در مرورگر ثبت و نگهداری می‌شود
      if (IS_STATIC) {
        const { orderNumber, trackingCode } = makeOrderNumber();
        saveLocalOrder(buildLocalOrder(orderNumber, trackingCode));
        clearCart();
        router.push(`/checkout/success?order=${encodeURIComponent(orderNumber)}`);
        return;
      }

      const payload = {
        customerName,
        phone,
        email,
        province,
        city,
        address,
        postalCode,
        notes,
        shippingMethod,
        paymentMethod,
        couponCode,
        items: cart.map((i) => ({ slug: i.slug, qty: i.qty, color: i.color })),
      };

      const res = await fetch(apiUrl("/api/orders"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        orderNumber?: string;
        trackingCode?: string;
        error?: string;
      };

      if (res.ok && data.ok && data.orderNumber) {
        saveLocalOrder(buildLocalOrder(data.orderNumber, data.trackingCode ?? ""));
        clearCart();
        router.push(`/checkout/success?order=${encodeURIComponent(data.orderNumber)}`);
      } else {
        setError(data.error ?? "ثبت سفارش ناموفق بود. لطفاً دوباره تلاش کنید.");
        setSubmitting(false);
      }
    } catch {
      setError("ارتباط با سرور پرداخت برقرار نشد. اتصال اینترنت را بررسی و دوباره بزنید.");
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-24 text-center">
        <p className="font-serif text-3xl text-ink-soft">در حال آماده‌سازی صفحه پرداخت...</p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h1 className="font-serif text-4xl font-bold">برای تسویه‌حساب ابتدا کالایی انتخاب کنید</h1>
        <p className="mt-4 text-sm text-ink-soft">سبد خرید شما خالی است یا سفارش قبلی شما با موفقیت ثبت شده است.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/shop" className="border border-ink bg-clay px-7 py-3.5 text-sm font-bold text-paper">
            رفتن به فروشگاه
          </Link>
          <Link href="/track" className="border border-ink bg-paper px-7 py-3.5 text-sm font-bold">
            پیگیری سفارش قبلی
          </Link>
        </div>
      </div>
    );
  }

  const stepsMeta = [
    { n: 1, label: "اطلاعات گیرنده", icon: UserRound },
    { n: 2, label: "نشانی و ارسال", icon: MapPin },
    { n: 3, label: "بازبینی و پرداخت", icon: CreditCard },
  ];

  return (
    <div className="bg-paper pb-24">
      <div className="border-b border-ink bg-paper-2 py-10">
        <div className="mx-auto max-w-[1240px] px-5 md:px-10">
          <p className="flex items-center gap-2 text-xs font-bold text-sage-deep">
            <Lock className="h-3.5 w-3.5" />
            تسویه‌حساب امن نُحاس — محافظت‌شده با SSL
          </p>
          <h1 className="mt-2 font-serif text-4xl font-bold md:text-6xl">تکمیل خرید در سه قدم</h1>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-[1240px] px-5 md:px-10">
        {/* نشانگر مراحل */}
        <div className="mb-12 grid grid-cols-3 gap-2 sm:gap-6">
          {stepsMeta.map((s) => {
            const done = step > s.n;
            const active = step === s.n;
            return (
              <button
                key={s.n}
                onClick={() => {
                  if (s.n < step) {
                    setError("");
                    setStep(s.n);
                  }
                }}
                className={`flex flex-col items-center gap-2.5 border p-4 text-center transition-all sm:flex-row sm:justify-center sm:text-right ${
                  active
                    ? "border-ink bg-clay text-paper hard-shadow-sm"
                    : done
                      ? "border-ink bg-sage-deep text-paper"
                      : "border-ink/25 bg-paper text-ink-soft"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${
                    active
                      ? "border-paper bg-paper text-clay"
                      : done
                        ? "border-paper bg-paper text-sage-deep"
                        : "border-ink/30"
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : faNum(s.n)}
                </span>
                <span className="text-[11px] font-bold sm:text-sm">{s.label}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div role="alert" className="mb-8 border-2 border-clay bg-clay/10 px-5 py-4 text-sm font-bold text-clay">
            {error}
          </div>
        )}

        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* فرم مراحل */}
          <div className="border border-ink bg-paper p-6 md:p-10 lg:col-span-8 hard-shadow-sm">
            {step === 1 && (
              <div>
                <h2 className="font-serif text-3xl font-bold">چه کسی سفره را از دست ما تحویل می‌گیرد؟</h2>
                <p className="mt-2 text-xs text-ink-soft">
                  این اطلاعات برای ارسال سفارش و ارسال کد پیگیری پستی لازم است.
                </p>

                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-bold">نام و نام خانوادگی گیرنده *</label>
                    <input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="مثلاً سارا احمدی"
                      className="w-full border border-ink bg-paper-2/40 px-4 py-3.5 text-sm outline-none focus:border-clay"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-bold">شماره موبایل *</label>
                    <input
                      value={faNum(phone)}
                      inputMode="numeric"
                      dir="ltr"
                      onChange={(e) =>
                        setPhone(toEnDigits(e.target.value).replace(/\D/g, "").slice(0, 11))
                      }
                      placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                      className="w-full border border-ink bg-paper-2/40 px-4 py-3.5 text-left text-base tracking-widest outline-none focus:border-clay"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-bold">ایمیل (اختیاری)</label>
                    <input
                      value={email}
                      dir="ltr"
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="example@email.com"
                      className="w-full border border-ink bg-paper-2/40 px-4 py-3.5 text-left text-sm outline-none focus:border-clay"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="font-serif text-3xl font-bold">سفارش شما به کجا سفر کند؟</h2>
                <p className="mt-2 text-xs text-ink-soft">
                  ظروف شکستنی در بسته‌های دو لایه با فوم شانه‌ای و بیمه کامل ارسال می‌شوند.
                </p>

                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-bold">استان *</label>
                    <select
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="w-full border border-ink bg-paper px-4 py-3.5 text-sm outline-none focus:border-clay"
                    >
                      {PROVINCES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-bold">شهر *</label>
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="مثلاً تهران یا اصفهان"
                      className="w-full border border-ink bg-paper-2/40 px-4 py-3.5 text-sm outline-none focus:border-clay"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-bold">نشانی کامل پستی *</label>
                    <textarea
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="خیابان اصلی، خیابان فرعی، کوچه، پلاک، واحد..."
                      className="w-full border border-ink bg-paper-2/40 px-4 py-3 text-sm leading-7 outline-none focus:border-clay"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-bold">کد پستی (۱۰ رقم) *</label>
                    <input
                      value={faNum(postalCode)}
                      inputMode="numeric"
                      dir="ltr"
                      onChange={(e) =>
                        setPostalCode(toEnDigits(e.target.value).replace(/\D/g, "").slice(0, 10))
                      }
                      placeholder="۱۲۳۴۵۶۷۸۹۰"
                      className="w-full border border-ink bg-paper-2/40 px-4 py-3.5 text-left tracking-widest outline-none focus:border-clay"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-bold">یادداشت سفارش (اختیاری)</label>
                    <input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="مثلاً بسته‌بندی کادویی با کارت تبریک"
                      className="w-full border border-ink bg-paper-2/40 px-4 py-3.5 text-xs outline-none focus:border-clay"
                    />
                  </div>
                </div>

                <h3 className="mt-8 font-serif text-2xl font-bold">روش ارسال</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setShippingMethod("post")}
                    className={`flex flex-col items-start border p-4 text-right transition-all ${
                      shippingMethod === "post" ? "border-ink bg-sage/20 hard-shadow-sm" : "border-ink/25"
                    }`}
                  >
                    <Truck className="h-5 w-5 text-clay" />
                    <p className="mt-2 font-bold">پست پیشتاز بیمه‌شده</p>
                    <p className="mt-1 text-xs text-ink-soft">۳ تا ۵ روز کاری سراسر کشور</p>
                    <p className="mt-3 text-sm font-extrabold text-clay">
                      {subtotal >= FREE_SHIPPING_THRESHOLD
                        ? "رایگان!"
                        : `${priceFa(BASE_SHIPPING_COST)} تومان`}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShippingMethod("express")}
                    className={`flex flex-col items-start border p-4 text-right transition-all ${
                      shippingMethod === "express" ? "border-ink bg-sage/20 hard-shadow-sm" : "border-ink/25"
                    }`}
                  >
                    <Truck className="h-5 w-5 text-clay" />
                    <p className="mt-2 font-bold">ارسال اکسپرس ویژه</p>
                    <p className="mt-1 text-xs text-ink-soft">تحویل در ۲۴ ساعت (مراکز استان)</p>
                    <p className="mt-3 text-sm font-extrabold text-clay">
                      {priceFa(EXPRESS_SHIPPING_COST)} تومان
                    </p>
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="font-serif text-3xl font-bold">بازبینی نهایی پیش از آتشِ کوره</h2>
                <p className="mt-2 text-xs text-ink-soft">
                  اطلاعات زیر را ببینید؛ با زدن دکمه پرداخت، سفارش شما ثبت می‌شود.
                </p>

                <div className="mt-6 border border-ink bg-paper-2/50 p-5 text-sm leading-8">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-bold">
                        گیرنده: {customerName} — {faNum(phone)}
                      </p>
                      <p className="text-ink-soft">
                        {province}، شهر {city}، {address}
                      </p>
                      <p className="text-xs text-ink-soft">کد پستی: {faNum(postalCode)}</p>
                    </div>
                    <button
                      onClick={() => setStep(2)}
                      className="shrink-0 text-xs font-bold text-clay underline"
                    >
                      ویرایش نشانی
                    </button>
                  </div>
                </div>

                <h3 className="mt-8 font-serif text-2xl font-bold">روش پرداخت</h3>
                <div className="mt-4 space-y-3">
                  <label
                    className={`flex cursor-pointer items-center justify-between border p-4 ${
                      paymentMethod === "online" ? "border-ink bg-clay/10" : "border-ink/25"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === "online"}
                        onChange={() => setPaymentMethod("online")}
                        className="accent-[#B45032]"
                      />
                      <span>
                        <strong className="block text-sm">پرداخت آنلاین امن</strong>
                        <span className="text-xs text-ink-soft">کارت‌های عضو شتاب از طریق درگاه زرین‌پال</span>
                      </span>
                    </span>
                    <ShieldCheck className="h-6 w-6 text-sage-deep" />
                  </label>
                  <label
                    className={`flex cursor-pointer items-center justify-between border p-4 ${
                      paymentMethod === "card" ? "border-ink bg-clay/10" : "border-ink/25"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === "card"}
                        onChange={() => setPaymentMethod("card")}
                        className="accent-[#B45032]"
                      />
                      <span>
                        <strong className="block text-sm">پرداخت با کارت‌به‌کارت</strong>
                        <span className="text-xs text-ink-soft">تسویه به حساب کارگاه و تأیید در کمتر از ۲ ساعت</span>
                      </span>
                    </span>
                    <CreditCard className="h-6 w-6 text-clay" />
                  </label>
                </div>
              </div>
            )}

            {/* دکمه‌های جابه‌جایی مراحل */}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-ink/15 pt-6">
              {step > 1 ? (
                <button
                  onClick={() => {
                    setError("");
                    setStep((s) => s - 1);
                  }}
                  className="inline-flex items-center gap-2 border border-ink bg-paper px-6 py-3.5 text-xs font-bold hover:bg-paper-2"
                >
                  <ArrowRight className="h-4 w-4" />
                  مرحله قبلی
                </button>
              ) : (
                <Link href="/cart" className="text-xs font-bold text-ink-soft underline">
                  بازگشت به سبد خرید
                </Link>
              )}

              {step < 3 ? (
                <button
                  onClick={goNext}
                  className="inline-flex items-center gap-2 border border-ink bg-clay px-8 py-4 text-sm font-bold text-paper transition-colors hover:bg-ink"
                >
                  {step === 1 ? "ادامه به نشانی و ارسال" : "ادامه به پرداخت"}
                  <ArrowLeft className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={submitOrder}
                  disabled={submitting}
                  className="inline-flex items-center gap-3 border border-ink bg-clay px-8 py-4 text-sm font-bold text-paper transition-colors hover:bg-ink disabled:opacity-60 hard-shadow-sm"
                >
                  <Lock className="h-4 w-4" />
                  {submitting
                    ? "در حال اتصال امن و ثبت سفارش..."
                    : `پرداخت ${priceFa(total)} تومان و ثبت سفارش`}
                </button>
              )}
            </div>
          </div>

          {/* خلاصه سبد */}
          <aside className="border border-ink bg-paper-2 p-6 lg:sticky lg:top-36 lg:col-span-4">
            <h3 className="font-serif text-2xl font-bold">سبد خرید شما</h3>
            <ul className="mt-5 space-y-4">
              {cart.map((i) => (
                <li key={i.key} className="flex items-center gap-3 text-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={i.image} alt={i.name} className="h-14 w-14 border border-ink object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{i.name}</p>
                    <p className="text-ink-soft">
                      {faNum(i.qty)} عدد {i.color ? `• ${i.color}` : ""}
                    </p>
                  </div>
                  <span className="font-bold">{priceFa(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 border-t border-ink/20 pt-4">
              {couponCode ? (
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-sage-deep">
                    کد {couponCode} ({faNum(discountPercent)}٪)
                  </span>
                  <button onClick={removeCoupon} className="text-clay underline">
                    حذف
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={localCoupon}
                    onChange={(e) => setLocalCoupon(e.target.value)}
                    dir="ltr"
                    placeholder={Object.keys(COUPONS)[0]}
                    className="min-w-0 flex-1 border border-ink bg-paper px-2.5 py-2 text-xs"
                  />
                  <button
                    onClick={() => {
                      if (localCoupon.trim()) applyCoupon(localCoupon);
                    }}
                    className="border border-ink bg-ink px-3 text-xs font-bold text-paper"
                  >
                    اعمال
                  </button>
                </div>
              )}
            </div>

            <div className="mt-5 space-y-2 border-t border-ink/20 pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-soft">جمع کالاها</span>
                <span>{priceFa(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between font-bold text-sage-deep">
                  <span>تخفیف</span>
                  <span>− {priceFa(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-ink-soft">هزینه ارسال</span>
                <span>{shippingCost === 0 ? "رایگان" : priceFa(shippingCost)}</span>
              </div>
              <div className="flex justify-between border-t border-ink/25 pt-3 text-sm font-extrabold">
                <span>مبلغ قابل پرداخت</span>
                <span className="text-clay">{priceFa(total)} تومان</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
