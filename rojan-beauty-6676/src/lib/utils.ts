/** ساخت آدرس بهینه‌شده از تصاویر پکسلز */
export function px(id: number, w = 900, h = 900): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;
}

const faNum = new Intl.NumberFormat("fa-IR");

export function formatNumber(value: number): string {
  return faNum.format(value);
}

export function formatToman(value: number): string {
  return `${faNum.format(Math.round(value))} تومان`;
}

export function formatPrice(value: number): string {
  return faNum.format(Math.round(value));
}

export function discountPercent(price: number, oldPrice?: number | null): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function averageRating(ratingSum: number, reviewCount: number): number {
  if (!reviewCount) return 0;
  return Math.round((ratingSum / reviewCount) * 10) / 10;
}

export function relativeDate(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  const diff = Date.now() - date.getTime();
  const days = Math.floor(diff / 86400000);
  if (days <= 0) return "امروز";
  if (days === 1) return "دیروز";
  if (days < 7) return `${faNum.format(days)} روز پیش`;
  if (days < 31) return `${faNum.format(Math.floor(days / 7))} هفته پیش`;
  if (days < 365) return `${faNum.format(Math.floor(days / 30))} ماه پیش`;
  return date.toLocaleDateString("fa-IR");
}

export function gregorianToJalali(date: Date): string {
  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  } catch {
    return date.toLocaleDateString("fa-IR");
  }
}

export function orderStatusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: "در انتظار پرداخت",
    processing: "در حال پردازش",
    shipped: "ارسال شده",
    delivered: "تحویل شده",
    cancelled: "لغو شده",
  };
  return map[status] ?? status;
}

export function orderStatusStyle(status: string): string {
  const map: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    processing: "bg-sky-50 text-sky-700 ring-sky-200",
    shipped: "bg-violet-50 text-violet-700 ring-violet-200",
    delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
  };
  return map[status] ?? "bg-stone-100 text-stone-700 ring-stone-200";
}

export const provinces = [
  "تهران",
  "البرز",
  "اصفهان",
  "فارس",
  "خراسان رضوی",
  "آذربایجان شرقی",
  "آذربایجان غربی",
  "مازندران",
  "گیلان",
  "قم",
  "کرمان",
  "خوزستان",
  "یزد",
  "همدان",
  "کردستان",
  "گلستان",
  "سیستان و بلوچستان",
  "هرمزگان",
  "لرستان",
  "مرکزی",
];

export const FREE_SHIPPING_THRESHOLD = 1500000;
export const SHIPPING_COST = 69000;
