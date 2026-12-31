"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckIcon, ClockIcon, SearchIcon, TruckIcon } from "@/components/icons";
import { IS_STATIC, trackOrder } from "@/lib/demo-bridge";
import {
  formatDateTime,
  formatNumber,
  formatToman,
  ORDER_STATUS,
  PAYMENT_METHODS,
  toFa,
} from "@/lib/format";

type TrackedItem = {
  id: number;
  name: string;
  brand: string;
  image: string | null;
  price: number;
  quantity: number;
};

type TrackedOrder = {
  id: number;
  code: string;
  customerName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  status: string;
  paymentMethod: string;
  itemsCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  installation: number;
  total: number;
  createdAt: string;
};

const STEPS = [
  { key: "pending", title: "ثبت سفارش" },
  { key: "processing", title: "پردازش" },
  { key: "shipped", title: "ارسال" },
  { key: "delivered", title: "تحویل" },
];

export default function TrackPage() {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ order: TrackedOrder; items: TrackedItem[] } | null>(null);

  async function search(codeValue: string, phoneValue: string) {
    setState("loading");
    setError(null);
    setResult(null);
    try {
      const data = await trackOrder(codeValue, phoneValue);
      if (!data.ok) {
        setError(data.error);
      } else {
        setResult({
          order: data.order as unknown as TrackedOrder,
          items: data.items as unknown as TrackedItem[],
        });
      }
    } catch {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setState("idle");
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    void search(code, phone);
  }

  // پیوند مستقیم: /track?code=BRQ-123456&phone=0912...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get("code");
    const p = params.get("phone");
    if (c && p) {
      setCode(c);
      setPhone(p);
      void search(c, p);
    }
  }, []);

  const currentIndex = result
    ? Math.max(0, STEPS.findIndex((s) => s.key === result.order.status))
    : 0;

  return (
    <div className="container-x py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 text-center">
          <span className="chip bg-brand-50 text-brand-700">
            <TruckIcon className="h-3.5 w-3.5" />
            رهگیری مرسوله
          </span>
          <h1 className="mt-3 text-2xl font-black text-ink md:text-3xl">پیگیری سفارش</h1>
          <p className="mt-2 text-[13px] leading-7 text-ink-soft">
            کد پیگیری که پس از ثبت سفارش دریافت کرده‌اید را به همراه شماره موبایل ثبت‌شده
            وارد کنید تا وضعیت لحظه‌ای سفارش را ببینید.
          </p>
        </div>

        <form onSubmit={submit} className="card-soft p-5">
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-bold text-ink">کد پیگیری</span>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="BRQ-123456"
                dir="ltr"
                required
                className="field h-11 text-[13px] tracking-wider"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-bold text-ink">شماره موبایل</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09121234567"
                dir="ltr"
                required
                className="field h-11 text-[13px]"
              />
            </label>
            <div className="flex items-end">
              <button type="submit" disabled={state === "loading"} className="btn btn-primary h-11 px-6 text-[13px]">
                <SearchIcon className="h-4 w-4" />
                {state === "loading" ? "در حال جستجو…" : "پیگیری"}
              </button>
            </div>
          </div>
          {error && (
            <p className="mt-3 rounded-xl bg-rose-50 p-3 text-[12px] font-semibold text-rose-700">
              {error}
            </p>
          )}
          <p className="mt-3 text-[11px] text-ink-soft/70">
            نمونه برای تست: کد <span dir="ltr">BRQ-100482</span> با موبایل{" "}
            <span dir="ltr">09121234567</span> یا <span dir="ltr">BRQ-100517</span> با{" "}
            <span dir="ltr">09357654321</span>
          </p>
        </form>

        {result && (
          <div className="mt-6 space-y-4">
            <section className="card-soft p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-extrabold text-ink">
                    سفارش <span dir="ltr">{toFa(result.order.code)}</span>
                  </h2>
                  <p className="mt-1 text-[11.5px] text-ink-soft">
                    {result.order.customerName} · ثبت در {formatDateTime(result.order.createdAt)}
                  </p>
                </div>
                <span className={`chip ${ORDER_STATUS[result.order.status]?.tone ?? "bg-sand-100 text-ink-soft"}`}>
                  {ORDER_STATUS[result.order.status]?.label ?? result.order.status}
                </span>
              </div>

              <ol className="mt-5 grid gap-2 sm:grid-cols-4">
                {STEPS.map((s, i) => {
                  const done = result.order.status !== "cancelled" && i <= currentIndex;
                  return (
                    <li
                      key={s.key}
                      className={`rounded-xl p-3 text-center text-[12px] font-bold ring-1 ${
                        done
                          ? "bg-brand-700 text-sand-50 ring-brand-700"
                          : "bg-sand-50 text-ink-soft ring-sand-200"
                      }`}
                    >
                      <span className="mb-1 flex justify-center">
                        {done ? (
                          <CheckIcon className="h-4 w-4" />
                        ) : (
                          <ClockIcon className="h-4 w-4 opacity-60" />
                        )}
                      </span>
                      {s.title}
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="card-soft p-5">
              <h3 className="mb-3 text-[14px] font-extrabold text-ink">
                کالاهای این سفارش ({formatNumber(result.order.itemsCount)})
              </h3>
              <ul className="divide-y divide-sand-100">
                {result.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-3">
                    <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand-100">
                      {item.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image} alt="" className="h-full w-full object-cover" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-1 text-[12.5px] font-bold text-ink">
                        {item.name}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-ink-soft">
                        {item.brand} · تعداد {formatNumber(item.quantity)}
                      </span>
                    </span>
                    <span className="text-[12.5px] font-black text-brand-800 tabular-nums">
                      {formatToman(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 grid gap-2 border-t border-dashed border-sand-200 pt-4 text-[12px] sm:grid-cols-2">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">جمع کالاها</dt>
                  <dd className="font-bold tabular-nums">{formatToman(result.order.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-soft">تخفیف</dt>
                  <dd className="font-bold tabular-nums">{formatToman(result.order.discount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-soft">ارسال</dt>
                  <dd className="font-bold tabular-nums">
                    {result.order.shipping === 0 ? "رایگان" : formatToman(result.order.shipping)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-soft">نصب</dt>
                  <dd className="font-bold tabular-nums">
                    {result.order.installation === 0 ? "—" : formatToman(result.order.installation)}
                  </dd>
                </div>
                <div className="flex justify-between sm:col-span-2">
                  <dt className="text-ink-soft">روش پرداخت</dt>
                  <dd className="font-bold">
                    {PAYMENT_METHODS[result.order.paymentMethod] ?? result.order.paymentMethod}
                  </dd>
                </div>
                <div className="flex justify-between sm:col-span-2">
                  <dt className="text-[13px] font-bold text-ink">مبلغ نهایی</dt>
                  <dd className="text-[15px] font-black text-brand-800 tabular-nums">
                    {formatToman(result.order.total)}
                  </dd>
                </div>
              </dl>
            </section>

            <div className="flex flex-wrap gap-2">
              {!IS_STATIC && (
                <Link href={`/order/${result.order.code}`} className="btn btn-primary h-11 px-5 text-[13px]">
                  مشاهده فاکتور کامل
                </Link>
              )}
              <Link href="/products" className="btn btn-ghost h-11 px-5 text-[13px]">
                ادامه خرید
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
