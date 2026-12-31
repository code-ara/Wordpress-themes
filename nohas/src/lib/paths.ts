/**
 * پشتیبانی دو حالته:
 *  - حالت فول‌استک (پیش‌فرض): بدون basePath، با API و PostgreSQL.
 *  - حالت استاتیک (GitHub Pages): NEXT_PUBLIC_STATIC_EXPORT=1 و basePath
 *    مثل /Wordpress-themes/nohas-kitchen-shop ؛ سفارش‌ها و دیدگاه‌ها در مرورگر ذخیره می‌شوند.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

export function asset(path: string): string {
  if (!path.startsWith("/")) return path;
  return `${BASE_PATH}${path}`;
}

export function apiUrl(path: string): string {
  return `${BASE_PATH}${path}`;
}
