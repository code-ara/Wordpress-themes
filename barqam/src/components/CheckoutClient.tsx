"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/components/store";
import {
  BoltIcon,
  CardIcon,
  CartIcon,
  CheckIcon,
  ClockIcon,
  PinIcon,
  ShieldIcon,
  ToolIcon,
  TruckIcon,
} from "@/components/icons";
import { EmptyState } from "@/components/ui";
import { cn, formatNumber, formatToman, INSTALLATION_FEE } from "@/lib/format";
import { computeTotals } from "@/lib/pricing";
import { checkCoupon, IS_STATIC, submitOrder } from "@/lib/demo-bridge";

const PROVINCES = [
  "تهران",
  "البرز",
  "قم",
  "مرکزی",
  "قزوین",
  "سمنان",
  "مازندران",
  "گیلان",
  "گلستان",
  "خراسان رضوی",
  "خراسان شمالی",
  "خراسان جنوبی",
  "اصفهان",
  "فارس",
  "یزد",
  "کرمان",
  "هرمزگان",
  "سیستان و بلوچستان",
  "خوزستان",
  "لرستان",
  "همدان",
  "کرمانشاه",
  "کردستان",
  "ایلام",
  "آذربایجان شرقی",
  "آذربایجان غربی",
  "اردبیل",
  "زنجان",
  "چهارمحال و بختیاری",
  "کهگیلویه و بویراحمد",
  "بوشهر",
];

const PAYMENTS = [
  {
    id: "online",
    title: "پرداخت اینترنتی",
    text: "اتصال به درگاه امن بانکی با تمام کارت‌های عضو شتاب",
    icon: CardIcon,
  },
  {
    id: "installment",
    title: "خرید اقساطی",
    text: "پیش‌پرداخت ۳۰٪ و اقساط ۶ تا ۳۶ ماهه با چک صیادی",
    icon: ClockIcon,
  },
  {
    id: "cod",
    title: "پرداخت در محل",
    text: "فقط تهران و کرج؛ تسویه با کارت‌خوان سیار هنگام تحویل",
    icon: TruckIcon,
  },
];

const DELIVERY = [
  "فردا (ارسال اکسپرس)",
  "پس‌فردا",
  "هماهنگی تلفنی با پشتیبانی",
];

type Errors = Partial<Record<string, string>>;

