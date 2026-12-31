export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

export function asset(path: string): string {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return path;
  return `${BASE_PATH}${path}`;
}

const faNumber = new Intl.NumberFormat("fa-IR");

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function formatNumber(value: number): string {
  return faNumber.format(Math.round(value));
}

export function formatPrice(value: number): string {
  return `${formatNumber(value)} تومان`;
}

export function toFaDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

export function toEnDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
}

export function normalizePhone(value: string): string {
  return toEnDigits(value)
    .replace(/[\s-]/g, "")
    .replace(/^\+98/, "0")
    .replace(/^0098/, "0");
}

export function formatDate(value: Date | string, withTime = false): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

export function discountPercent(price: number, salePrice: number | null): number {
  if (!salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

export function effectivePrice(p: { price: number; salePrice: number | null }): number {
  return p.salePrice != null && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price;
}

export const ORDER_OFFSET = 1000;

export function orderNumber(id: number): string {
  return String(ORDER_OFFSET + id);
}

export function parseOrderNumber(value: string | null | undefined): number | null {
  if (!value) return null;
  const n = Number(toEnDigits(String(value)).replace(/[^0-9]/g, ""));
  if (!Number.isFinite(n) || n <= ORDER_OFFSET) return null;
  return n - ORDER_OFFSET;
}

export function slugify(value: string): string {
  return toEnDigits(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
