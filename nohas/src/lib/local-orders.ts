import type { OrderView } from "@/lib/queries";

const ORDERS_KEY = "nohas_orders_v1";
const LAST_ORDER_KEY = "nohas_last_order";

export function saveLocalOrder(order: OrderView): void {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, OrderView>) : {};
    map[order.orderNumber] = order;
    localStorage.setItem(ORDERS_KEY, JSON.stringify(map));
  } catch {}
  try {
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
  } catch {}
}

export function getLocalOrder(orderNumber: string): OrderView | null {
  const wanted = orderNumber.trim().toUpperCase();
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (raw) {
      const map = JSON.parse(raw) as Record<string, OrderView>;
      const hit =
        map[wanted] ??
        Object.values(map).find((o) => o.orderNumber.toUpperCase() === wanted);
      if (hit) return hit;
    }
  } catch {}
  try {
    const last = sessionStorage.getItem(LAST_ORDER_KEY);
    if (last) {
      const o = JSON.parse(last) as OrderView;
      if (o.orderNumber?.toUpperCase() === wanted) return o;
    }
  } catch {}
  return null;
}

export function makeOrderNumber(): { orderNumber: string; trackingCode: string } {
  const randDigits = String(Math.floor(10000 + Math.random() * 89999));
  const tracking = `7264${String(Math.floor(1000000000000000 + Math.random() * 8999999999999999))}`;
  return { orderNumber: `NH-${randDigits}`, trackingCode: tracking };
}
