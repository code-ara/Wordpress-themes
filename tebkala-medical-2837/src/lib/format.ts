export function toPersianDigits(input: string | number): string {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(input).replace(/\d/g, (d) => persianDigits[Number(d)]);
}

export function formatToman(amount: number): string {
  const formatted = new Intl.NumberFormat("fa-IR").format(Math.round(amount));
  return `${formatted} تومان`;
}

export function formatNumberFa(num: number): string {
  return new Intl.NumberFormat("fa-IR").format(num);
}

export function calcDiscountPercent(price: number, salePrice: number | null): number {
  if (!salePrice || salePrice >= price || price <= 0) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

export function formatDateFa(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export const ORDER_STATUS_MAP: Record<
  string,
  { label: string; color: string; bg: string; step: number }
> = {
  pending: {
    label: "در انتظار تایید",
    color: "text-amber-700",
    bg: "bg-amber-50 border-amber-200",
    step: 0,
  },
  processing: {
    label: "در حال آماده‌سازی و بسته‌بندی",
    color: "text-sky-700",
    bg: "bg-sky-50 border-sky-200",
    step: 1,
  },
  shipped: {
    label: "تحویل به پست / پیک ارسال",
    color: "text-teal-700",
    bg: "bg-teal-50 border-teal-200",
    step: 2,
  },
  delivered: {
    label: "تحویل شده به مشتری",
    color: "text-emerald-700",
    bg: "bg-emerald-50 border-emerald-200",
    step: 3,
  },
  cancelled: {
    label: "لغو شده",
    color: "text-red-700",
    bg: "bg-red-50 border-red-200",
    step: -1,
  },
};

export function slugify(text: string): string {
  const cleaned = text
    .toLowerCase()
    .trim()
    .replace(/[^\w\u0600-\u06FF\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return cleaned || `item-${Date.now()}`;
}
