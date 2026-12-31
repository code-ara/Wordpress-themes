"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/cart-context";
import { formatToman, formatWeight, toFaDigits } from "@/lib/format";
import { shippingFor } from "@/lib/pricing";

const PROVINCES = [
  "تهران",
  "البرز",
  "اصفهان",
  "فارس",
  "خراسان رضوی",
  "آذربایجان شرقی",
  "گیلان",
  "مازندران",
  "خوزستان",
  "قم",
  "کرمان",
  "یزد",
  "سایر استان‌ها",
];

export default function CheckoutPage() {
  const { items, subtotal, goldWeight, count, clear } = useCart();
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
    paymentMethod: "online",
  });

  const [coupon, setCoupon] = useState("");
  const [couponState, setCouponState] = useState<{ ok: boolean; message: string; discount: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const discount = couponState?.ok ? couponState.discount : 0;
  const shipping = shippingFor(subtotal);
  const total = Math.max(0, subtotal - discount) + shipping;

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function checkCoupon() {
    if (!coupon.trim()) {
      setCouponState({ ok: false, message: "کد تخفیف را وارد کنید.", discount: 0 });
      return;
    }
    const res = await fetch("/api/coupon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: coupon.trim(), subtotal }),
    });
    const data = (await res.json()) as { ok: boolean; message: string; discount?: number };
    setCouponState({
      ok: data.ok,
      message: data.message,
      discount: data.ok ? (data.discount ?? 0) : 0,
    });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("سبد خرید خالی است.");
      return;
    }
    if (form.customerName.trim().length < 3) {
      setError("نام و نام خانوادگی را کامل وارد کنید.");
      return;
    }
    if (!/^0\d{10}$/.test(form.phone.trim()) && !/^09\d{9}$/.test(form.phone.trim())) {
      setError("شماره‌ی تماس معتبر وارد کنید (مثلاً ۰۹۱۲۳۴۵۶۷۸۹).");
      return;
    }
    if (form.address.trim().length < 10) {
      setError("نشانی کامل پستی را وارد کنید.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          couponCode: couponState?.ok ? coupon.trim() : "",
          items: items.map((item) => ({ productId: item.id, qty: item.qty })),
        }),
      });
      const data = (await res.json()) as { ok: boolean; message: string; code?: string };
      if (data.ok && data.code) {
        clear();
        router.push(`/order/${data.code}`);
      } else {
        setError(data.message || "ثبت سفارش انجام نشد.");
      }
    } catch {
      setError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-shop py-16">
        <div className="card p-12 text-center">
          <div className="text-5xl">🧾</div>
          <h1 className="mt-4 text-xl font-black">سبد خرید شما خالی است</h1>
          <p className="mt-2 text-sm text-ink-soft/80">
            برای تکمیل پرداخت، ابتدا محصولات مورد نظر خود را به سبد اضافه کنید.
          </p>
          <Link href="/shop" className="btn btn-gold mt-6">
            رفتن به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-shop py-10">
      <nav className="mb-6 flex items-center gap-2 text-[12px] text-ink-soft/70">
        <Link href="/" className="hover:text-gold-600">
          خانه
        </Link>
        <span>/</span>
        <Link href="/cart" className="hover:text-gold-600">
          سبد خرید
        </Link>
        <span>/</span>
        <span className="font-bold text-ink">تکمیل خرید</span>
      </nav>

      <h1 className="section-title">اطلاعات پرداخت و ارسال</h1>

      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="mb-4 text-base font-black text-gold-800">۱. اطلاعات خریدار</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="form-label">نام و نام خانوادگی *</label>
                <input
                  className="form-input"
                  value={form.customerName}
                  onChange={(event) => update("customerName", event.target.value)}
                  placeholder="مثلاً نگار حسینی"
                />
              </div>
              <div>
                <label className="form-label">شماره‌ی موبایل *</label>
                <input
                  className="form-input"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  inputMode="tel"
                />
              </div>
              <div>
                <label className="form-label">ایمیل</label>
                <input
                  className="form-input"
                  dir="ltr"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label className="form-label">استان</label>
                <select
                  className="form-input"
                  value={form.province}
                  onChange={(event) => update("province", event.target.value)}
                >
                  {PROVINCES.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">شهر</label>
                <input
                  className="form-input"
                  value={form.city}
                  onChange={(event) => update("city", event.target.value)}
                  placeholder="مثلاً تهران"
                />
              </div>
              <div>
                <label className="form-label">کد پستی</label>
                <input
                  className="form-input"
                  value={form.postalCode}
                  onChange={(event) => update("postalCode", event.target.value)}
                  placeholder="۱۰ رقم"
                  inputMode="numeric"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="form-label">نشانی کامل پستی *</label>
                <textarea
                  className="form-input"
                  rows={3}
                  value={form.address}
                  onChange={(event) => update("address", event.target.value)}
                  placeholder="خیابان، کوچه، پلاک، واحد"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="form-label">توضیحات سفارش (اختیاری)</label>
                <textarea
                  className="form-input"
                  rows={2}
                  value={form.note}
                  onChange={(event) => update("note", event.target.value)}
                  placeholder="مثلاً سایز انگشت ۵۴، بسته‌بندی هدیه"
                />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="mb-4 text-base font-black text-gold-800">۲. روش پرداخت</h2>
            <div className="grid gap-3">
              {[
                {
                  value: "online",
                  title: "پرداخت آنلاین (درگاه بانکی)",
                  text: "انتقال به درگاه امن بانک و تسویه‌ی آنی.",
                },
                {
                  value: "transfer",
                  title: "کارت به کارت / حواله‌ی بانکی",
                  text: "پس از ثبت سفارش، شماره‌ی کارت برای شما پیامک می‌شود.",
                },
                {
                  value: "cod",
                  title: "پرداخت در محل (تهران)",
                  text: "فقط برای سفارش‌های زیر ۱۰۰ میلیون تومان در تهران.",
                },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    form.paymentMethod === option.value
                      ? "border-gold-400 bg-gold-50"
                      : "border-cream-dark bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    className="mt-1 accent-gold-600"
                    checked={form.paymentMethod === option.value}
                    onChange={() => update("paymentMethod", option.value)}
                  />
                  <span>
                    <span className="block text-[14px] font-black text-ink">{option.title}</span>
                    <span className="mt-1 block text-[12px] text-ink-soft/80">{option.text}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="mb-4 text-base font-black text-gold-800">۳. کد تخفیف</h2>
            <div className="flex flex-wrap gap-2">
              <input
                className="form-input max-w-xs"
                dir="ltr"
                value={coupon}
                onChange={(event) => setCoupon(event.target.value.toUpperCase())}
                placeholder="WELCOME10"
              />
              <button type="button" onClick={checkCoupon} className="btn btn-outline">
                بررسی کد
              </button>
            </div>
            {couponState ? (
              <p
                className={`mt-3 text-[12px] font-bold ${
                  couponState.ok ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {couponState.message}
              </p>
            ) : (
              <p className="mt-3 text-[12px] text-ink-soft/70">
                کدهای فعال: WELCOME10 ، GOLD15 ، EIDI5
              </p>
            )}
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-40 lg:self-start">
          <div className="widget">
            <div className="widget-title">خلاصه‌ی سفارش</div>
            <ul className="mb-4 max-h-64 space-y-3 overflow-y-auto text-[12px]">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3">
                  <img src={item.image} alt={item.title} className="h-12 w-12 rounded-lg object-cover" />
                  <div className="flex-1">
                    <div className="line-clamp-1 font-bold text-ink">{item.title}</div>
                    <div className="text-ink-soft/70">
                      {toFaDigits(item.qty)} × {formatToman(item.price)} تومان
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <ul className="space-y-2.5 border-t border-dashed border-cream-dark pt-3 text-[13px]">
              <li className="flex items-center justify-between">
                <span className="text-ink-soft">تعداد اقلام</span>
                <span className="font-bold">{toFaDigits(count)}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-ink-soft">وزن طلا</span>
                <span className="font-bold">{formatWeight(goldWeight)}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-ink-soft">جمع کالاها</span>
                <span className="font-bold">{formatToman(subtotal)} ت</span>
              </li>
              {discount > 0 ? (
                <li className="flex items-center justify-between text-emerald-700">
                  <span>تخفیف کد</span>
                  <span className="font-bold">− {formatToman(discount)} ت</span>
                </li>
              ) : null}
              <li className="flex items-center justify-between">
                <span className="text-ink-soft">ارسال</span>
                <span className="font-bold">
                  {shipping === 0 ? "رایگان" : `${formatToman(shipping)} ت`}
                </span>
              </li>
              <li className="flex items-center justify-between border-t border-dashed border-cream-dark pt-2 text-[15px] font-black text-gold-700">
                <span>پرداخت نهایی</span>
                <span>{formatToman(total)} تومان</span>
              </li>
            </ul>

            {error ? (
              <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[12px] font-bold text-rose-700">
                {error}
              </p>
            ) : null}

            <button type="submit" disabled={loading} className="btn btn-gold mt-5 w-full">
              {loading ? "در حال ثبت سفارش…" : "ثبت نهایی سفارش"}
            </button>
            <p className="mt-3 text-[11px] leading-6 text-ink-soft/70">
              با ثبت سفارش، شرایط بازگشت کالا و محاسبه‌ی وزن نهایی را می‌پذیرید. قیمت بر اساس نرخ
              طلای لحظه‌ی ثبت سفارش محاسبه می‌شود.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
