"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { Overlay } from "@/components/overlay";
import { formatNumber } from "@/lib/utils";
import { FREE_SHIPPING_AT, SHIPPING_FEE, type CartLine, type CheckoutDetails, type OrderReceipt } from "@/lib/types";

export function CartDrawer({ items, busy, loading, onClose, onContinue, onUpdate, onCheckout }: {
  items: CartLine[];
  busy: boolean;
  loading: boolean;
  onClose: () => void;
  onContinue: () => void;
  onUpdate: (id: number, quantity: number) => Promise<void>;
  onCheckout: (details: CheckoutDetails) => Promise<OrderReceipt>;
}) {
  const [step, setStep] = useState<"cart" | "checkout" | "success">("cart");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_AT || !items.length ? 0 : SHIPPING_FEE;
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const details: CheckoutDetails = { name: String(data.get("name") || ""), phone: String(data.get("phone") || ""), city: String(data.get("city") || ""), address: String(data.get("address") || ""), postalCode: String(data.get("postalCode") || "") };
    try { const order = await onCheckout(details); setReceipt(order); setStep("success"); } catch (err) { setError(err instanceof Error ? err.message : "ثبت سفارش انجام نشد."); }
  }

  return <Overlay title={step === "checkout" ? "تکمیل سفارش" : "سبد خرید تو"} onClose={onClose} drawer className="cart-drawer">
    <div className="drawer-heading"><span className="eyebrow">A LITTLE SOMETHING FOR YOU</span><h2>{step === "success" ? "یک انتخابِ دوست‌داشتنی" : step === "checkout" ? "آخرین قدم تا لونا" : "سبد خرید تو"}{step === "cart" && totalCount > 0 && <span className="count-pill">{formatNumber(totalCount)}</span>}</h2></div>
    {loading && <div className="empty-state"><Icon name="loader" size={32} className="spin" /><p>در حال آماده‌کردن سبد خرید...</p></div>}
    {!loading && step === "success" && receipt && <div className="order-success"><div className="success-icon"><Icon name="check" size={32} /></div><h3>سفارشت با عشق ثبت شد.</h3><p>از اینکه لونا را انتخاب کردی ممنونیم.<br />سفارشت طی ۲ تا ۵ روز کاری به دستت می‌رسد.</p><div className="receipt-box"><span>کد پیگیری سفارش</span><strong dir="ltr">{receipt.code}</strong><small>این کد را برای پیگیری سفارش نگه دار.</small><div className="receipt-total"><span>مبلغ قابل پرداخت در محل</span><b>{formatNumber(receipt.total)} تومان</b></div></div><div className="order-status"><span className="status-dot" />در حال آماده‌سازی</div><button className="button button-primary full-width" onClick={onContinue}>بازگشت به فروشگاه<Icon name="arrow-left" size={18} /></button></div>}
    {!loading && step === "cart" && !items.length && <div className="empty-state"><div className="empty-icon"><Icon name="bag" size={43} /></div><h3>جای یک انتخاب زیبا خالی‌ست.</h3><p>تازه‌های لونا منتظرند تا بخشی از داستان تو باشند.</p><button className="button button-primary" onClick={onContinue}>کشف تازه‌های لونا<Icon name="arrow-left" size={18} /></button></div>}
    {!loading && step === "cart" && items.length > 0 && <>
      <div className="shipping-progress"><p><Icon name="truck" size={19} />{subtotal >= FREE_SHIPPING_AT ? "ارسال سفارش تو مهمان لوناست!" : <><strong>{formatNumber(FREE_SHIPPING_AT - subtotal)} تومان</strong> تا ارسال رایگان</>}</p><div className="progress-track"><span style={{ width: `${Math.min(100, subtotal / FREE_SHIPPING_AT * 100)}%` }} /></div></div>
      <div className="cart-items">{items.map((item) => <article className="cart-item" key={item.id}><div className="cart-item-image"><Image src={item.product.image} alt={item.product.name} fill sizes="90px" /></div><div className="cart-item-details"><div className="cart-item-title"><h3>{item.product.name}</h3><button className="icon-button" onClick={() => void onUpdate(item.id, 0)} disabled={busy} aria-label={`حذف ${item.product.name}`}><Icon name="x" size={17} /></button></div><p>{item.product.colors.find((color) => color.hex === item.color)?.name} <span> / </span> سایز {item.size}</p><strong>{formatNumber(item.product.price)} <small>تومان</small></strong><div className="quantity-control small"><button disabled={busy} onClick={() => void onUpdate(item.id, item.quantity - 1)} aria-label={`کاهش تعداد ${item.product.name}`}><Icon name="minus" size={13} /></button><span>{formatNumber(item.quantity)}</span><button disabled={busy || item.quantity >= Math.min(10, item.product.stock)} onClick={() => void onUpdate(item.id, item.quantity + 1)} aria-label={`افزایش تعداد ${item.product.name}`}><Icon name="plus" size={13} /></button></div></div></article>)}</div>
      <div className="cart-summary"><div><span>جمع سبد خرید</span><span>{formatNumber(subtotal)} تومان</span></div><div><span>هزینه ارسال</span><span className={shipping === 0 ? "olive-text" : ""}>{shipping === 0 ? "رایگان" : `${formatNumber(shipping)} تومان`}</span></div><div className="grand-total"><strong>مبلغ نهایی</strong><strong>{formatNumber(subtotal + shipping)} <small>تومان</small></strong></div><button className="button button-primary full-width" onClick={() => setStep("checkout")} disabled={busy}>ادامه و تکمیل سفارش<Icon name="arrow-left" size={19} /></button><button className="continue-shopping" onClick={onContinue}>ادامه خرید</button><p className="secure-note"><Icon name="shield" size={15} />خرید با خیال راحت، پرداخت در محل</p></div>
    </>}
    {!loading && step === "checkout" && <div className="checkout-content"><button className="text-button checkout-back" onClick={() => setStep("cart")} disabled={busy}><Icon name="arrow-right" size={16} />بازگشت به سبد خرید</button><p className="muted">اطلاعاتت فقط برای ارسال و پیگیری سفارش استفاده می‌شود.</p><form className="checkout-form" onSubmit={checkout}><label htmlFor="checkout-name">نام و نام خانوادگی<input id="checkout-name" name="name" autoComplete="name" placeholder="نام کامل گیرنده" required minLength={3} maxLength={80} /></label><label htmlFor="checkout-phone">شماره موبایل<input id="checkout-phone" name="phone" autoComplete="tel" type="tel" inputMode="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" required pattern="[0-9۰-۹٠-٩]{11}" maxLength={11} dir="ltr" /></label><div className="form-two-columns"><label htmlFor="checkout-city">شهر<input id="checkout-city" name="city" autoComplete="address-level2" placeholder="مثلاً تهران" required minLength={2} maxLength={80} /></label><label htmlFor="checkout-postal">کد پستی<input id="checkout-postal" name="postalCode" autoComplete="postal-code" inputMode="numeric" placeholder="۱۰ رقم" required pattern="[0-9۰-۹٠-٩]{10}" maxLength={10} /></label></div><label htmlFor="checkout-address">نشانی کامل<textarea id="checkout-address" name="address" autoComplete="street-address" placeholder="خیابان، کوچه، پلاک و واحد" required minLength={10} maxLength={500} rows={3} /></label><div className="payment-option"><Icon name="credit-card" size={24} /><div><strong>پرداخت در محل</strong><p>هزینه سفارش را هنگام دریافت بسته پرداخت می‌کنی.</p></div><Icon name="check" size={19} /></div><div className="checkout-total"><span>مبلغ نهایی ({formatNumber(totalCount)} کالا)</span><strong>{formatNumber(subtotal + shipping)} تومان</strong></div>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-primary full-width" type="submit" disabled={busy}>{busy ? <><Icon name="loader" className="spin" size={18} />در حال ثبت سفارش...</> : <>ثبت سفارش و پرداخت در محل<Icon name="check" size={19} /></>}</button><p className="secure-note">با ثبت سفارش، شرایط ارسال و تعویض لونا را می‌پذیری.</p></form></div>}
  </Overlay>;
}
