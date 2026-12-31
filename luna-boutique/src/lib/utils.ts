export const formatNumber = (value: number) => new Intl.NumberFormat("fa-IR").format(value);

export function normalizeDigits(value: string): string {
  return value.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

export function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/‌/g, " ");
}

export async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  let data;
  try { data = await response.json(); } catch { throw new Error("ارتباط با فروشگاه برقرار نشد. دوباره تلاش کن."); }
  if (!response.ok) throw new Error(data.error || "مشکلی پیش آمد. لطفاً دوباره تلاش کن.");
  return data as T;
}
