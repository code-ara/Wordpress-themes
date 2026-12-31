import { INSTALLATION_FEE, shippingCost } from "@/lib/format";

export type PricedLine = { price: number; qty: number };

export type Totals = {
  subtotal: number;
  discount: number;
  shipping: number;
  installation: number;
  total: number;
  itemCount: number;
};

export function computeTotals(
  lines: PricedLine[],
  options: { discount?: number; installation?: boolean } = {},
): Totals {
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const discount = Math.max(0, Math.min(options.discount ?? 0, subtotal));
  const shipping = subtotal === 0 ? 0 : shippingCost(subtotal - discount);
  const installation = options.installation ? INSTALLATION_FEE : 0;
  const itemCount = lines.reduce((sum, l) => sum + l.qty, 0);
  return {
    subtotal,
    discount,
    shipping,
    installation,
    total: subtotal - discount + shipping + installation,
    itemCount,
  };
}

export function couponDiscount(
  coupon: { percent: number; maxDiscount: number; minSubtotal: number },
  subtotal: number,
): number {
  if (subtotal < coupon.minSubtotal) return 0;
  return Math.min(Math.round((subtotal * coupon.percent) / 100), coupon.maxDiscount);
}

export function orderCode(): string {
  const n = Math.floor(100000 + Math.random() * 899999);
  return `BRQ-${n}`;
}
