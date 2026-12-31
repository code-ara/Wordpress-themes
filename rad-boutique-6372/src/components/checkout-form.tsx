"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { placeOrder, refreshCart } from "@/app/actions";
import { CouponForm } from "@/components/cart-view";
import { cart, useCart, useHydrated } from "@/lib/cart";
import { formatPrice, isValidEmail, isValidMobile, normalizePhone, toEn, toFa } from "@/lib/format";
import { sized } from "@/lib/images";
import { PAYMENT_METHODS, PROVINCES, SHIPPING_METHODS, shippingCostFor } from "@/lib/shop-config";

type Fields = {
  name: string;
  phone: string;
  email: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  note: string;
};

const EMPTY: Fields = { name: "", phone: "", email: "", province: "", city: "", address: "", postalCode: "", note: "" };

const FIELD_ORDER: (keyof Fields | "shippingMethod" | "paymentMethod")[] = [
  "name",
  "phone",
  "email",
  "province",
  "city",
  "address",
  "postalCode",
  "shippingMethod",
  "paymentMethod",
];

function validate(f: Fields, shippingMethod: string): Record<string, string> {
  const errors: Record<string, string> = {};
  if (f.name.trim().length < 3) errors.name = "نام و نام خانوادگی را کامل بنویسید.";
  if (!isValidMobile(normalizePhone(f.phone))) errors.phone = "شمارهٔ موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.";
  if (f.email.trim() && !isValidEmail(f.email.trim())) errors.email = "نشانی ایمیل درست نیست.";
  if (!f.province) errors.province = "استان را انتخاب کنید.";
  if (f.city.trim().length < 2) errors.city = "نام شهر را بنویسید.";
  if (f.address.trim().length < 10) errors.address = "نشانی را کامل‌تر بنویسید (خیابان، کوچه، پلاک، واحد).";
  if (!/^\d{10}$/.test(toEn(f.postalCode).replace(/\D/g, ""))) errors.postalCode = "کد پستی باید ۱۰ رقم باشد.";
  const method = SHIPPING_METHODS.find((m) => m.id === shippingMethod);
  if (!method) errors.shippingMethod = "روش ارسال را انتخاب کنید.";
  else if (method.tehranOnly && f.province !== "تهران") {
    errors.shippingMethod = "ارسال با پیک فقط برای استان تهران ممکن است.";
  }
  return errors;
}

