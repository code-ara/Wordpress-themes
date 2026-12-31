/** Convert a number to Persian digits with thousand separators: ۵۸٬۴۰۰٬۰۰۰ */
export const faNum = (n: number): string => n.toLocaleString("fa-IR");

/** Persian decimal number, e.g. ۷٫۸۲ */
export const faDec = (n: number, digits = 2): string =>
  n.toLocaleString("fa-IR", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Discount percent between old and new price */
export const discountPercent = (price: number, oldPrice: number): number =>
  Math.round(((oldPrice - price) / oldPrice) * 100);
