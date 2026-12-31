const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toEnDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function faNum(value: number | string, withGrouping = false): string {
  if (typeof value === "string" && !withGrouping) {
    return value.replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
  }
  const n = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(n)) return "۰";
  const formatted = withGrouping
    ? n.toLocaleString("en-US")
    : String(Math.round(n * 10) / 10);
  return formatted
    .replace(/,/g, "٬")
    .replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function faDecimal(value: number): string {
  return value
    .toFixed(1)
    .replace(".", "٫")
    .replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function priceFa(amount: number): string {
  return faNum(amount, true);
}

export function toman(amount: number): string {
  return `${priceFa(amount)} تومان`;
}

export function discountPercent(price: number, oldPrice?: number | null): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export const FREE_SHIPPING_THRESHOLD = 3_500_000;
export const BASE_SHIPPING_COST = 185_000;
export const EXPRESS_SHIPPING_COST = 290_000;

export const COUPONS: Record<
  string,
  { percent: number; label: string }
> = {
  NOHAS10: { percent: 10, label: "کد خوش‌آمدگویی نُحاس (۱۰٪)" },
  SOFREH15: { percent: 15, label: "کد شبِ مهمان (۱۵٪)" },
};

export function formatJalaliDate(input: string | Date): string {
  try {
    const d = typeof input === "string" ? new Date(input) : input;
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(d);
  } catch {
    return "بهمن ۱۴۰۴";
  }
}
