"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { OrderView } from "@/lib/queries";
import { faNum, formatJalaliDate, priceFa } from "@/lib/format";
import { IS_STATIC, apiUrl } from "@/lib/paths";
import { getLocalOrder } from "@/lib/local-orders";
import { Check, PackageSearch, Search } from "lucide-react";

export function TrackView() {
  const sp = useSearchParams();
  const initialQuery = sp.get("order") ?? "";

  const [code, setCode] = useState(initialQuery);
  const [order, setOrder] = useState<OrderView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookup = useCallback(async (value: string) => {
    const wanted = value.trim();
    if (!wanted) return;
    setLoading(true);
    setError("");
    const notFoundMsg =
      "سفارشی با این شماره پیدا نشد. شماره سفارش را مثل NH-۱۲۳۴۵ وارد کنید.";
    try {
      const local = getLocalOrder(wanted);
      if (IS_STATIC) {
        setOrder(local);
        if (!local) setError(notFoundMsg);
        return;
      }
      const res = await fetch(apiUrl("/api/orders/track"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: wanted }),
      });
      const data = (await res.json()) as { order?: OrderView; error?: string };
      if (res.ok && data.order) setOrder(data.order);
      else if (local) setOrder(local);
      else {
        setOrder(null);
        setError(data.error ?? notFoundMsg);
      }
    } catch {
      setError("خطا در ارتباط با سرور.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQuery) {
      setCode(initialQuery);
      void lookup(initialQuery);
    }
  }, [initialQuery, lookup]);

  const search = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    void lookup(code);
  };

  return (
    <div className="mx-auto max-w-4xl px-5 py-16 md:py-24">
      <div className="text-center">
        <PackageSearch className="mx-auto h-12 w-12 text-clay" strokeWidth={1.4} />
        <h1 className="mt-4 font-serif text-5xl font-bold">پیگیری سفارش</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-ink-soft">
          شماره سفارش را وارد کنید تا ببینید ظروف شما در کدام مرحله از کارگاه تا درِ خانه هستند. (نمونه فرمت: <span dir="ltr">NH-12345</span>)
        </p>
      </div>

      <form
        onSubmit={search}
        className="mx-auto mt-10 flex max-w-xl flex-col gap-3 sm:flex-row"
      >
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          dir="ltr"
          placeholder="NH-..."
          className="flex-1 border border-ink bg-paper px-4 py-4 text-center font-bold outline-none focus:border-clay"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 border border-ink bg-clay px-8 py-4 text-sm font-bold text-paper hover:bg-ink"
        >
          <Search className="h-4 w-4" />
          {loading ? "در حال جستجو..." : "بررسی وضعیت"}
        </button>
      </form>

      {error && (
        <div className="mx-auto mt-8 max-w-xl border border-clay bg-clay/10 p-4 text-center text-sm font-bold text-clay">
          {error}
        </div>
      )}

      {order && (
        <div className="mt-12 border border-ink bg-paper p-7 hard-shadow-sm md:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/15 pb-6">
            <div>
              <h2 className="font-serif text-2xl font-bold">سفارش {faNum(order.orderNumber)}</h2>
              <p className="mt-1 text-xs text-ink-soft">
                ثبت‌شده در تاریخ {formatJalaliDate(order.createdAt)} برای {order.customerName}
              </p>
            </div>
            <span className="border border-sage-deep bg-sage/20 px-3 py-1.5 text-xs font-bold text-sage-deep">
              {order.status}
            </span>
          </div>

          {/* تایم‌لاین مراحل */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: "ثبت سفارش", sub: "انجام شد", done: true },
              { label: "پرداخت / تایید", sub: "انجام شد", done: true },
              { label: "بسته‌بندی در کارگاه", sub: "در حال انجام", done: true },
              { label: "تحویل به پست", sub: "به زودی", done: false },
            ].map((s, i) => (
              <div
                key={s.label}
                className={`border p-4 text-center ${s.done ? "border-ink bg-paper-2" : "border-ink/20 bg-paper"}`}
              >
                <span
                  className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full border font-bold text-xs ${
                    s.done ? "bg-sage-deep text-paper" : "bg-paper text-ink-soft"
                  }`}
                >
                  {s.done ? <Check className="h-4 w-4" /> : faNum(i + 1)}
                </span>
                <p className="mt-3 text-xs font-bold">{s.label}</p>
                <p className="mt-1 text-[11px] text-ink-soft">{s.sub}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 space-y-2 text-sm text-ink-soft">
            <p>
              نشانی تحویل: {order.province}، {order.city} — {order.address}
            </p>
            <p>مبلغ کل سفارش: <strong className="text-clay">{priceFa(order.total)} تومان</strong></p>
            <p>تعداد اقلام: {faNum(order.items.length)} قلم</p>
          </div>
        </div>
      )}
    </div>
  );
}
