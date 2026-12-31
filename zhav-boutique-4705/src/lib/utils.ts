export const FREE_SHIPPING_THRESHOLD = 2_000_000;
export const SHIPPING_COST = 89_000;
export const SHOP_NAME = "بوتیک ژاو";
export const SHOP_PHONE = "۰۲۱–۹۱۰۰۲۲۳۳";

const faDigits = "۰۱۲۳۴۵۶۷۸۹";

/** Format a number with Persian digits and thousands separators. */
export function faNum(n: number): string {
  return new Intl.NumberFormat("fa-IR").format(n);
}

/** Format a price in Toman (Persian digits, no unit). */
export function toman(n: number): string {
  return faNum(n);
}

export function pad2(n: number): string {
  return faNum(n).padStart(2, "۰");
}

export function discountPercent(price: number, salePrice: number): number {
  return Math.round(((price - salePrice) / price) * 100);
}

export function shippingFor(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
}

/** Convert Persian / Arabic digits to Latin digits (for user input). */
export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function toFaDigits(value: string): string {
  return value.replace(/\d/g, (d) => faDigits[Number(d)]);
}

export function isValidPhone(value: string): boolean {
  return /^09\d{9}$/.test(normalizeDigits(value.trim()));
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function effectivePrice(p: { price: number; salePrice: number | null }): number {
  return p.salePrice ?? p.price;
}