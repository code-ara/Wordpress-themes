"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Check, CircleX, PackageSearch, Search } from "lucide-react";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatDate, normalizePhone, orderNumber, toFaDigits } from "@/lib/format";
import { getStaticOrderByNumber, type StoredOrder } from "@/lib/static-orders";
import { OrderDetails } from "./order-details";
import { PageHeader, StatusBadge } from "./ui";

const STEPS = ["ثبت سفارش", "تأیید پرداخت", "آماده‌سازی", "ارسال شده", "تحویل شده"];
const STEP_INDEX: Record<string, number> = { pending: 1, "on-hold": 1, processing: 2, shipped: 3, completed: 5 };

export function StaticTrackView() {
  const sp = useSearchParams();
  const initialOrder = sp.get("order") ?? "";
  const initialPhone = sp.get("phone") ?? "";

  const [orderInput, setOrderInput] = useState(initialOrder);
  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [result, setResult] = useState<{ data: StoredOrder | null; error: string }>(() => {
    if (!initialOrder && !initialPhone) return { data: null, error: "" };
    if (!initialOrder || !initialPhone) return { data: null, error: "لطفاً شماره سفارش و شماره موبایل را وارد کنید." };
    const found = getStaticOrderByNumber(initialOrder);
    if (!found || found.order.phone !== normalizePhone(initialPhone)) {
      return { data: null, error: "سفارشی با این مشخصات یافت نشد." };
    }
    return { data: found, error: "" };
  });

  const lookup = (oVal: string, pVal: string) => {
    if (!oVal.trim() || !pVal.trim()) {
      setResult({ data: null, error: "لطفاً شماره سفارش و شماره موبایل را وارد کنید." });
      return;
    }
    const found = getStaticOrderByNumber(oVal.trim());
    if (!found || found.order.phone !== normalizePhone(pVal)) {
      setResult({ data: null, error: "سفارشی با این مشخصات یافت نشد. لطفاً اطلاعات وارد شده را بررسی کنید." });
      return;
    }
    setResult({ data: found, error: "" });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    lookup(orderInput, phoneInput);
  };

  const data = result.data;
  const status = data ? ORDER_STATUSES[data.order.status] : null;
  const stepIndex = data ? STEP_INDEX[data.order.status] ?? -1 : -1;

  return (
    <>
      <PageHeader title="پیگیری سفارش" crumbs={[{ label: "خانه", href: "/" }, { label: "پیگیری سفارش" }]} />
      <div className="container-x py-12">
        <div className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream text-brand-600">
              <PackageSearch size={24} />
            </span>
            <div>
              <h2 className="text-lg font-bold">سفارش شما کجاست؟</h2>
              <p className="text-sm text-stone-500">
                شماره سفارش و موبایل ثبت‌شده را وارد کنید (نمونه: سفارش <b>۱۰۰۱</b> با موبایل <b dir="ltr">09121234567</b>).
              </p>
            </div>
          </div>
          <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
            <input
              value={orderInput}
              onChange={(e) => setOrderInput(e.target.value)}
              placeholder="شماره سفارش (مثلاً ۱۰۰۱)"
              className="field"
              required
            />
            <input
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="شماره موبایل"
              className="field text-left"
              dir="ltr"
              required
            />
            <button className="btn btn-dark">
              <Search size={16} />
              پیگیری
            </button>
          </form>
          {result.error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{result.error}</p>}
        </div>

        {data && status && (
          <div className="mt-10 space-y-8">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold">سفارش #{toFaDigits(orderNumber(data.order.id))}</h2>
                  <p className="mt-1 text-sm text-stone-500">ثبت شده در {formatDate(data.order.createdAt, true)}</p>
                </div>
                <StatusBadge label={status.label} className={status.className} />
              </div>

              {stepIndex === -1 ? (
                <div className="mt-6 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  <CircleX size={20} />
                  این سفارش {status.label} است. برای اطلاعات بیشتر با پشتیبانی تماس بگیرید.
                </div>
              ) : (
                <ol className="mt-8 grid grid-cols-5 gap-2">
                  {STEPS.map((label, i) => {
                    const done = i < stepIndex;
                    const current = i === stepIndex;
                    return (
                      <li key={label} className="relative flex flex-col items-center text-center">
                        {i > 0 && (
                          <span
                            className={`absolute top-5 h-0.5 w-[calc(100%_+_0.5rem)] ${done || current ? "bg-brand-500" : "bg-stone-200"}`}
                            style={{ left: "50%" }}
                          />
                        )}
                        <span
                          className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                            done
                              ? "bg-brand-500 text-white"
                              : current
                                ? "bg-ink text-white ring-4 ring-brand-200"
                                : "bg-stone-200 text-stone-500"
                          }`}
                        >
                          {done ? <Check size={18} /> : toFaDigits(i + 1)}
                        </span>
                        <span className={`mt-3 text-xs font-semibold sm:text-sm ${done || current ? "text-ink" : "text-stone-400"}`}>
                          {label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
            <OrderDetails order={data.order} items={data.items} />
          </div>
        )}
      </div>
    </>
  );
}
