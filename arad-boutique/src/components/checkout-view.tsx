"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Banknote, CreditCard, Lock, ShieldCheck, Wallet } from "lucide-react";
import {
  calcDiscount,
  calcShipping,
  PAYMENT_METHODS,
  PROVINCES,
  SHIPPING_METHODS,
} from "@/lib/constants";
import { asset, formatPrice, IS_STATIC, normalizePhone, toEnDigits, toFaDigits } from "@/lib/format";
import { placeStaticOrder } from "@/lib/static-orders";
import { CheckoutSteps } from "./checkout-steps";
import { useStore } from "./store-context";

const PAY_ICONS = { online: CreditCard, card: Wallet, cod: Banknote } as const;

export function CheckoutView() {
  const router = useRouter();
  const { items, subtotal, coupon, hydrated, clearCart, notify, syncCart } = useStore();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    province: "تهران",
    city: "",
    address: "",
    postalCode: "",
    notes: "",
  });
  const [shippingMethod, setShippingMethod] = useState<string>("post");
  const [paymentMethod, setPaymentMethod] = useState<string>("online");
  const [agree, setAgree] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    if (hydrated) void syncCart();
  }, [hydrated, syncCart]);

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [k]: value }));
    if (k === "province" && value !== "تهران" && shippingMethod === "courier") setShippingMethod("post");
  };

  if (!hydrated || placed) {
    return (
      <div className="container-x py-16">
        <div className="flex h-64 animate-pulse items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
          {placed ? "در حال انتقال…" : ""}
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="container-x py-20 text-center">
        <h2 className="text-xl font-bold">سبد خرید شما خالی است.</h2>
        <p className="mt-2 text-sm text-stone-500">برای ثبت سفارش ابتدا محصولی به سبد خرید اضافه کنید.</p>
        <Link href="/shop" className="btn btn-dark mt-6">
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  const discount = calcDiscount(coupon, subtotal);
  const shipping = calcShipping(shippingMethod, subtotal - discount) ?? 0;
  const total = subtotal - discount + shipping;

  const validate = (): string => {
    if (form.name.trim().length < 3) return "لطفاً نام و نام خانوادگی را وارد کنید.";
    if (!/^09\d{9}$/.test(normalizePhone(form.phone))) return "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۱۲۳۴۵۶۷).";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return "آدرس ایمیل معتبر نیست.";
    if (form.city.trim().length < 2) return "لطفاً نام شهر را وارد کنید.";
    if (form.address.trim().length < 10) return "لطفاً آدرس کامل پستی را وارد کنید.";
    if (!/^\d{10}$/.test(toEnDigits(form.postalCode).replace(/\D/g, ""))) return "کد پستی باید ۱۰ رقم باشد.";
    if (!agree) return "لطفاً قوانین و مقررات فروشگاه را بپذیرید.";
    return "";
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const v = validate();
    if (v) {
      setError(v);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setError("");
    if (IS_STATIC) {
      const res = placeStaticOrder({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, size: i.size, color: i.color })),
        billing: form,
        shippingMethod,
        paymentMethod,
        couponCode: coupon && discount > 0 ? coupon.code : null,
      });
      if (!res.ok) { setError(res.error); notify(res.error, "error"); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      setPlaced(true);
      clearCart();
      router.push(res.redirect);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, size: i.size, color: i.color })),
          billing: form,
          shippingMethod,
          paymentMethod,
          couponCode: coupon && discount > 0 ? coupon.code : null,
        }),
      });
      const data = (await res.json()) as { redirect?: string; error?: string };
      if (!res.ok || !data.redirect) throw new Error(data.error || "خطا در ثبت سفارش. لطفاً دوباره تلاش کنید.");
      setPlaced(true);
      clearCart();
      router.push(data.redirect);
    } catch (err) {
      const message = err instanceof Error ? err.message : "خطا در ثبت سفارش";
      setError(message);
      notify(message, "error");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-x py-12">
      <CheckoutSteps current={1} />
      {error && (
        <div className="mb-6 rounded-xl border-s-4 border-red-600 bg-red-50 px-5 py-4 text-sm text-red-800">{error}</div>
      )}
      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_420px]" noValidate>
        <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
          <h2 className="mb-6 text-lg font-bold">جزئیات صورتحساب</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="name">
                نام و نام خانوادگی <span className="text-red-600">*</span>
              </label>
              <input id="name" value={form.name} onChange={set("name")} className="field" autoComplete="name" />
            </div>
            <div>
              <label className="label" htmlFor="phone">
                شماره موبایل <span className="text-red-600">*</span>
              </label>
              <input
                id="phone"
                value={form.phone}
                onChange={set("phone")}
                className="field text-left"
                dir="ltr"
                inputMode="tel"
                placeholder="09xxxxxxxxx"
                autoComplete="tel"
              />
            </div>
            <div>
              <label className="label" htmlFor="province">
                استان <span className="text-red-600">*</span>
              </label>
              <select id="province" value={form.province} onChange={set("province")} className="field">
                {PROVINCES.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="city">
                شهر <span className="text-red-600">*</span>
              </label>
              <input id="city" value={form.city} onChange={set("city")} className="field" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="address">
                آدرس کامل <span className="text-red-600">*</span>
              </label>
              <input
                id="address"
                value={form.address}
                onChange={set("address")}
                className="field"
                placeholder="خیابان، کوچه، پلاک، واحد"
                autoComplete="street-address"
              />
            </div>
            <div>
              <label className="label" htmlFor="postalCode">
                کد پستی (۱۰ رقمی) <span className="text-red-600">*</span>
              </label>
              <input
                id="postalCode"
                value={form.postalCode}
                onChange={set("postalCode")}
                className="field text-left"
                dir="ltr"
                inputMode="numeric"
              />
            </div>
            <div>
              <label className="label" htmlFor="email">
                ایمیل (اختیاری)
              </label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={set("email")}
                className="field text-left"
                dir="ltr"
                autoComplete="email"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="notes">
                یادداشت سفارش (اختیاری)
              </label>
              <textarea
                id="notes"
                rows={3}
                value={form.notes}
                onChange={set("notes")}
                className="field"
                placeholder="یادداشت‌ها درباره سفارش شما، مثلاً نکات خاص برای تحویل"
              />
            </div>
          </div>

          <h2 className="mb-4 mt-10 text-lg font-bold">روش ارسال</h2>
          <div className="space-y-3">
            {SHIPPING_METHODS.map((m) => {
              const disabled = m.id === "courier" && form.province !== "تهران";
              const cost = calcShipping(m.id, subtotal - discount) ?? 0;
              return (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                    shippingMethod === m.id ? "border-ink bg-cream" : "border-stone-200 hover:border-stone-400"
                  } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
                >
                  <input
                    type="radio"
                    name="shipping"
                    value={m.id}
                    checked={shippingMethod === m.id}
                    disabled={disabled}
                    onChange={() => setShippingMethod(m.id)}
                    className="h-4 w-4 accent-ink"
                  />
                  <span className="flex-1">
                    <span className="block text-sm font-bold">{m.label}</span>
                    <span className="mt-0.5 block text-xs text-stone-500">{m.description}</span>
                  </span>
                  <span className="text-sm font-bold">{cost === 0 ? <span className="text-green-700">رایگان</span> : formatPrice(cost)}</span>
                </label>
              );
            })}
          </div>
        </div>

        <aside className="h-fit space-y-6 lg:sticky lg:top-36">
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="mb-5 text-lg font-bold">سفارش شما</h2>
            <ul className="divide-y divide-stone-100 text-sm">
              {items.map((i) => (
                <li key={i.key} className="flex items-center gap-3 py-3">
                  <span className="relative shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={asset(i.image)} alt="" className="h-16 w-12 rounded-md object-cover" />
                    <span className="absolute -end-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-white">
                      {toFaDigits(i.quantity)}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 font-semibold">{i.name}</span>
                    <span className="text-xs text-stone-500">
                      {[i.size && `سایز ${toFaDigits(i.size)}`, i.color].filter(Boolean).join(" | ")}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold">{formatPrice(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-3 border-t border-stone-200 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-stone-600">جمع جزء</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && coupon && (
                <div className="flex justify-between text-green-700">
                  <dt>
                    تخفیف (<span dir="ltr">{coupon.code}</span>)
                  </dt>
                  <dd>− {formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-stone-600">حمل و نقل</dt>
                <dd>{shipping === 0 ? <span className="text-green-700">رایگان</span> : formatPrice(shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-3 text-base">
                <dt className="font-bold">مبلغ قابل پرداخت</dt>
                <dd className="font-extrabold">{formatPrice(total)}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-bold">روش پرداخت</h2>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((m) => {
                const Icon = PAY_ICONS[m.id];
                return (
                  <label
                    key={m.id}
                    className={`block cursor-pointer rounded-xl border p-4 transition ${
                      paymentMethod === m.id ? "border-ink bg-cream" : "border-stone-200 hover:border-stone-400"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        value={m.id}
                        checked={paymentMethod === m.id}
                        onChange={() => setPaymentMethod(m.id)}
                        className="h-4 w-4 accent-ink"
                      />
                      <Icon size={18} className="text-brand-600" />
                      <span className="text-sm font-bold">{m.label}</span>
                    </span>
                    {paymentMethod === m.id && (
                      <span className="mt-2 block ps-7 text-xs leading-6 text-stone-600">{m.description}</span>
                    )}
                  </label>
                );
              })}
            </div>
            <label className="mt-5 flex cursor-pointer items-start gap-2 text-xs leading-6 text-stone-600">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="mt-1 h-4 w-4 accent-ink"
              />
              قوانین و مقررات فروشگاه و شرایط بازگشت کالا را مطالعه کرده‌ام و می‌پذیرم.
            </label>
            <button disabled={submitting} className="btn btn-dark mt-5 w-full py-4 text-[15px]">
              <Lock size={17} />
              {submitting ? "در حال ثبت سفارش…" : paymentMethod === "online" ? "ثبت سفارش و پرداخت" : "ثبت سفارش"}
            </button>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-stone-500">
              <ShieldCheck size={14} className="text-green-600" />
              اطلاعات شما با امنیت کامل محافظت می‌شود.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
