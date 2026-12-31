const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toFa(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/** ۲۸٬۹۰۰٬۰۰۰ */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return toFa(0);
  return toFa(Math.round(value).toLocaleString("en-US")).replace(/,/g, "٬");
}

/** ۲۸٬۹۰۰٬۰۰۰ تومان */
export function formatToman(value: number): string {
  return `${formatNumber(value)} تومان`;
}

/** ۲۸.۹ میلیون تومان */
export function formatCompactToman(value: number): string {
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    const text = toFa(
      millions.toLocaleString("en-US", { maximumFractionDigits: 1 }),
    ).replace(/,/g, "٫");
    return `${text} میلیون تومان`;
  }
  return formatToman(value);
}

export function discountPercent(price: number, oldPrice?: number | null): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function formatDate(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  } catch {
    return toFa(date.toLocaleDateString("en-US"));
  }
}

export function formatDateTime(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return toFa(date.toLocaleString("en-US"));
  }
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function installmentPlan(price: number, months: number) {
  const withInterest = price * (1 + 0.023 * months);
  return Math.round(withInterest / months / 10000) * 10000;
}

export const SHIPPING_FLAT = 290000;
export const FREE_SHIPPING_THRESHOLD = 20_000_000;
export const INSTALLATION_FEE = 450000;

export function shippingCost(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FLAT;
}

export const ORDER_STATUS: Record<string, { label: string; tone: string }> = {
  pending: { label: "در انتظار پرداخت", tone: "bg-amber-100 text-amber-800" },
  processing: { label: "در حال پردازش", tone: "bg-sky-100 text-sky-800" },
  shipped: { label: "ارسال شده", tone: "bg-indigo-100 text-indigo-800" },
  delivered: { label: "تحویل شده", tone: "bg-emerald-100 text-emerald-800" },
  cancelled: { label: "لغو شده", tone: "bg-rose-100 text-rose-800" },
};

export const PAYMENT_METHODS: Record<string, string> = {
  online: "پرداخت اینترنتی",
  installment: "خرید اقساطی",
  cod: "پرداخت در محل",
};
