"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useCart } from "@/components/CartContext";
import {
  ArrowLeft,
  CartIcon,
  CardIcon,
  CheckIcon,
  ShieldIcon,
  TagIcon,
  TruckIcon,
} from "@/components/Icons";
import { IS_STATIC } from "@/lib/static";
import { formatNumber, formatPrice, provinces } from "@/lib/utils";

type Errors = Partial<Record<"name" | "phone" | "province" | "city" | "address" | "form", string>>;

const steps = ["اطلاعات گیرنده", "ارسال و پرداخت", "تأیید نهایی"];

export function CheckoutForm() {
  const router = useRouter();
  const { items, subtotal, discount, shipping, total, count, coupon, applyCoupon, removeCoupon, clear, toast } =
    useCart();

  const [step, setStep] = useState(0);
  const [shipping_method, setShippingMethod] = useState<"express" | "post">("post");
  const [payment, setPayment] = useState<"online" | "cod">("online");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [code, setCode] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);
  const [demoCode, setDemoCode] = useState("");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    province: "تهران",
    city: "",
    address: "",
    postalCode: "",
    note: "",
  });

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined, form: undefined }));
  };

  if (items.length === 0) {
    return (
      <div className="container-x py-16">
        <div className="card mx-auto flex max-w-lg flex-col items-center gap-4 px-6 py-14 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-brand-50 text-brand-400">
            <CartIcon className="size-9" />
          </span>
          <div>
            <h1 className="text-xl font-black text-plum-950">سبد خرید خالی است</h1>
            <p className="mt-2 text-[13px] leading-7 text-plum-500">
              برای تکمیل خرید ابتدا محصول موردنظرتان را به سبد اضافه کنید.
            </p>
          </div>
          <Link href="/shop" className="btn btn-primary h-12 px-7 text-sm">
            رفتن به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  const validateStep = (target: number) => {
    const next: Errors = {};
    if (target > 0) {
      if (form.name.trim().length < 3) next.name = "نام و نام خانوادگی را کامل وارد کنید.";
      const digits = form.phone.replace(/[^\d]/g, "");
      if (!/^09\d{9}$/.test(digits)) next.phone = "شماره موبایل باید با ۰۹ شروع شود.";
      if (!form.province) next.province = "استان را انتخاب کنید.";
      if (form.city.trim().length < 2) next.city = "شهر را وارد کنید.";
      if (form.address.trim().length < 10) next.address = "آدرس دقیق پستی را بنویسید.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const goNext = () => {
    if (validateStep(step + 1)) setStep((prev) => Math.min(2, prev + 1));
  };

  const submitOrder = async () => {
    if (!validateStep(1)) {
      setStep(0);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          paymentMethod: payment,
          couponCode: coupon?.code,
          items: items.map((item) => ({ slug: item.slug, qty: item.qty, shade: item.shade })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.message ?? "ثبت سفارش ناموفق بود.");
      clear();
      toast(`سفارش ${data.code} با موفقیت ثبت شد`);
      if (IS_STATIC) {
        setDemoCode(data.code);
        setSubmitting(false);
        return;
      }
      router.push(`/order/${data.code}`);
    } catch (error) {
      setSubmitting(false);
      setErrors({ form: error instanceof Error ? error.message : "خطای ناشناخته." });
      toast("ثبت سفارش ناموفق بود", "error");
    }
  };

  const submitCoupon = async (event: React.FormEvent) => {
    event.preventDefault();
    setCouponBusy(true);
    const result = await applyCoupon(code);
    setCouponBusy(false);
    toast(result.message, result.ok ? "success" : "error");
    if (result.ok) setCode("");
  };

  if (demoCode) {
    return (
      <div className="container-x py-16">
        <div className="card mx-auto max-w-2xl p-10 text-center">
          <p className="text-4xl">🎉</p>
          <h1 className="mt-4 text-lg font-extrabold text-plum-950">سفارش آزمایشی ثبت شد</h1>
          <p className="mt-3 text-[12.5px] leading-7 text-plum-600">
            کد سفارش: <strong>{demoCode}</strong>
            <br />
            این نسخه روی GitHub Pages استاتیک اجرا می‌شود؛ سفارش‌ها فقط در مرورگر شما ذخیره می‌شوند.
            برای ثبت واقعی سفارش، نسخه‌ی فول‌استک (Next.js + PostgreSQL) لازم است.
          </p>
          <Link href="/shop" className="btn btn-primary mt-6 h-12 px-7 text-sm">
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  const shippingCost = shipping_method === "express" ? shipping + 20000 : shipping;
  const payable = total - shipping + shippingCost;

  return (
    <div className="container-x py-8">
      <nav className="flex items-center gap-2 text-[12px] text-plum-500">
        <Link href="/" className="hover:text-brand-600">
          خانه
        </Link>
        <ArrowLeft className="size-3.5 opacity-40" />
        <Link href="/cart" className="hover:text-brand-600">
          سبد خرید
        </Link>
        <ArrowLeft className="size-3.5 opacity-40" />
        <span className="font-bold text-plum-800">تکمیل سفارش</span>
      </nav>

      <h1 className="mt-4 text-[clamp(1.4rem,3vw,2rem)] font-black text-plum-950">
        تکمیل فرآیند خرید
      </h1>

      {/* استپر */}
      <ol className="mt-6 flex flex-wrap items-center gap-3">
        {steps.map((label, index) => (
          <li key={label} className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => index < step && setStep(index)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-bold transition ${
                index === step
                  ? "bg-plum-950 text-white"
                  : index < step
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-white text-plum-400 ring-1 ring-plum-200"
              }`}
            >
              <span className="grid size-5 place-items-center rounded-full bg-white/20 text-[11px]">
                {index < step ? <CheckIcon className="size-3.5" /> : (index + 1).toLocaleString("fa-IR")}
              </span>
              {label}
            </button>
            {index < steps.length - 1 && <span className="hidden h-px w-8 bg-plum-200 sm:block" />}
          </li>
        ))}
      </ol>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          {step === 0 && (
            <section className="animate-fade-in card p-5 sm:p-6">
              <h2 className="text-[15px] font-extrabold text-plum-950">اطلاعات گیرنده سفارش</h2>
              <p className="mt-1 text-[12.5px] text-plum-500">
                این اطلاعات برای صدور فاکتور و تحویل مرسوله استفاده می‌شود.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-plum-800">
                    نام و نام خانوادگی *
                  </label>
                  <input
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    className="field h-11 rounded-xl text-[13px]"
                    placeholder="مثلاً مریم احمدی"
                  />
                  {errors.name && <p className="mt-1 text-[11.5px] font-bold text-rose-500">{errors.name}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-plum-800">شماره موبایل *</label>
                  <input
                    value={form.phone}
                    onChange={(event) => update("phone", event.target.value)}
                    inputMode="tel"
                    dir="ltr"
                    className="field h-11 rounded-xl text-left text-[13px]"
                    placeholder="09121234567"
                  />
                  {errors.phone && <p className="mt-1 text-[11.5px] font-bold text-rose-500">{errors.phone}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-plum-800">ایمیل (اختیاری)</label>
                  <input
                    value={form.email}
                    onChange={(event) => update("email", event.target.value)}
                    dir="ltr"
                    className="field h-11 rounded-xl text-left text-[13px]"
                    placeholder="you@example.com"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-plum-800">کد پستی (اختیاری)</label>
                  <input
                    value={form.postalCode}
                    onChange={(event) => update("postalCode", event.target.value.replace(/[^\d]/g, ""))}
                    inputMode="numeric"
                    dir="ltr"
                    className="field h-11 rounded-xl text-left text-[13px]"
                    placeholder="1234567890"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-plum-800">استان *</label>
                  <select
                    value={form.province}
                    onChange={(event) => update("province", event.target.value)}
                    className="field h-11 cursor-pointer rounded-xl text-[13px]"
                  >
                    {provinces.map((province) => (
                      <option key={province} value={province}>
                        {province}
                      </option>
                    ))}
                  </select>
                  {errors.province && (
                    <p className="mt-1 text-[11.5px] font-bold text-rose-500">{errors.province}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-plum-800">شهر *</label>
                  <input
                    value={form.city}
                    onChange={(event) => update("city", event.target.value)}
                    className="field h-11 rounded-xl text-[13px]"
                    placeholder="مثلاً کرج"
                  />
                  {errors.city && <p className="mt-1 text-[11.5px] font-bold text-rose-500">{errors.city}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[12px] font-bold text-plum-800">آدرس پستی *</label>
                  <textarea
                    value={form.address}
                    onChange={(event) => update("address", event.target.value)}
                    rows={3}
                    className="field resize-none rounded-xl text-[13px] leading-7"
                    placeholder="خیابان، کوچه، پلاک، واحد و نشانه‌های کمکی…"
                  />
                  {errors.address && (
                    <p className="mt-1 text-[11.5px] font-bold text-rose-500">{errors.address}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[12px] font-bold text-plum-800">
                    توضیح برای سفارش (اختیاری)
                  </label>
                  <textarea
                    value={form.note}
                    onChange={(event) => update("note", event.target.value)}
                    rows={2}
                    className="field resize-none rounded-xl text-[13px] leading-7"
                    placeholder="مثلاً: بسته‌بندی هدیه باشد / قبل از ارسال تماس بگیرید"
                  />
                </div>
              </div>

              <button type="button" onClick={goNext} className="btn btn-primary mt-6 h-12 px-7 text-sm">
                ادامه
                <ArrowLeft className="size-4.5" />
              </button>
            </section>
          )}

          {step === 1 && (
            <section className="animate-fade-in space-y-5">
              <div className="card p-5 sm:p-6">
                <h2 className="text-[15px] font-extrabold text-plum-950">روش ارسال</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      key: "post" as const,
                      title: "پست پیشتاز",
                      text: "۲ تا ۴ روز کاری به سراسر کشور",
                      cost: shipping,
                      icon: TruckIcon,
                    },
                    {
                      key: "express" as const,
                      title: "پیک فوری (تهران)",
                      text: "تحویل همان روز برای سفارش‌های داخل شهر",
                      cost: shipping + 20000,
                      icon: TruckIcon,
                    },
                  ].map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setShippingMethod(option.key)}
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-right transition ${
                        shipping_method === option.key
                          ? "border-brand-500 bg-brand-50/60 ring-2 ring-brand-200"
                          : "border-plum-200 bg-white hover:border-brand-200"
                      }`}
                    >
                      <span
                        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 ${
                          shipping_method === option.key
                            ? "border-brand-600 bg-brand-600 text-white"
                            : "border-plum-300"
                        }`}
                      >
                        {shipping_method === option.key && <CheckIcon className="size-3" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13px] font-extrabold text-plum-900">
                          {option.title}
                        </span>
                        <span className="mt-1 block text-[11.5px] leading-5 text-plum-500">
                          {option.text}
                        </span>
                        <span className="mt-2 block text-[12px] font-bold text-brand-700">
                          {option.cost === 0 ? "رایگان" : `${formatPrice(option.cost)} تومان`}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="card p-5 sm:p-6">
                <h2 className="text-[15px] font-extrabold text-plum-950">روش پرداخت</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      key: "online" as const,
                      title: "پرداخت آنلاین",
                      text: "درگاه امن بانکی با تمام کارت‌های عضو شتاب",
                      icon: CardIcon,
                    },
                    {
                      key: "cod" as const,
                      title: "پرداخت در محل",
                      text: "کارت به کارت یا پرداخت هنگام تحویل (تهران و کرج)",
                      icon: TruckIcon,
                    },
                  ].map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setPayment(option.key)}
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-right transition ${
                        payment === option.key
                          ? "border-brand-500 bg-brand-50/60 ring-2 ring-brand-200"
                          : "border-plum-200 bg-white hover:border-brand-200"
                      }`}
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cream-200 text-brand-700">
                        <option.icon className="size-5" />
                      </span>
                      <span>
                        <span className="block text-[13px] font-extrabold text-plum-900">
                          {option.title}
                        </span>
                        <span className="mt-1 block text-[11.5px] leading-5 text-plum-500">
                          {option.text}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => setStep(0)} className="btn btn-ghost h-12 px-6 text-[13px]">
                  مرحله قبل
                </button>
                <button type="button" onClick={goNext} className="btn btn-primary h-12 px-7 text-sm">
                  بررسی و تأیید نهایی
                  <ArrowLeft className="size-4.5" />
                </button>
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="animate-fade-in card p-5 sm:p-6">
              <h2 className="text-[15px] font-extrabold text-plum-950">بازبینی سفارش</h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-cream-100 p-4">
                  <p className="text-[12px] font-bold text-plum-500">گیرنده</p>
                  <p className="mt-1.5 text-[13.5px] font-extrabold text-plum-900">{form.name}</p>
                  <p className="mt-1 text-[12.5px] text-plum-600" dir="ltr">
                    {form.phone}
                  </p>
                  {form.email && <p className="text-[12.5px] text-plum-600" dir="ltr">{form.email}</p>}
                </div>
                <div className="rounded-2xl bg-cream-100 p-4">
                  <p className="text-[12px] font-bold text-plum-500">آدرس تحویل</p>
                  <p className="mt-1.5 text-[12.5px] leading-6 text-plum-800">
                    {form.province}، {form.city}، {form.address}
                  </p>
                  {form.postalCode && (
                    <p className="mt-1 text-[12px] text-plum-500" dir="ltr">
                      کد پستی: {form.postalCode}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="chip bg-plum-100 text-plum-700">
                  <TruckIcon className="size-3.5" />
                  {shipping_method === "express" ? "پیک فوری تهران" : "پست پیشتاز"}
                </span>
                <span className="chip bg-plum-100 text-plum-700">
                  <CardIcon className="size-3.5" />
                  {payment === "online" ? "پرداخت آنلاین" : "پرداخت در محل"}
                </span>
              </div>

              <div className="mt-5 divide-y divide-plum-100 rounded-2xl border border-plum-100">
                {items.map((item) => (
                  <div key={item.key} className="flex items-center gap-3 p-3">
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={120}
                      height={120}
                      className="size-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-bold text-plum-900">{item.name}</p>
                      <p className="text-[11px] text-plum-500">
                        {item.brand} • {item.qty.toLocaleString("fa-IR")} عدد
                        {item.shade ? ` • ${item.shade}` : ""}
                      </p>
                    </div>
                    <p className="shrink-0 text-[12.5px] font-black text-plum-950">
                      {formatPrice(item.price * item.qty)}
                    </p>
                  </div>
                ))}
              </div>

              {errors.form && (
                <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-[12.5px] font-bold text-rose-600">
                  {errors.form}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn btn-ghost h-12 px-6 text-[13px]"
                >
                  مرحله قبل
                </button>
                <button
                  type="button"
                  onClick={submitOrder}
                  disabled={submitting}
                  className="btn btn-primary h-12 flex-1 px-7 text-sm sm:flex-none"
                >
                  <ShieldIcon className="size-4.5" />
                  {submitting ? "در حال ثبت سفارش…" : `ثبت نهایی و پرداخت ${formatPrice(payable)} تومان`}
                </button>
              </div>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-36 lg:self-start">
          <div className="card p-5">
            <h2 className="flex items-center justify-between text-[15px] font-extrabold text-plum-950">
              سفارش شما
              <span className="chip bg-brand-50 text-brand-700">{formatNumber(count)} کالا</span>
            </h2>

            <div className="mt-4 max-h-56 space-y-3 overflow-y-auto pe-1">
              {items.map((item) => (
                <div key={item.key} className="flex items-center gap-2.5">
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={100}
                    height={100}
                    className="size-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-bold text-plum-900">{item.name}</p>
                    <p className="text-[11px] text-plum-500">{item.qty.toLocaleString("fa-IR")} عدد</p>
                  </div>
                  <p className="shrink-0 text-[12px] font-bold text-plum-800">
                    {formatPrice(item.price * item.qty)}
                  </p>
                </div>
              ))}
            </div>

            {coupon ? (
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-emerald-50 px-3.5 py-2.5 text-[12px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <span className="flex items-center gap-1.5">
                  <TagIcon className="size-4" />
                  {coupon.code}
                </span>
                <button type="button" onClick={removeCoupon} className="underline">
                  حذف
                </button>
              </div>
            ) : (
              <form onSubmit={submitCoupon} className="mt-4 flex gap-2">
                <input
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="کد تخفیف"
                  className="field h-10 rounded-xl text-[12.5px]"
                />
                <button type="submit" disabled={couponBusy} className="btn btn-ghost h-10 shrink-0 px-4 text-[12.5px]">
                  اعمال
                </button>
              </form>
            )}

            <dl className="mt-5 space-y-2.5 text-[13px]">
              <div className="flex justify-between text-plum-600">
                <dt>جمع کالاها</dt>
                <dd className="font-bold text-plum-800">{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <dt>تخفیف</dt>
                  <dd className="font-bold">−{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-plum-600">
                <dt>هزینه ارسال</dt>
                <dd className="font-bold text-plum-800">
                  {shippingCost === 0 ? "رایگان" : formatPrice(shippingCost)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-dashed border-plum-200 pt-3">
                <dt className="text-[14px] font-black text-plum-950">قابل پرداخت</dt>
                <dd className="text-lg font-black text-brand-700">
                  {formatPrice(payable)}
                  <span className="ms-1 text-[11px] font-bold">تومان</span>
                </dd>
              </div>
            </dl>

            <p className="mt-4 flex items-center gap-1.5 text-[11.5px] text-plum-500">
              <ShieldIcon className="size-4 text-brand-500" />
              اطلاعات شما محرمانه و رمزنگاری‌شده نگهداری می‌شود.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
