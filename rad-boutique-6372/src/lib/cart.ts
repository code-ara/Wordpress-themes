"use client";

import { useSyncExternalStore } from "react";
import { MAX_QTY_PER_ITEM } from "@/lib/shop-config";

export type CartItem = {
  key: string;
  productId: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  size: string;
  color: string;
  qty: number;
  maxQty: number;
};

export type CartCoupon = { code: string; percent: number };

type CartState = {
  items: CartItem[];
  coupon: CartCoupon | null;
  open: boolean;
  notice: string | null;
};

export type FreshProduct = {
  id: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  stock: number;
};

const STORAGE_KEY = "rad-cart-v1";
const EMPTY: CartState = { items: [], coupon: null, open: false, notice: null };

let state: CartState = EMPTY;
let loaded = false;
let storageBound = false;
const listeners = new Set<() => void>();

function readStorage(): Pick<CartState, "items" | "coupon"> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { items: [], coupon: null };
    const parsed = JSON.parse(raw) as Partial<CartState>;
    const items = Array.isArray(parsed.items)
      ? parsed.items.filter(
          (i): i is CartItem =>
            !!i &&
            typeof i.key === "string" &&
            typeof i.productId === "number" &&
            typeof i.price === "number" &&
            typeof i.qty === "number" &&
            i.qty > 0,
        )
      : [];
    const coupon =
      parsed.coupon && typeof parsed.coupon.code === "string" && typeof parsed.coupon.percent === "number"
        ? parsed.coupon
        : null;
    return { items, coupon };
  } catch {
    return { items: [], coupon: null };
  }
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  state = { ...state, ...readStorage() };
}

function emit() {
  listeners.forEach((l) => l());
}

function commit(next: CartState, persist = true) {
  state = next;
  if (persist) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: next.items, coupon: next.coupon }));
    } catch {
      /* storage unavailable: the cart still works for this tab */
    }
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!storageBound) {
    storageBound = true;
    window.addEventListener("storage", (e) => {
      if (e.key !== STORAGE_KEY) return;
      state = { ...state, ...readStorage() };
      emit();
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): CartState {
  ensureLoaded();
  return state;
}

function getServerSnapshot(): CartState {
  return EMPTY;
}

export function useCart() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const count = s.items.reduce((n, i) => n + i.qty, 0);
  const subtotal = s.items.reduce((n, i) => n + i.qty * i.price, 0);
  const discount = s.coupon ? Math.floor((subtotal * s.coupon.percent) / 100) : 0;
  return { ...s, count, subtotal, discount };
}

const noopSubscribe = () => () => {};

/** False during SSR/hydration, true afterwards. Avoids flashing an "empty cart". */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export const cart = {
  getItems(): CartItem[] {
    ensureLoaded();
    return state.items;
  },
  add(item: Omit<CartItem, "key" | "qty">, qty: number) {
    ensureLoaded();
    const key = `${item.productId}__${item.size}__${item.color}`;
    const max = Math.max(1, Math.min(item.maxQty, MAX_QTY_PER_ITEM));
    const existing = state.items.find((i) => i.key === key);
    const items = existing
      ? state.items.map((i) =>
          i.key === key ? { ...i, ...item, key, maxQty: max, qty: Math.min(i.qty + qty, max) } : i,
        )
      : [...state.items, { ...item, key, maxQty: max, qty: Math.min(Math.max(qty, 1), max) }];
    commit({ ...state, items, open: true });
  },
  setQty(key: string, qty: number) {
    ensureLoaded();
    const items = state.items.map((i) =>
      i.key === key ? { ...i, qty: Math.min(Math.max(1, qty), Math.max(1, i.maxQty)) } : i,
    );
    commit({ ...state, items });
  },
  remove(key: string) {
    ensureLoaded();
    const items = state.items.filter((i) => i.key !== key);
    commit({ ...state, items, coupon: items.length ? state.coupon : null });
  },
  clear() {
    commit({ ...state, items: [], coupon: null, notice: null });
  },
  setCoupon(coupon: CartCoupon | null) {
    ensureLoaded();
    commit({ ...state, coupon });
  },
  open() {
    commit({ ...state, open: true }, false);
  },
  close() {
    if (state.open) commit({ ...state, open: false }, false);
  },
  dismissNotice() {
    if (state.notice) commit({ ...state, notice: null }, false);
  },
  /** Reconcile stored items with live catalogue data (price, stock, availability). */
  sync(fresh: FreshProduct[]) {
    ensureLoaded();
    const byId = new Map(fresh.map((p) => [p.id, p]));
    const removed: string[] = [];
    let changed = false;
    const items: CartItem[] = [];
    for (const item of state.items) {
      const live = byId.get(item.productId);
      if (!live || live.stock <= 0) {
        if (!removed.includes(item.name)) removed.push(item.name);
        changed = true;
        continue;
      }
      const maxQty = Math.min(live.stock, MAX_QTY_PER_ITEM);
      const next: CartItem = {
        ...item,
        name: live.name,
        slug: live.slug,
        image: live.image,
        price: live.price,
        maxQty,
        qty: Math.min(item.qty, maxQty),
      };
      if (
        next.price !== item.price ||
        next.qty !== item.qty ||
        next.maxQty !== item.maxQty ||
        next.name !== item.name ||
        next.image !== item.image ||
        next.slug !== item.slug
      ) {
        changed = true;
      }
      items.push(next);
    }
    if (!changed) return;
    const notice = removed.length
      ? `${removed.map((n) => `«${n}»`).join("، ")} دیگر موجود نیست و از سبد شما برداشته شد.`
      : state.notice;
    commit({ ...state, items, coupon: items.length ? state.coupon : null, notice });
  },
};
