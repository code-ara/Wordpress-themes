"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { apiRequest, formatNumber } from "@/lib/utils";
import { IS_STATIC } from "@/lib/paths";
import { findStaticOrder } from "@/lib/local-shop";
import type { OrderReceipt } from "@/lib/types";

export function OrderTracking() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<OrderReceipt | null>(null);

  async function track(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setError(""); setOrder(null);
    try {
      if (IS_STATIC) {
        const found = findStaticOrder(String(data.get("code")), String(data.get("phone")));
        if (!found) throw new Error("سفارشی با این اطلاعات در این مرورگر پیدا نشد. کد سفارش و شماره موبایل را بررسی کن.");
        setOrder(found);
      } else {
        const result = await apiRequest<{ order: OrderReceipt }>(`/api/orders?${new URLSearchParams({ code: String(data.get("code")), phone: String(data.get("phone")) })}`);
        setOrder(result.order);
      }
    } catch (err) { setError(err instanceof Error ? err.message : "پیگیری سفارش انجام نشد."); } finally { setBusy(false); }
  }

  return <div className="tracking-content"><span className="eyebrow">از لونا تا کمد تو</span><h2>پیگیری سفارش</h2><p className="muted">کد سفارش و شماره موبایلی را وارد کن که هنگام خرید ثبت کردی.</p><form className="checkout-form" onSubmit={track}><label htmlFor="track-code">کد سفارش<input id="track-code" name="code" placeholder="LN-XXXXXXXXXX" autoCapitalize="characters" dir="ltr" required maxLength={20} data-autofocus /></label><label htmlFor="track-phone">شماره موبایل<input id="track-phone" name="phone" placeholder="۰۹۱۲۳۴۵۶۷۸۹" dir="ltr" inputMode="tel" required pattern="[0-9۰-۹٠-٩]{11}" maxLength={11} /></label><button type="submit" className="button button-primary full-width" disabled={busy}>{busy ? <Icon name="loader" className="spin" size={19} /> : <Icon name="package" size={19} />}{busy ? "در حال بررسی..." : "مشاهده وضعیت سفارش"}</button></form>{error && <p className="form-error" role="alert">{error}</p>}{order && <div className="tracking-result"><div className="order-status"><span className="status-dot" />{order.status === "processing" ? "در حال آماده‌سازی" : order.status === "shipped" ? "تحویل به پست" : order.status === "delivered" ? "تحویل داده شده" : "در حال بررسی"}</div><p>شماره سفارش <b dir="ltr">{order.code}</b></p><p>تاریخ ثبت: {new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(new Date(order.createdAt))}</p>{order.items.map((item, index) => <div className="tracking-item" key={`${item.productId}-${index}`}><span>{item.name} × {formatNumber(item.quantity)}</span><span>{formatNumber(item.price * item.quantity)} تومان</span></div>)}<div className="tracking-item"><strong>مبلغ کل</strong><strong>{formatNumber(order.total)} تومان</strong></div><small>زمان معمول دریافت: ۲ تا ۵ روز کاری پس از ثبت سفارش.</small></div>}</div>;
}
