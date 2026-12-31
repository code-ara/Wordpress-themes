"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { PAYMENT_LABELS, STORE } from "@/lib/config";
import { faDigits, formatToman } from "@/lib/format";
import { IS_STATIC } from "@/lib/static";

const provinces = [
  "تهران",
  "اصفهان",
  "فارس",
  "خراسان رضوی",
  "آذربایجان شرقی",
  "البرز",
  "گیلان",
  "مازندران",
  "خوزستان",
  "کرمان",
  "قم",
  "یزد",
];

type Coupon = { code: string; percent: number };

export default function CheckoutPage() {
  const { items, subtotal, ready, clear } = useCart();
  const router = useRouter();

  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    email: "",
    province: "تهران",
    city: "",
    address: "",
    postalCode: "",
    note: "",
  });
  const [shippingMethod, setShippingMethod] = useState<"express" | "standard" | "pickup">("express");
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod" | "bank">("online");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [demoCode, setDemoCode] = useState("");

  const freeShipping = subtotal >= STORE.freeShippingThreshold;
  const shippingCost =
    shippingMethod === "pickup" || freeShipping ? 0 : STORE.shippingCosts[shippingMethod];
  const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
  const total = Math.max(0, subtotal - discount) + shippingCost;

  const update = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function applyCoupon() {
    setCouponMessage("");
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    try {
      const response = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        coupon?: Coupon;
        error?: string;
      };
      if (!response.ok || !data.ok || !data.coupon) {
        setCoupon(null);
        setCouponMessage(data.error ?? "کد تخفیف معتبر نیست.");
        return;
      }
      setCoupon({ code: data.coupon.code, percent: data.coupon.percent });
      setCouponMessage(`کد تخفیف اعمال شد: ${faDigits(data.coupon.percent)}٪ تخفیف`);
    } catch {
      setCouponMessage("ارتباط با سرور برقرار نشد.");
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          shippingMethod,
          paymentMethod,
          couponCode: coupon?.code ?? "",
          items: items.map((item) => ({ id: item.id, quantity: item.quantity })),
        }),
      });
      const data = (await response.json()) as { ok?: boolean; code?: string; error?: string };
      if (!response.ok || !data.ok || !data.code) {
        setError(data.error ?? "ثبت سفارش انجام نشد. دوباره تلاش کنید.");
        setSaving(false);
        return;
      }
      clear();
      if (IS_STATIC) {
        setDemoCode(data.code);
        setSaving(false);
        return;
      }
      router.push(`/order/${data.code}`);
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-ink-600/60">
        در حال آماده‌سازی اطلاعات پرداخت...
      </div>
    );
  }

  if (demoCode) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-3xl border border-ink-100 bg-white p-12 text-center">
          <p className="text-5xl">🎉</p>
          <h1 className="mt-5 text-xl font-extrabold text-ink-900">سفارش آزمایشی ثبت شد</h1>
          <p className="mt-3 text-sm leading-7 text-ink-600/70">
            کد پیگیری: <strong>{demoCode}</strong>
            <br />
            این نسخه روی GitHub Pages به‌صورت استاتیک اجرا می‌شود؛ سفارش‌ها فقط در مرورگر شما ذخیره
            می‌شوند و برای ثبت واقعی، نسخه‌ی فول‌استک (Next.js + PostgreSQL) لازم است.
          </p>
          <Link
            href="/products"
            className="mt-7 inline-block rounded-2xl bg-brand-500 px-7 py-3 text-sm font-bold text-white"
          >
            ادامه‌ی خرید
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-3xl border border-dashed border-ink-100 bg-white p-12 text-center">
          <p className="text-5xl">🧾</p>
          <h1 className="mt-5 text-xl font-extrabold text-ink-900">سبد خرید خالی است</h1>
          <p className="mt-3 text-sm text-ink-600/70">
            برای ثبت سفارش ابتدا محصولی به سبد خرید اضافه کنید.
          </p>
          <Link
            href="/products"
            className="mt-7 inline-block rounded-2xl bg-brand-500 px-7 py-3 text-sm font-bold text-white"
          >
            مشاهده محصولات
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <h1 className="text-2xl font-extrabold text-ink-900">تسویه حساب</h1>
      <p className="mt-2 text-xs text-ink-600/60">
        اطلاعات گیرنده و نحوه ارسال را تکمیل کنید تا سفارش شما ثبت شود.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-3xl border border-ink-100 bg-white p-6">
            <h2 className="text-sm font-bold text-ink-900">اطلاعات گیرنده</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-ink-700">
                نام و نام خانوادگی *
                <input
                  required
                  minLength={3}
                  value={form.customerName}
                  onChange={(event) => update("customerName", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                  placeholder="مثلاً علی رضایی"
                />
              </label>
              <label className="text-xs font-semibold text-ink-700">
                شماره موبایل *
                <input
                  required
                  inputMode="numeric"
                  pattern="09[0-9]{9}"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                  placeholder="09121234567"
                />
              </label>
              <label className="text-xs font-semibold text-ink-700">
                ایمیل
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                  placeholder="you@example.com"
                />
              </label>
              <label className="text-xs font-semibold text-ink-700">
                استان *
                <select
                  value={form.province}
                  onChange={(event) => update("province", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-white px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                >
                  {provinces.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold text-ink-700">
                شهر *
                <input
                  required
                  value={form.city}
                  onChange={(event) => update("city", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                  placeholder="تهران"
                />
              </label>
              <label className="text-xs font-semibold text-ink-700">
                کد پستی
                <input
                  inputMode="numeric"
                  value={form.postalCode}
                  onChange={(event) => update("postalCode", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                  placeholder="۱۲۳۴۵۶۷۸۹۰"
                />
              </label>
              <label className="text-xs font-semibold text-ink-700 sm:col-span-2">
                نشانی کامل *
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  value={form.address}
                  onChange={(event) => update("address", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal leading-6 outline-none focus:border-brand-400"
                  placeholder="خیابان، کوچه، پلاک، واحد"
                />
              </label>
              <label className="text-xs font-semibold text-ink-700 sm:col-span-2">
                توضیحات سفارش (اختیاری)
                <textarea
                  rows={2}
                  value={form.note}
                  onChange={(event) => update("note", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal leading-6 outline-none focus:border-brand-400"
                  placeholder="ساعت تحویل مناسب، توضیح بسته‌بندی و ..."
                />
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-ink-100 bg-white p-6">
            <h2 className="text-sm font-bold text-ink-900">روش ارسال</h2>
            <div className="mt-4 space-y-2">
              {(["express", "standard", "pickup"] as const).map((method) => (
                <label
                  key={method}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3 text-xs transition ${
                    shippingMethod === method
                      ? "border-brand-400 bg-brand-50"
                      : "border-ink-100 hover:border-brand-400"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === method}
                      onChange={() => setShippingMethod(method)}
                      className="h-4 w-4 accent-brand-500"
                    />
                    <span className="font-semibold text-ink-900">
                      {STORE.shippingLabels[method]}
                    </span>
                  </span>
                  <span className="font-bold text-brand-600">
                    {method === "pickup" || freeShipping
                      ? "رایگان"
                      : formatToman(STORE.shippingCosts[method])}
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-ink-100 bg-white p-6">
            <h2 className="text-sm font-bold text-ink-900">روش پرداخت</h2>
            <div className="mt-4 space-y-2">
              {(["online", "cod", "bank"] as const).map((method) => (
                <label
                  key={method}
                  className={`flex cursor-pointer items-center gap-2 rounded-2xl border p-3 text-xs transition ${
                    paymentMethod === method
                      ? "border-brand-400 bg-brand-50"
                      : "border-ink-100 hover:border-brand-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                    className="h-4 w-4 accent-brand-500"
                  />
                  <span className="font-semibold text-ink-900">{PAYMENT_LABELS[method]}</span>
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-3xl border border-ink-100 bg-white p-6 lg:sticky lg:top-40">
          <h2 className="text-sm font-bold text-ink-900">سفارش شما</h2>

          <ul className="max-h-64 space-y-3 overflow-y-auto pe-1">
            {items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-2 text-xs">
                <span className="line-clamp-2 flex-1 leading-5 text-ink-700">
                  {item.name}
                  <span className="mt-0.5 block text-[10px] text-ink-600/50">
                    {faDigits(item.quantity)} × {formatToman(item.price)}
                  </span>
                </span>
                <span className="font-semibold text-ink-900">
                  {formatToman(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-ink-100 pt-4">
            <div className="flex items-center gap-2">
              <input
                value={couponInput}
                onChange={(event) => setCouponInput(event.target.value)}
                placeholder="کد تخفیف (مثلاً WELCOME10)"
                className="w-full rounded-xl border border-ink-100 px-3 py-2 text-xs outline-none focus:border-brand-400"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="shrink-0 rounded-xl bg-ink-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-600"
              >
                اعمال
              </button>
            </div>
            {couponMessage && (
              <p
                className={`mt-2 text-[11px] font-semibold ${
                  coupon ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {couponMessage}
              </p>
            )}
          </div>

          <div className="space-y-3 border-t border-ink-100 pt-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-ink-600/70">جمع کالاها</span>
              <span className="font-semibold">{formatToman(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex items-center justify-between text-emerald-600">
                <span>تخفیف ({faDigits(coupon?.percent ?? 0)}٪)</span>
                <span className="font-semibold">− {formatToman(discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-ink-600/70">هزینه ارسال</span>
              <span className="font-semibold">
                {shippingCost === 0 ? "رایگان" : formatToman(shippingCost)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-ink-100 pt-3">
              <span className="text-sm font-bold text-ink-900">مبلغ قابل پرداخت</span>
              <span className="text-base font-extrabold text-brand-600">
                {formatToman(total)}
              </span>
            </div>
          </div>

          {error && (
            <p className="rounded-2xl bg-rose-50 p-3 text-[11px] font-semibold leading-5 text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-2xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-60"
          >
            {saving ? "در حال ثبت سفارش..." : "ثبت نهایی سفارش"}
          </button>
          <p className="text-center text-[10px] leading-5 text-ink-600/50">
            با ثبت سفارش، قوانین فروشگاه را می‌پذیرید. کد رهگیری پس از ثبت نمایش داده می‌شود.
          </p>
        </aside>
      </div>
    </form>
  );
}
