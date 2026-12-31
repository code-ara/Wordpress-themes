const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Latin digits → Persian digits. Deterministic, safe for server and client. */
export function toFa(input: string | number): string {
  return String(input).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** Persian / Arabic-Indic digits → Latin digits (for parsing user input). */
export function toEn(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

/** 12500000 → ۱۲٬۵۰۰٬۰۰۰ */
export function formatNumber(value: number): string {
  const grouped = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "٬");
  return toFa(grouped);
}

export function formatPrice(value: number): string {
  return `${formatNumber(value)} تومان`;
}

export function discountPercent(price: number, salePrice: number | null): number {
  if (!salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

export function effectivePrice(p: { price: number; salePrice: number | null }): number {
  return p.salePrice && p.salePrice < p.price ? p.salePrice : p.price;
}

const dateFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "Asia/Tehran",
});

const timeFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Tehran",
});

/** Server-side only (uses the Tehran time zone). */
export function formatDate(date: Date): string {
  return dateFmt.format(date);
}

export function formatDateTime(date: Date): string {
  return `${dateFmt.format(date)}، ساعت ${timeFmt.format(date)}`;
}

/** e.g. «پاییز ۱۴۰۵» for the collection label. */
export function persianSeasonLabel(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    year: "numeric",
    month: "numeric",
    timeZone: "Asia/Tehran",
  }).formatToParts(date);
  const month = Number(parts.find((p) => p.type === "month")?.value ?? 1);
  const yearRaw = parts.find((p) => p.type === "year" || (p.type as string) === "relatedYear")?.value;
  const year = Number(yearRaw ?? 1405);
  const season = month <= 3 ? "بهار" : month <= 6 ? "تابستان" : month <= 9 ? "پاییز" : "زمستان";
  return `${season} ${toFa(year)}`;
}

export function normalizePhone(input: string): string {
  let digits = toEn(input).replace(/[^\d+]/g, "");
  if (digits.startsWith("+98")) digits = `0${digits.slice(3)}`;
  else if (digits.startsWith("0098")) digits = `0${digits.slice(4)}`;
  else if (digits.startsWith("98") && digits.length === 12) digits = `0${digits.slice(2)}`;
  return digits;
}

export function isValidMobile(phone: string): boolean {
  return /^09\d{9}$/.test(phone);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}
