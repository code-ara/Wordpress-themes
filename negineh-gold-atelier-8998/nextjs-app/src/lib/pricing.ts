import type { Product } from "@/db/schema";

export type RateLike = {
  gram18: number;
  gram21: number;
  gram24: number;
};

export const FALLBACK_RATE: RateLike = {
  gram18: 4_950_000,
  gram21: 5_775_000,
  gram24: 6_600_000,
};

export function gramRate(karat: number, rate: RateLike) {
  if (karat >= 24) return rate.gram24;
  if (karat === 21) return rate.gram21;
  if (karat === 18) return rate.gram18;
  return Math.round((rate.gram18 * karat) / 18);
}

export type PriceBreakdown = {
  weight: number;
  karat: number;
  wagePercent: number;
  perGram: number;
  goldValue: number;
  wage: number;
  stone: number;
  making: number;
  tax: number;
  total: number;
};

export type PriceProduct = Pick<
  Product,
  "karat" | "weight" | "wagePercent" | "stonePrice" | "makingFee"
>;

export function priceBreakdown(product: PriceProduct, rate: RateLike): PriceBreakdown {
  const weight = Number(product.weight);
  const karat = Number(product.karat);
  const wagePercent = Number(product.wagePercent);
  const perGram = gramRate(karat, rate);
  const goldValue = weight * perGram;
  const wage = (goldValue * wagePercent) / 100;
  const stone = Number(product.stonePrice ?? 0);
  const making = Number(product.makingFee ?? 0);
  const tax = (wage + making) * 0.09;
  const total = Math.round((goldValue + wage + stone + making + tax) / 1000) * 1000;
  return {
    weight,
    karat,
    wagePercent,
    perGram,
    goldValue,
    wage,
    stone,
    making,
    tax,
    total,
  };
}

export function productPrice(product: PriceProduct, rate: RateLike) {
  return priceBreakdown(product, rate).total;
}

export const SHIPPING_FLAT = 180_000;
export const FREE_SHIPPING_THRESHOLD = 80_000_000;

export function shippingFor(subtotal: number) {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
}

export const ORDER_STATUSES = [
  "در انتظار پرداخت",
  "در حال پردازش",
  "ارسال شده",
  "تحویل داده شده",
  "لغو شده",
] as const;

export function statusColor(status: string) {
  switch (status) {
    case "در انتظار پرداخت":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "در حال پردازش":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "ارسال شده":
      return "bg-indigo-100 text-indigo-800 border-indigo-200";
    case "تحویل داده شده":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    default:
      return "bg-rose-100 text-rose-800 border-rose-200";
  }
}
