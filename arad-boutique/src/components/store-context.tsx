"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { calcDiscount, type CouponInfo } from "@/lib/constants";
import { IS_STATIC, toFaDigits } from "@/lib/format";

export type CartItem = {
  key: string;
  productId: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  regularPrice: number;
  size: string;
  color: string;
  quantity: number;
  stock: number;
};

export type WishItem = {
  id: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  salePrice: number | null;
};

export type ToastItem = { id: number; message: string; type: "success" | "error" };

type StoreValue = {
  hydrated: boolean;
  items: CartItem[];
  count: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "key" | "quantity">, quantity: number) => boolean;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  syncCart: () => Promise<void>;
  coupon: CouponInfo | null;
  setCoupon: (coupon: CouponInfo | null) => void;
  discount: number;
  wishlist: WishItem[];
  toggleWishlist: (item: WishItem) => void;
  isWished: (id: number) => boolean;
  miniCartOpen: boolean;
  setMiniCartOpen: (open: boolean) => void;
  toasts: ToastItem[];
  notify: (message: string, type?: ToastItem["type"]) => void;
  dismissToast: (id: number) => void;
};

const StoreContext = createContext<StoreValue | null>(null);

const CART_KEY = "arad_cart_v1";
const WISH_KEY = "arad_wishlist_v1";
const COUPON_KEY = "arad_coupon_v1";

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<WishItem[]>([]);
  const [coupon, setCouponState] = useState<CouponInfo | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    const storedItems = readJSON<CartItem[]>(CART_KEY, []);
    setItems(Array.isArray(storedItems) ? storedItems : []);
    const storedWish = readJSON<WishItem[]>(WISH_KEY, []);
    setWishlist(Array.isArray(storedWish) ? storedWish : []);
    setCouponState(readJSON<CouponInfo | null>(COUPON_KEY, null));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
  }, [coupon, hydrated]);

  const dismissToast = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, type: ToastItem["type"] = "success") => {
      toastId.current += 1;
      const id = toastId.current;
      setToasts((list) => [...list.slice(-2), { id, message, type }]);
      window.setTimeout(() => dismissToast(id), 3800);
    },
    [dismissToast],
  );

  const addItem = useCallback(
    (item: Omit<CartItem, "key" | "quantity">, quantity: number) => {
      const key = `${item.productId}__${item.size}__${item.color}`;
      const inCart = items.filter((i) => i.productId === item.productId).reduce((s, i) => s + i.quantity, 0);
      const available = Math.max(0, item.stock - inCart);
      const qty = Math.min(Math.max(1, quantity), available);
      if (qty <= 0) {
        notify("موجودی این محصول در سبد خرید شما تکمیل شده است.", "error");
        return false;
      }
      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, ...item, quantity: i.quantity + qty } : i));
        }
        return [...prev, { ...item, key, quantity: qty }];
      });
      notify(
        qty < quantity
          ? `به دلیل محدودیت موجودی، ${toFaDigits(qty)} عدد از «${item.name}» به سبد اضافه شد.`
          : `«${item.name}» به سبد خرید اضافه شد.`,
      );
      setMiniCartOpen(true);
      return true;
    },
    [items, notify],
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) => {
      const target = prev.find((i) => i.key === key);
      if (!target) return prev;
      const others = prev
        .filter((i) => i.productId === target.productId && i.key !== key)
        .reduce((s, i) => s + i.quantity, 0);
      const max = Math.max(1, target.stock - others);
      const q = Math.min(Math.max(1, Math.floor(quantity) || 1), max);
      return prev.map((i) => (i.key === key ? { ...i, quantity: q } : i));
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCouponState(null);
  }, []);

  const setCoupon = useCallback((c: CouponInfo | null) => setCouponState(c), []);

  const toggleWishlist = useCallback(
    (item: WishItem) => {
      const exists = wishlist.some((w) => w.id === item.id);
      setWishlist((prev) => (exists ? prev.filter((w) => w.id !== item.id) : [item, ...prev]));
      notify(exists ? "از لیست علاقه‌مندی‌ها حذف شد." : "به لیست علاقه‌مندی‌ها اضافه شد.");
    },
    [wishlist, notify],
  );

  const isWished = useCallback((id: number) => wishlist.some((w) => w.id === id), [wishlist]);

  // "latest ref" so syncCart always sees the current cart regardless of effect ordering
  const itemsRef = useRef<CartItem[]>(items);
  itemsRef.current = items;

  const syncCart = useCallback(async () => {
    if (IS_STATIC) return;
    const ids = [...new Set(itemsRef.current.map((i) => i.productId))];
    if (!ids.length) return;
    try {
      const res = await fetch(`/api/cart/sync?ids=${ids.join(",")}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        products: { id: number; price: number; salePrice: number | null; stock: number }[];
      };
      const map = new Map(data.products.map((p) => [p.id, p]));
      let changed = false;
      let significant = false;
      const next: CartItem[] = [];
      for (const item of itemsRef.current) {
        const p = map.get(item.productId);
        if (!p || p.stock <= 0) {
          changed = true;
          significant = true;
          continue;
        }
        const price = p.salePrice != null && p.salePrice < p.price ? p.salePrice : p.price;
        const quantity = Math.min(item.quantity, p.stock);
        if (price !== item.price || quantity !== item.quantity) significant = true;
        if (significant || p.stock !== item.stock || p.price !== item.regularPrice) changed = true;
        next.push({ ...item, price, regularPrice: p.price, stock: p.stock, quantity });
      }
      if (changed) setItems(next);
      if (significant) notify("قیمت یا موجودی برخی از اقلام سبد خرید شما به‌روزرسانی شد.");
    } catch {
      /* network error: keep the local cart as-is */
    }
  }, [notify]);

  const syncedOnce = useRef(false);
  useEffect(() => {
    if (hydrated && !syncedOnce.current) {
      syncedOnce.current = true;
      void syncCart();
    }
  }, [hydrated, syncCart]);

  const value = useMemo<StoreValue>(() => {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const count = items.reduce((s, i) => s + i.quantity, 0);
    return {
      hydrated,
      items,
      count,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      syncCart,
      coupon,
      setCoupon,
      discount: calcDiscount(coupon, subtotal),
      wishlist,
      toggleWishlist,
      isWished,
      miniCartOpen,
      setMiniCartOpen,
      toasts,
      notify,
      dismissToast,
    };
  }, [
    hydrated,
    items,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    syncCart,
    coupon,
    setCoupon,
    wishlist,
    toggleWishlist,
    isWished,
    miniCartOpen,
    toasts,
    notify,
    dismissToast,
  ]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
