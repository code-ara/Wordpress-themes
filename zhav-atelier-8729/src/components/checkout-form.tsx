"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { IconBag, IconCard, IconLoader, IconShield, IconTruck } from "@/components/icons";
import { useCart } from "@/lib/cart";
import {
  faNum,
  FREE_SHIPPING_THRESHOLD,
  isValidPhone,
  normalizeDigits,
  shippingFor,
  toman,
} from "@/lib/utils";

type Fields = {
  customerName: string;
  phone: string;
  city: string;
  address: string;
  postalCode: string;
  note: string;
};

const initial: Fields = {
  customerName: "",
  phone: "",
  city: "",
  address: "",
  postalCode: "",
  note: "",
};

export function CheckoutForm() {
  const { items, subtotal, hydrated, clear } = useCart();
  const router = useRouter();
  const [fields, setFields] = useState<Fields>(initial);
  const [payment, setPayment] = useState<"online" | "cod">("online");
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState(false);

  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  const set = (key: keyof Fields) => (value: string) => {
    setFields((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = (): boolean => {
    const e: Partial<Record<keyof Fields, string>> = {};
    if (fields.customerName.trim().length < 3) e.customerName = "نام و نام خانوادگی را کامل بنویسید.";
    if (!isValidPhone(fields.phone)) e.phone = "شماره موبایل معتبر نیست (مثل ۰۹۱۲۳۴۵۶۷۸۹).";
    if (fields.city.trim().length < 2) e.city = "نام شهر را بنویسید.";
    if (fields.address.trim().length < 10) e.address = "نشانی کامل پستی را بنویسید.";
    if (fields.postalCode.trim() && normalizeDigits(fields.postalCode.trim()).length !== 10)
      e.postalCode = "کد پستی باید ۱۰ رقم باشد.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    setServerError("");
    if (!validate() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fields.customerName.trim(),
          phone: normalizeDigits(fields.phone.trim()),
          city: fields.city.trim(),
          address: fields.address.trim(),
          postalCode: fields.postalCode.trim() ? normalizeDigits(fields.postalCode.trim()) : "",
          note: fields.note.trim(),
          paymentMethod: payment,
          items: items.map((i) => ({ productId: i.id, qty: i.qty })),
        }),
      });
      const data = (await res.json()) as { code?: string; error?: string };
      if (!res.ok || !data.code) {
        setServerError(data.error ?? "ثبت سفارش انجام نشد؛ دوباره تلاش کنید.");
        setSubmitting(false);
        return;
      }
      setPlaced(true);
      clear();
      router.push(`/order/${data.code}`);
    } catch {
      setServerError("ارتباط با سرور برقرار نشد؛ اتصال خود را بررسی کنید.");
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="card flex items-center justify-center gap-3 p-16 text-ink-400">
        <IconLoader className="h-5 w-5 animate-spin" />
        در حال آماده‌سازی سبد خرید…
      </div>
    );
  }

  if (items.length === 0 && !placed) {
    return (
      <div className="card flex flex-col items-center gap-4 p-16 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-cream-100 text-ink-400">
          <IconBag className="h-9 w-9" />
        </span>
        <h2 className="text-xl font-extrabold">سبد خرید شما خالی است</h2>
        <p className="text-sm text-ink-500">برای تسویه‌حساب، ابتدا محصولی به سبد اضافه کنید.</p>
        <Link href="/shop" className="btn-rose">
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  if (placed) {
    return (
      <div className="card flex items-center justify-center gap-3 p-16 text-ink-500">
        <IconLoader className="h-5 w-5 animate-spin text-blush-600" />
        سفارش ثبت شد؛ در حال انتقال به رسید سفارش…
      </div>
    );
  }

  const field = (
    key: keyof Fields,
    label: string,
    props: InputHTMLAttributes<HTMLInputElement> = {},
    required = true
  ) => (
    <div>
      <label className="mb-1.5 block text-sm font-bold text-ink-700">
        {label} {required && <span className="text-blush-500">*</span>}
      </label>
      <input
        value={fields[key]}
        onChange={(e) => set(key)(e.target.value)}
        className={`field ${errors[key] ? "border-blush-500 ring-2 ring-blush-500/20" : ""}`}
        {...props}
      />
      {errors[key] && <p className="mt-1 text-xs font-medium text-blush-600">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
      <form onSubmit={submit} className="card space-y-6 p-6 sm:p-8" noValidate>
        <div>
          <h2 className="text-lg font-extrabold">اطلاعات گیرنده</h2>
          <p className="mt-1 text-xs text-ink-400">سفارش به نام و نشانی زیر ارسال می‌شود.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {field("customerName", "نام و نام خانوادگی", { placeholder: "مثلاً نگار محمدی", autoComplete: "name" })}
          {field("phone", "شماره موبایل", { placeholder: "۰۹۱۲۳۴۵۶۷۸۹", inputMode: "tel", autoComplete: "tel" })}
          {field("city", "شهر", { placeholder: "مثلاً تهران", autoComplete: "address-level2" })}
          {field("postalCode", "کد پستی (اختیاری)", { placeholder: "۱۰ رقم", inputMode: "numeric" }, false)}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-bold text-ink-700">
            نشانی کامل پستی <span className="text-blush-500">*</span>
          </label>
          <textarea
            rows={3}
            value={fields.address}
            onChange={(e) => set("address")(e.target.value)}
            placeholder="خیابان، کوچه، پلاک، واحد…"
            className={`field resize-none ${errors.address ? "border-blush-500 ring-2 ring-blush-500/20" : ""}`}
          />
          {errors.address && <p className="mt-1 text-xs font-medium text-blush-600">{errors.address}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-bold text-ink-700">یادداشت سفارش (اختیاری)</label>
          <textarea
            rows={2}
            value={fields.note}
            onChange={(e) => set("note")(e.target.value)}
            placeholder="مثلاً ساعت مناسب تحویل یا بسته‌بندی هدیه"
            className="field resize-none"
          />
        </div>

        <div>
          <h3 className="mb-3 text-sm font-extrabold">روش پرداخت</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-all ${
                payment === "online"
                  ? "border-blush-500 bg-blush-50"
                  : "border-cream-200 bg-white hover:border-cream-300"
              }`}
            >
              <input
                type="radio"
                name="payment"
                checked={payment === "online"}
                onChange={() => setPayment("online")}
                className="mt-1 accent-blush-600"
              />
              <span>
                <span className="flex items-center gap-2 text-sm font-bold">
                  <IconCard className="h-4.5 w-4.5 text-blush-600" />
                  پرداخت آنلاین
                </span>
                <span className="mt-1 block text-xs leading-5 text-ink-400">
                  پرداخت امن از طریق درگاه بانکی؛ اطلاعات کارت شما نزد بانک نگه‌داری می‌شود.
                </span>
              </span>
            </label>
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-all ${
                payment === "cod"
                  ? "border-blush-500 bg-blush-50"
                  : "border-cream-200 bg-white hover:border-cream-300"
              }`}
            >
              <input
                type="radio"
                name="payment"
                checked={payment === "cod"}
                onChange={() => setPayment("cod")}
                className="mt-1 accent-blush-600"
              />
              <span>
                <span className="flex items-center gap-2 text-sm font-bold">
                  <IconTruck className="h-4.5 w-4.5 text-blush-600" />
                  پرداخت در محل
                </span>
                <span className="mt-1 block text-xs leading-5 text-ink-400">
                  پرداخت هنگام تحویل کالا با کارت‌خوان سیار.
                </span>
              </span>
            </label>
          </div>
        </div>

        {serverError && (
          <p className="rounded-xl bg-blush-50 px-4 py-3 text-sm font-bold text-blush-700">
            {serverError}
          </p>
        )}

        <button type="submit" disabled={submitting} className="btn-rose w-full py-4 text-base">
          {submitting ? (
            <>
              <IconLoader className="h-5 w-5 animate-spin" />
              در حال ثبت سفارش…
            </>
          ) : (
            <>
              <IconShield className="h-5 w-5" />
              ثبت نهایی سفارش — {toman(total)} تومان
            </>
          )}
        </button>
      </form>

      <aside className="card sticky top-28 p-6">
        <h2 className="mb-4 text-lg font-extrabold">خلاصه سفارش</h2>
        <ul className="max-h-64 space-y-3 overflow-y-auto pe-1">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-3">
              <img src={i.image} alt={i.name} className="h-14 w-12 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 text-sm font-bold">{i.name}</p>
                <p className="text-xs text-ink-400">{faNum(i.qty)} عدد</p>
              </div>
              <span className="shrink-0 text-sm font-bold">{toman(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 space-y-2.5 border-t border-cream-200 pt-4 text-sm">
          <div className="flex justify-between text-ink-500">
            <span>جمع کالاها ({faNum(items.reduce((s, i) => s + i.qty, 0))} عدد)</span>
            <span className="font-bold text-ink-900">{toman(subtotal)} تومان</span>
          </div>
          <div className="flex justify-between text-ink-500">
            <span>هزینه ارسال</span>
            {shipping === 0 ? (
              <span className="font-bold text-emerald-600">رایگان 🎉</span>
            ) : (
              <span className="font-bold text-ink-900">{toman(shipping)} تومان</span>
            )}
          </div>
          {shipping > 0 && (
            <p className="rounded-lg bg-cream-100 px-3 py-2 text-xs leading-5 text-ink-500">
              با {toman(FREE_SHIPPING_THRESHOLD - subtotal)} تومان خرید بیشتر، ارسال رایگان می‌شود.
            </p>
          )}
          <div className="flex justify-between border-t border-cream-200 pt-3 text-base">
            <span className="font-extrabold">مبلغ قابل پرداخت</span>
            <span className="font-black text-blush-600">{toman(total)} تومان</span>
          </div>
        </div>
        <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-ink-400">
          <IconShield className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
          پرداخت شما از طریق درگاه امن انجام می‌شود و تا ۷ روز امکان بازگشت کالا دارید.
        </p>
      </aside>
    </div>
  );
}