export function CheckoutClient({
  initialCoupon,
  initialInstall,
}: {
  initialCoupon?: string;
  initialInstall?: boolean;
}) {
  const router = useRouter();
  const { cart, cartSubtotal, clearCart, notify } = useStore();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    province: "تهران",
    city: "",
    address: "",
    postalCode: "",
    deliveryDate: DELIVERY[0],
    note: "",
  });
  const [payment, setPayment] = useState("online");
  const [installation, setInstallation] = useState(Boolean(initialInstall));
  const [couponParam, setCouponParam] = useState(initialCoupon);

  // در خروجی استاتیک صفحه searchParams ندارد؛ پارامترها از آدرس مرورگر خوانده می‌شوند
  useEffect(() => {
    if (initialCoupon !== undefined || initialInstall !== undefined) return;
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("coupon");
    if (fromUrl) setCouponParam(fromUrl);
    if (params.get("install") === "1") setInstallation(true);
  }, [initialCoupon, initialInstall]);
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // اعمال خودکار کد تخفیف منتقل‌شده از سبد خرید
  useEffect(() => {
    if (!couponParam || cart.length === 0) return;
    let cancelled = false;
    (async () => {
      const data = await checkCoupon(couponParam, cartSubtotal).catch(() => null);
      if (!data || cancelled) return;
      if (data.ok) setCoupon({ code: data.code!, discount: data.discount ?? 0 });
    })();
    return () => {
      cancelled = true;
    };
  }, [couponParam, cart.length, cartSubtotal]);

  const totals = computeTotals(
    cart.map((l) => ({ price: l.price, qty: l.qty })),
    { discount: coupon?.discount ?? 0, installation },
  );

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const next: Errors = {};
    if (form.name.trim().length < 3) next.name = "نام و نام خانوادگی را کامل وارد کنید";
    if (!/^09\d{9}$/.test(form.phone.replace(/\s|-/g, "")))
      next.phone = "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود";
    if (form.city.trim().length < 2) next.city = "شهر را وارد کنید";
    if (form.address.trim().length < 10) next.address = "آدرس دقیق را وارد کنید";
    if (form.postalCode && !/^\d{10}$/.test(form.postalCode))
      next.postalCode = "کد پستی باید ۱۰ رقم باشد";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email))
      next.email = "ایمیل معتبر نیست";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    if (cart.length === 0) {
      notify("سبد خرید خالی است", "error");
      return;
    }
    if (!validate()) {
      notify("لطفاً خطاهای فرم را برطرف کنید", "error");
      return;
    }
    setSubmitting(true);
    try {
      const data = await submitOrder({
        items: cart.map((l) => ({ id: l.id, qty: l.qty })),
        customer: form,
        paymentMethod: payment,
        couponCode: coupon?.code ?? undefined,
        installation,
      });
      if (!data.ok) {
        setServerError(data.error ?? "ثبت سفارش ناموفق بود");
        notify(data.error ?? "ثبت سفارش ناموفق بود", "error");
        return;
      }
      clearCart();
      notify("سفارش شما با موفقیت ثبت شد");
      router.push(
        IS_STATIC
          ? `/track?code=${data.code}&phone=${encodeURIComponent(form.phone.replace(/\s|-/g, ""))}`
          : `/order/${data.code}`,
      );
    } catch {
      setServerError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setSubmitting(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="container-x py-10">
        <EmptyState
          title="سبد خرید خالی است"
          description="برای ثبت سفارش ابتدا محصول مورد نظر را به سبد خرید اضافه کنید."
          icon={<CartIcon className="h-8 w-8" />}
          action={
            <Link href="/products" className="btn btn-primary mt-2 px-5 py-2.5 text-sm">
              رفتن به فروشگاه
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-x py-8">
      <div className="mb-6">
        <h1 className="text-xl font-black text-ink md:text-2xl">تکمیل فرآیند خرید</h1>
        <ol className="mt-3 flex flex-wrap items-center gap-2 text-[11.5px]">
          {["سبد خرید", "اطلاعات تحویل", "پرداخت", "تأیید سفارش"].map((step, i) => (
            <li key={step} className="flex items-center gap-2">
              <span
                className={cn(
                  "grid h-6 w-6 place-items-center rounded-full text-[10.5px] font-black",
                  i === 0
                    ? "bg-emerald-500 text-white"
                    : i === 1
                      ? "bg-brand-800 text-sand-50"
                      : "bg-sand-200 text-ink-soft",
                )}
              >
                {i === 0 ? <CheckIcon className="h-3.5 w-3.5" /> : formatNumber(i + 1)}
              </span>
              <span className={cn(i <= 1 ? "font-bold text-ink" : "text-ink-soft")}>{step}</span>
              {i < 3 && <span className="h-px w-6 bg-sand-300" />}
            </li>
          ))}
        </ol>
      </div>

      <form onSubmit={submit} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="space-y-4">
          <section className="card-soft p-5">
            <h2 className="mb-4 flex items-center gap-2 text-[15px] font-extrabold text-ink">
              <PinIcon className="h-4.5 w-4.5 text-brand-600" />
              اطلاعات تحویل‌گیرنده
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="نام و نام خانوادگی *"
                value={form.name}
                onChange={(v) => set("name", v)}
                error={errors.name}
                placeholder="مثلاً سارا محمدی"
              />
              <Field
                label="شماره موبایل *"
                value={form.phone}
                onChange={(v) => set("phone", v)}
                error={errors.phone}
                placeholder="09121234567"
                dir="ltr"
              />
              <Field
                label="ایمیل (اختیاری)"
                value={form.email}
                onChange={(v) => set("email", v)}
                error={errors.email}
                placeholder="name@example.com"
                dir="ltr"
              />
              <Field
                label="کد پستی (اختیاری)"
                value={form.postalCode}
                onChange={(v) => set("postalCode", v)}
                error={errors.postalCode}
                placeholder="1435867910"
                dir="ltr"
              />

              <label className="block">
                <span className="mb-1.5 block text-[12px] font-bold text-ink">استان *</span>
                <select
                  value={form.province}
                  onChange={(e) => set("province", e.target.value)}
                  className="field h-10 text-[12.5px]"
                >
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>

              <Field
                label="شهر *"
                value={form.city}
                onChange={(v) => set("city", v)}
                error={errors.city}
                placeholder="مثلاً تهران"
              />

              <div className="sm:col-span-2">
                <Field
                  label="آدرس کامل پستی *"
                  value={form.address}
                  onChange={(v) => set("address", v)}
                  error={errors.address}
                  placeholder="خیابان، کوچه، پلاک، واحد و نشانه‌های کمکی"
                  textarea
                />
              </div>

              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-[12px] font-bold text-ink">
                  زمان ترجیحی تحویل
                </span>
                <select
                  value={form.deliveryDate}
                  onChange={(e) => set("deliveryDate", e.target.value)}
                  className="field h-10 text-[12.5px]"
                >
                  {DELIVERY.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              <div className="sm:col-span-2">
                <Field
                  label="توضیحات برای مأمور ارسال (اختیاری)"
                  value={form.note}
                  onChange={(v) => set("note", v)}
                  placeholder="مثلاً طبقه سوم بدون آسانسور است؛ لطفاً هماهنگ کنید."
                  textarea
                />
              </div>
            </div>
          </section>

          <section className="card-soft p-5">
            <h2 className="mb-4 flex items-center gap-2 text-[15px] font-extrabold text-ink">
              <CardIcon className="h-4.5 w-4.5 text-brand-600" />
              روش پرداخت
            </h2>
            <div className="grid gap-3 md:grid-cols-3">
              {PAYMENTS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPayment(m.id)}
                  className={cn(
                    "rounded-2xl border p-4 text-right transition",
                    payment === m.id
                      ? "border-brand-600 bg-brand-50/70 ring-2 ring-brand-100"
                      : "border-sand-200 bg-white hover:border-brand-200",
                  )}
                >
                  <span className="flex items-center justify-between">
                    <m.icon
                      className={cn(
                        "h-5 w-5",
                        payment === m.id ? "text-brand-700" : "text-ink-soft",
                      )}
                    />
                    <span
                      className={cn(
                        "grid h-5 w-5 place-items-center rounded-full border-2",
                        payment === m.id
                          ? "border-brand-600 bg-brand-600 text-white"
                          : "border-sand-300",
                      )}
                    >
                      {payment === m.id && <CheckIcon className="h-3 w-3" />}
                    </span>
                  </span>
                  <span className="mt-3 block text-[13px] font-bold text-ink">{m.title}</span>
                  <span className="mt-1 block text-[11px] leading-6 text-ink-soft">{m.text}</span>
                </button>
              ))}
            </div>

            <label
              className={cn(
                "mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition",
                installation ? "border-accent-300 bg-accent-50/70" : "border-sand-200 bg-sand-50",
              )}
            >
              <input
                type="checkbox"
                checked={installation}
                onChange={(e) => setInstallation(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-brand-700"
              />
              <span>
                <span className="flex items-center gap-2 text-[13px] font-bold text-ink">
                  <ToolIcon className="h-4 w-4 text-brand-600" />
                  نصب و راه‌اندازی در محل ({formatToman(INSTALLATION_FEE)})
                </span>
                <span className="mt-1 block text-[11.5px] leading-6 text-ink-soft">
                  تکنسین رسمی پس از تحویل کالا، نصب، تراز و اتصال آب و برق را انجام می‌دهد و
                  دستگاه را روشن تحویل می‌دهد.
                </span>
              </span>
            </label>
          </section>

          <section className="card-soft p-5">
            <h2 className="mb-4 flex items-center gap-2 text-[15px] font-extrabold text-ink">
              <CartIcon className="h-4.5 w-4.5 text-brand-600" />
              کالاهای این سفارش
            </h2>
            <ul className="divide-y divide-sand-100">
              {cart.map((line) => (
                <li key={line.id} className="flex items-center gap-3 py-3">
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand-100">
                    {line.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={line.image} alt="" className="h-full w-full object-cover" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 text-[12.5px] font-bold text-ink">
                      {line.name}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-ink-soft">
                      تعداد {formatNumber(line.qty)} · واحدی {formatNumber(line.price)} تومان
                    </span>
                  </span>
                  <span className="text-[13px] font-black text-brand-800 tabular-nums">
                    {formatToman(line.price * line.qty)}
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href="/cart"
              className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-bold text-brand-700 hover:underline"
            >
              ویرایش سبد خرید
              <span aria-hidden>←</span>
            </Link>
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-32">
          <div className="card-soft p-4">
            <h2 className="mb-3 text-[14px] font-extrabold text-ink">خلاصه مالی</h2>
            <dl className="space-y-2 text-[12.5px]">
              <div className="flex justify-between">
                <dt className="text-ink-soft">جمع کالاها ({formatNumber(totals.itemCount)})</dt>
                <dd className="font-bold tabular-nums">{formatNumber(totals.subtotal)}</dd>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>تخفیف کد {coupon?.code}</dt>
                  <dd className="font-bold tabular-nums">{formatToman(totals.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-soft">هزینه ارسال</dt>
                <dd className="font-bold tabular-nums">
                  {totals.shipping === 0 ? "رایگان" : formatNumber(totals.shipping)}
                </dd>
              </div>
              {totals.installation > 0 && (
                <div className="flex justify-between">
                  <dt className="text-ink-soft">نصب و راه‌اندازی</dt>
                  <dd className="font-bold tabular-nums">{formatNumber(totals.installation)}</dd>
                </div>
              )}
              <div className="flex items-end justify-between border-t border-dashed border-sand-200 pt-3">
                <dt className="text-[13px] font-bold text-ink">مبلغ قابل پرداخت</dt>
                <dd className="text-lg font-black text-brand-800 tabular-nums">
                  {formatToman(totals.total)}
                </dd>
              </div>
            </dl>

            {payment === "installment" && (
              <div className="mt-3 rounded-xl bg-accent-50 p-3 text-[11.5px] leading-6 text-accent-900 ring-1 ring-accent-200">
                <p className="flex items-center gap-1.5 font-bold">
                  <BoltIcon className="h-3.5 w-3.5" />
                  پیش‌پرداخت {formatToman(Math.round(totals.total * 0.3))}
                </p>
                <p className="mt-1">
                  ۱۲ قسط ماهانه حدود {formatToman(Math.round((totals.total * 0.7) / 12))} —
                  اعتبارسنجی حداکثر یک روز کاری.
                </p>
              </div>
            )}

            {serverError && (
              <p className="mt-3 rounded-xl bg-rose-50 p-3 text-[12px] font-semibold text-rose-700">
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary mt-4 h-12 w-full text-[14px]"
            >
              {submitting ? "در حال ثبت سفارش…" : "ثبت نهایی سفارش"}
            </button>

            <p className="mt-3 flex items-start gap-2 text-[10.5px] leading-6 text-ink-soft">
              <ShieldIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
              با ثبت سفارش، قوانین فروشگاه و شرایط گارانتی را می‌پذیرید. کد پیگیری بلافاصله
              پیامک می‌شود.
            </p>
          </div>

          <div className="rounded-2xl bg-sand-100 p-4 text-[11.5px] leading-6 text-ink-soft">
            <p className="mb-1.5 flex items-center gap-1.5 font-bold text-ink">
              <TruckIcon className="h-4 w-4 text-brand-600" />
              زمان‌بندی ارسال
            </p>
            تهران ۱ تا ۳ روز کاری · شهرستان ۳ تا ۵ روز کاری. برای لوازم سنگین، پیش از ارسال
            با شما تماس گرفته می‌شود.
          </div>
        </aside>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  placeholder,
  dir,
  textarea,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  dir?: "ltr" | "rtl";
  textarea?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-bold text-ink">{label}</span>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          dir={dir}
          rows={3}
          className={cn(
            "field text-[12.5px] leading-7",
            error && "border-rose-300 bg-rose-50/40",
          )}
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          dir={dir}
          className={cn(
            "field h-10 text-[12.5px]",
            error && "border-rose-300 bg-rose-50/40",
          )}
        />
      )}
      {error && <span className="mt-1 block text-[11px] font-semibold text-rose-600">{error}</span>}
    </label>
  );
}