export function CheckoutForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { items, subtotal, discount, coupon } = useCart();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [shippingMethod, setShippingMethod] = useState("post");
  const [paymentMethod, setPaymentMethod] = useState<string>("cod");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);

  const payable = subtotal - discount;
  const shippingCost = shippingCostFor(shippingMethod, payable);
  const total = payable + shippingCost;

  function set<K extends keyof Fields>(key: K, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
    if (formError) setFormError(null);
    if (key === "province" && value !== "تهران" && shippingMethod === "courier") setShippingMethod("post");
  }

  function focusFirst(errs: Record<string, string>) {
    const first = FIELD_ORDER.find((k) => errs[k]);
    if (!first) return;
    const el = document.getElementById(`co-${first}`);
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    if (el instanceof HTMLElement) el.focus({ preventScroll: true });
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    setFormError(null);
    const errs = validate(fields, shippingMethod);
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) {
      setFormError("چند مورد در فرم نیاز به اصلاح دارد.");
      focusFirst(errs);
      return;
    }
    startTransition(async () => {
      try {
        const res = await placeOrder({
          items: items.map((i) => ({ productId: i.productId, size: i.size, color: i.color, qty: i.qty })),
          couponCode: coupon?.code ?? null,
          customer: fields,
          shippingMethod,
          paymentMethod,
        });
        if (res.ok) {
          setDone(true);
          cart.clear();
          router.push(`/order/${res.code}?k=${res.token}`);
        } else {
          setFormError(res.error);
          if (res.fieldErrors) {
            setErrors(res.fieldErrors);
            focusFirst(res.fieldErrors);
          } else {
            // Stock or price may have changed since the cart was loaded.
            refreshCart(items.map((i) => i.productId))
              .then((fresh) => cart.sync(fresh))
              .catch(() => {});
          }
        }
      } catch {
        setFormError("ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی و دوباره تلاش کنید.");
      }
    });
  }

  if (done) {
    return (
      <div className="mt-10 py-20 text-center" role="status">
        <p className="display text-3xl">سفارش ثبت شد</p>
        <p className="mt-2 text-muted">در حال رفتن به صفحهٔ رسید…</p>
      </div>
    );
  }

  if (!hydrated) {
    return (
      <div className="mt-8 grid gap-10 lg:grid-cols-12" aria-busy="true" aria-label="در حال بارگذاری">
        <div className="skeleton h-[520px] lg:col-span-7" />
        <div className="skeleton h-80 lg:col-span-5" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-8 border border-dashed border-ink/20 px-6 py-16 text-center">
        <p className="display text-3xl">چیزی برای ثبت سفارش نیست</p>
        <p className="mx-auto mt-3 max-w-md text-[15px] text-muted">سبد خرید شما خالی است. اول کالایی به سبد اضافه کنید.</p>
        <Link href="/shop" className="btn btn-ink mt-7">
          رفتن به فروشگاه
        </Link>
      </div>
    );
  }

  const err = (key: string) =>
    errors[key] ? (
      <p id={`co-${key}-error`} className="field-error">
        {errors[key]}
      </p>
    ) : null;
  const aria = (key: string) => ({
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `co-${key}-error` : undefined,
  });
  const bad = (key: string) => (errors[key] ? "border-wine focus:border-wine" : "");

  return (
    <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="space-y-10 lg:col-span-7">
        <section aria-labelledby="co-h-contact">
          <h2 id="co-h-contact" className="display text-[28px]">
            گیرنده
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="co-name" className="field-label">
                نام و نام خانوادگی
              </label>
              <input
                id="co-name"
                value={fields.name}
                onChange={(e) => set("name", e.target.value)}
                autoComplete="name"
                maxLength={80}
                className={`field ${bad("name")}`}
                {...aria("name")}
              />
              {err("name")}
            </div>
            <div>
              <label htmlFor="co-phone" className="field-label">
                شمارهٔ موبایل
              </label>
              <input
                id="co-phone"
                type="tel"
                dir="ltr"
                inputMode="numeric"
                value={fields.phone}
                onChange={(e) => set("phone", e.target.value)}
                autoComplete="tel"
                placeholder="09123456789"
                maxLength={16}
                className={`field text-left ${bad("phone")}`}
                {...aria("phone")}
              />
              {err("phone")}
            </div>
            <div>
              <label htmlFor="co-email" className="field-label">
                ایمیل <span className="font-normal text-muted">(اختیاری)</span>
              </label>
              <input
                id="co-email"
                type="email"
                dir="ltr"
                inputMode="email"
                value={fields.email}
                onChange={(e) => set("email", e.target.value)}
                autoComplete="email"
                maxLength={120}
                className={`field text-left ${bad("email")}`}
                {...aria("email")}
              />
              {err("email")}
            </div>
          </div>
        </section>

        <section aria-labelledby="co-h-address">
          <h2 id="co-h-address" className="display text-[28px]">
            نشانی تحویل
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="co-province" className="field-label">
                استان
              </label>
              <select
                id="co-province"
                value={fields.province}
                onChange={(e) => set("province", e.target.value)}
                autoComplete="address-level1"
                className={`field ${bad("province")}`}
                {...aria("province")}
              >
                <option value="">انتخاب کنید</option>
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              {err("province")}
            </div>
            <div>
              <label htmlFor="co-city" className="field-label">
                شهر
              </label>
              <input
                id="co-city"
                value={fields.city}
                onChange={(e) => set("city", e.target.value)}
                autoComplete="address-level2"
                maxLength={60}
                className={`field ${bad("city")}`}
                {...aria("city")}
              />
              {err("city")}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="co-address" className="field-label">
                نشانی کامل
              </label>
              <textarea
                id="co-address"
                value={fields.address}
                onChange={(e) => set("address", e.target.value)}
                autoComplete="street-address"
                rows={3}
                maxLength={400}
                placeholder="خیابان، کوچه، پلاک، واحد"
                className={`field h-auto py-3 leading-7 ${bad("address")}`}
                {...aria("address")}
              />
              {err("address")}
            </div>
            <div>
              <label htmlFor="co-postalCode" className="field-label">
                کد پستی
              </label>
              <input
                id="co-postalCode"
                dir="ltr"
                inputMode="numeric"
                value={fields.postalCode}
                onChange={(e) => set("postalCode", e.target.value)}
                autoComplete="postal-code"
                maxLength={12}
                placeholder="۱۰ رقم، بدون خط تیره"
                className={`field text-left placeholder:text-right ${bad("postalCode")}`}
                {...aria("postalCode")}
              />
              {err("postalCode")}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="co-note" className="field-label">
                توضیح سفارش <span className="font-normal text-muted">(اختیاری)</span>
              </label>
              <textarea
                id="co-note"
                value={fields.note}
                onChange={(e) => set("note", e.target.value)}
                rows={2}
                maxLength={500}
                placeholder="اندازه‌های اصلاح سایز، ساعت مناسب تحویل یا هر نکتهٔ دیگر"
                className="field h-auto py-3 leading-7"
              />
            </div>
          </div>
        </section>

        <fieldset id="co-shippingMethod" tabIndex={-1} aria-describedby={errors.shippingMethod ? "co-shippingMethod-error" : undefined}>
          <legend className="display text-[28px]">روش ارسال</legend>
          <div className="mt-4 space-y-2.5">
            {SHIPPING_METHODS.map((m) => {
              const disabled = m.tehranOnly && fields.province !== "تهران";
              const cost = shippingCostFor(m.id, payable);
              const checked = shippingMethod === m.id;
              return (
                <label
                  key={m.id}
                  className={`flex items-center gap-3.5 rounded-[3px] border bg-white px-4 py-3.5 transition-colors ${
                    disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer hover:border-ink/60"
                  } ${checked ? "border-ink ring-1 ring-ink" : "border-line"}`}
                >
                  <input
                    type="radio"
                    name="shipping"
                    value={m.id}
                    checked={checked}
                    disabled={disabled}
                    onChange={() => {
                      setShippingMethod(m.id);
                      setErrors((prev) => ({ ...prev, shippingMethod: "" }));
                      setFormError(null);
                    }}
                    className="h-[18px] w-[18px] accent-ink"
                  />
                  <span className="flex-1">
                    <span className="block text-[15px] font-semibold">{m.name}</span>
                    <span className="block text-[13px] text-muted">
                      {m.eta}
                      {disabled && " · فقط استان تهران"}
                    </span>
                  </span>
                  <span className={`text-sm font-semibold ${cost === 0 ? "text-pine" : ""}`}>
                    {cost === 0 ? "رایگان" : formatPrice(cost)}
                  </span>
                </label>
              );
            })}
          </div>
          {err("shippingMethod")}
        </fieldset>

        <fieldset id="co-paymentMethod" tabIndex={-1}>
          <legend className="display text-[28px]">روش پرداخت</legend>
          <div className="mt-4 space-y-2.5">
            {PAYMENT_METHODS.map((m) => {
              const checked = paymentMethod === m.id;
              return (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-start gap-3.5 rounded-[3px] border bg-white px-4 py-3.5 transition-colors hover:border-ink/60 ${
                    checked ? "border-ink ring-1 ring-ink" : "border-line"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={m.id}
                    checked={checked}
                    onChange={() => setPaymentMethod(m.id)}
                    className="mt-1 h-[18px] w-[18px] accent-ink"
                  />
                  <span>
                    <span className="block text-[15px] font-semibold">{m.name}</span>
                    <span className="block text-[13px] leading-6 text-muted">{m.desc}</span>
                  </span>
                </label>
              );
            })}
          </div>
          {err("paymentMethod")}
        </fieldset>
      </div>

      <aside className="lg:col-span-5" aria-label="خلاصهٔ سفارش">
        <div className="border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-28">
          <h2 className="display text-[28px]">سفارش شما</h2>
          <ul className="mt-4 divide-y divide-line/70">
            {items.map((item) => (
              <li key={item.key} className="flex gap-3.5 py-3">
                <div className="relative h-[76px] w-[57px] shrink-0 bg-line/60">
                  {item.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={sized(item.image, 160, 214)} alt="" className="h-full w-full object-cover" />
                  )}
                  <span className="absolute -top-2 -left-2 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-bold text-chalk">
                    {toFa(item.qty)}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-6 font-medium">{item.name}</p>
                  <p className="text-[13px] text-muted">
                    {[item.size && `سایز ${toFa(item.size)}`, item.color].filter(Boolean).join(" · ") || "تک‌سایز"}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold">{formatPrice(item.price * item.qty)}</p>
              </li>
            ))}
          </ul>

          <div className="mt-3 border-t border-line pt-4">
            <CouponForm />
          </div>

          <dl className="mt-1 space-y-2.5 border-t border-line pt-4 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-graphite">جمع کالاها</dt>
              <dd className="font-medium">{formatPrice(subtotal)}</dd>
            </div>
            {coupon && discount > 0 && (
              <div className="flex justify-between text-pine">
                <dt>تخفیف {toFa(coupon.percent)}٪</dt>
                <dd className="font-medium">{formatPrice(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-graphite">هزینهٔ ارسال</dt>
              <dd className={`font-medium ${shippingCost === 0 ? "text-pine" : ""}`}>
                {shippingCost === 0 ? "رایگان" : formatPrice(shippingCost)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-line pt-3.5">
              <dt className="font-semibold">مبلغ قابل پرداخت</dt>
              <dd className="text-[22px] font-bold">{formatPrice(total)}</dd>
            </div>
          </dl>

          {formError && (
            <p role="alert" className="mt-4 border border-wine/25 bg-wine/5 px-3.5 py-3 text-sm leading-7 text-wine">
              {formError}
            </p>
          )}

          <button type="submit" disabled={pending} className="btn btn-tape mt-5 w-full text-base">
            {pending ? "در حال ثبت سفارش…" : "ثبت سفارش"}
          </button>
          <p className="mt-3 text-center text-[13px] leading-6 text-muted">
            با ثبت سفارش، موجودی کالاها برای شما کنار گذاشته می‌شود.
          </p>
        </div>
      </aside>
    </form>
  );
}
