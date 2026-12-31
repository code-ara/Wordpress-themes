"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  formatDateFa,
  formatToman,
  ORDER_STATUS_MAP,
  toPersianDigits,
} from "@/lib/format";
import {
  PackageSearch,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  Package,
  Loader2,
  MapPin,
  AlertCircle,
} from "lucide-react";

type TrackedOrder = {
  id: number;
  trackingCode: string;
  customerName: string;
  customerPhone: string;
  province: string;
  city: string;
  address: string;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: {
    id: number;
    productTitle: string;
    productImage: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
};

const STEPS = [
  { key: "pending", label: "ثبت سفارش", icon: Clock },
  { key: "processing", label: "آماده‌سازی و کنترل کیفیت", icon: Package },
  { key: "shipped", label: "تحویل به پست / پیک", icon: Truck },
  { key: "delivered", label: "تحویل به مشتری", icon: CheckCircle2 },
];

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [query, setQuery] = useState(initialCode);
  const [orders, setOrders] = useState<TrackedOrder[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const performLookup = useCallback(async (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(
        `/api/orders?trackingCode=${encodeURIComponent(trimmed)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      performLookup(initialCode);
    }
  }, [initialCode, performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(query);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-sm text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto">
          <PackageSearch className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            پیگیری آنلاین وضعیت سفارش
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            کد رهگیری سفارش (مثلاً{" "}
            <button
              type="button"
              onClick={() => {
                setQuery("TK-1404-8821");
                performLookup("TK-1404-8821");
              }}
              className="font-mono font-bold text-teal-700 underline cursor-pointer"
            >
              TK-1404-8821
            </button>
            ) یا شماره موبایل ثبت شده هنگام خرید را وارد کنید.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="max-w-lg mx-auto flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            dir="ltr"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="TK-1404-8821 or 09123456789"
            className="flex-1 h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-center sm:text-left font-mono outline-none focus:bg-white focus:border-teal-600"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-12 px-6 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>جستجوی سفارش</span>
              </>
            )}
          </button>
        </form>
      </div>

      {searched && !loading && orders.length === 0 && (
        <div className="bg-white rounded-3xl border border-amber-200 p-8 text-center space-y-2">
          <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
          <h3 className="font-bold text-slate-900">سفارشی با این مشخصات یافت نشد</h3>
          <p className="text-sm text-slate-500">
            لطفاً کد رهگیری یا شماره موبایل را مجدداً بررسی کنید. (سفارش نمونه:
            TK-1404-8821)
          </p>
        </div>
      )}

      {orders.map((order) => {
        const statusInfo =
          ORDER_STATUS_MAP[order.status] ?? ORDER_STATUS_MAP.processing;
        return (
          <div
            key={order.id}
            className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs text-slate-500">کد رهگیری سفارش:</div>
                <div
                  dir="ltr"
                  className="text-lg font-mono font-black text-slate-900"
                >
                  {order.trackingCode}
                </div>
              </div>
              <div className="text-xs text-slate-500">
                تاریخ ثبت:{" "}
                <strong className="text-slate-800">
                  {formatDateFa(order.createdAt)}
                </strong>
              </div>
              <span
                className={`px-3.5 py-1.5 rounded-full border text-xs font-bold ${statusInfo.bg} ${statusInfo.color}`}
              >
                {statusInfo.label}
              </span>
            </div>

            {/* Progress Stepper */}
            {order.status !== "cancelled" && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-2">
                {STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const active = idx <= statusInfo.step;
                  return (
                    <div
                      key={step.key}
                      className={`p-3.5 rounded-2xl border text-center space-y-2 ${
                        active
                          ? "bg-teal-50/70 border-teal-200 text-teal-900"
                          : "bg-slate-50 border-slate-100 text-slate-400"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full mx-auto flex items-center justify-center ${
                          active
                            ? "bg-teal-700 text-white"
                            : "bg-slate-200 text-slate-400"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="text-xs font-bold">{step.label}</div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Delivery info */}
            <div className="flex items-start gap-2.5 text-xs text-slate-600 bg-slate-50 rounded-2xl p-4">
              <MapPin className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">{order.customerName}</strong>{" "}
                — {order.province}، {order.city}، {order.address}
              </div>
            </div>

            {/* Items */}
            <div className="space-y-2.5">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 rounded-xl border border-slate-100"
                >
                  <img
                    src={item.productImage}
                    alt={item.productTitle}
                    className="w-12 h-12 rounded-lg object-contain border border-slate-100 p-1 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-slate-800 truncate">
                      {item.productTitle}
                    </div>
                    <div className="text-xs text-slate-500">
                      تعداد: {toPersianDigits(item.quantity)} • قیمت واحد:{" "}
                      {formatToman(item.unitPrice)}
                    </div>
                  </div>
                  <div className="text-sm font-extrabold text-teal-800 shrink-0">
                    {formatToman(item.lineTotal)}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-sm font-bold text-slate-600">
                مبلغ کل فاکتور:
              </span>
              <span className="text-lg font-black text-slate-900">
                {formatToman(order.totalAmount)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-slate-500">
          در حال بارگذاری...
        </div>
      }
    >
      <TrackOrderInner />
    </Suspense>
  );
}
