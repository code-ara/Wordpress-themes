const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toFa(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

export function formatPrice(n: number): string {
  if (!n && n !== 0) return "";
  const grouped = Math.round(n).toLocaleString("en-US").replace(/,/g, "٬");
  return `${toFa(grouped)} تومان`;
}

export function formatNum(n: number | string): string {
  return toFa(Number(n).toLocaleString("en-US").replace(/,/g, "٬"));
}

export function discountPercent(price: number, compare?: number | null): number {
  if (!compare || compare <= price) return 0;
  return Math.round(((compare - price) / compare) * 100);
}

export function timeFa(date?: Date | string): string {
  try {
    const d = typeof date === "string" ? new Date(date) : date ?? new Date();
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(d);
  } catch {
    return "";
  }
}
