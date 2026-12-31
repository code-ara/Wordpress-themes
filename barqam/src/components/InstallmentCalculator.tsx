"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CartIcon } from "@/components/icons";
import { useStore } from "@/components/store";
import { cn, formatNumber, formatToman, installmentPlan } from "@/lib/format";
import type { ProductCardData } from "@/lib/types";

export function InstallmentCalculator({ products }: { products: ProductCardData[] }) {
  const { addToCart } = useStore();
  const [selected, setSelected] = useState<number | null>(products[0]?.id ?? null);
  const [customPrice, setCustomPrice] = useState<number | null>(null);
  const [months, setMonths] = useState(12);
  const [downPercent, setDownPercent] = useState(30);

  const product = products.find((p) => p.id === selected) ?? null;
  const price = customPrice ?? product?.price ?? 40_000_000;

  const plan = useMemo(() => {
    const down = Math.round((price * downPercent) / 100);
    const financed = price - down;
    const monthly = installmentPlan(financed, months);
    const totalPay = down + monthly * months;
    return { down, financed, monthly, totalPay, interest: totalPay - price };
  }, [price, months, downPercent]);

  return (
    <section className="card-soft overflow-hidden">
      <div className="grid lg:grid-cols-[1.25fr_1fr]">
        <div className="p-5 md:p-7">
          <h2 className="text-lg font-extrabold text-ink">محاسبه‌گر اقساط</h2>
          <p className="mt-1.5 text-[12.5px] leading-7 text-ink-soft">
            یک محصول را انتخاب کنید یا مبلغ دلخواه را وارد کنید، سپس تعداد اقساط و درصد
            پیش‌پرداخت را تنظیم کنید.
          </p>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelected(p.id);
                  setCustomPrice(null);
                }}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-2.5 text-right transition",
                  selected === p.id && !customPrice
                    ? "border-brand-600 bg-brand-50/70 ring-2 ring-brand-100"
                    : "border-sand-200 hover:border-brand-200",
                )}
              >
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-sand-100">
                  {p.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image} alt="" className="h-full w-full object-cover" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-1 text-[12px] font-bold text-ink">{p.name}</span>
                  <span className="mt-0.5 block text-[11px] text-brand-700 tabular-nums">
                    {formatToman(p.price)}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 flex items-center justify-between text-[12px] font-bold text-ink">
                مبلغ کالا (تومان)
                <span className="text-ink-soft tabular-nums">{formatNumber(price)}</span>
              </span>
              <input
                type="range"
                min={5_000_000}
                max={120_000_000}
                step={1_000_000}
                value={price}
                onChange={(e) => setCustomPrice(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-sand-200 accent-brand-600"
              />
              <span className="mt-1 block text-[10.5px] text-ink-soft">
                از ۵ تا ۱۲۰ میلیون تومان
              </span>
            </label>

            <label className="block">
              <span className="mb-1.5 flex items-center justify-between text-[12px] font-bold text-ink">
                پیش‌پرداخت
                <span className="text-ink-soft">{formatNumber(downPercent)}٪</span>
              </span>
              <input
                type="range"
                min={30}
                max={70}
                step={5}
                value={downPercent}
                onChange={(e) => setDownPercent(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-sand-200 accent-accent-500"
              />
              <span className="mt-1 block text-[10.5px] text-ink-soft">
                حداقل ۳۰ درصد مبلغ کالا
              </span>
            </label>
          </div>

          <div className="mt-5">
            <span className="mb-2 block text-[12px] font-bold text-ink">تعداد اقساط</span>
            <div className="flex flex-wrap gap-2">
              {[6, 12, 18, 24, 30, 36].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonths(m)}
                  className={cn(
                    "h-10 rounded-xl px-4 text-[12.5px] font-bold transition",
                    months === m
                      ? "bg-brand-800 text-sand-50"
                      : "bg-sand-100 text-ink-soft hover:bg-sand-200",
                  )}
                >
                  {formatNumber(m)} ماهه
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-brand-950 p-5 text-sand-200 md:p-7">
          <p className="text-[12px] text-sand-300">قسط ماهانه شما</p>
          <p className="mt-1 text-3xl font-black text-accent-300 tabular-nums">
            {formatToman(plan.monthly)}
          </p>
          <p className="mt-1 text-[11.5px] text-sand-400">
            برای {formatNumber(months)} ماه با کارمزد سالانه ۲۳٪
          </p>

          <dl className="mt-5 space-y-2.5 border-t border-white/10 pt-5 text-[12.5px]">
            <div className="flex justify-between">
              <dt className="text-sand-400">پیش‌پرداخت نقدی</dt>
              <dd className="font-bold tabular-nums">{formatToman(plan.down)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sand-400">مبلغ تسهیلات</dt>
              <dd className="font-bold tabular-nums">{formatToman(plan.financed)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sand-400">مجموع کارمزد</dt>
              <dd className="font-bold tabular-nums">{formatToman(plan.interest)}</dd>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-3">
              <dt className="font-bold text-sand-50">مبلغ کل پرداختی</dt>
              <dd className="text-[15px] font-black text-accent-200 tabular-nums">
                {formatToman(plan.totalPay)}
              </dd>
            </div>
          </dl>

          {product && (
            <button
              type="button"
              onClick={() => addToCart(product, 1, product.stock)}
              className="btn btn-accent mt-5 h-11 w-full gap-2 text-[13px]"
            >
              <CartIcon className="h-4 w-4" />
              افزودن {product.brand} به سبد
            </button>
          )}
          <Link
            href="/products?min=10000000"
            className="btn mt-2 h-11 w-full border border-white/15 bg-white/8 text-[12.5px] text-sand-50 hover:bg-white/14"
          >
            کالاهای واجد شرایط اقساط
          </Link>
        </div>
      </div>
    </section>
  );
}
