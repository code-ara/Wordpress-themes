/**
 * حالت استاتیک (GitHub Pages) در برابر حالت فول‌استک:
 *  - فول‌استک: بدون basePath، با API و PostgreSQL.
 *  - استاتیک: NEXT_PUBLIC_STATIC_EXPORT=1 و NEXT_PUBLIC_BASE_PATH=/Wordpress-themes/rojan-beauty-shop
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
