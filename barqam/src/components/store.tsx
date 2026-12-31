"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ProductCardData } from "@/lib/types";

export type CartLine = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  price: number;
  oldPrice?: number | null;
  image?: string | null;
  qty: number;
  stock: number;
};

/** حداقل داده‌ای که برای افزودن به سبد لازم است */
export type MiniProduct = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  price: number;
  oldPrice?: number | null;
  image?: string | null;
};

type Toast = { id: number; text: string; tone: "success" | "error" | "info" };

type StoreValue = {
  cart: CartLine[];
  addToCart: (product: MiniProduct, qty?: number, stock?: number) => void;
  setQty: (id: number, qty: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  wishlist: ProductCardData[];
  wishlistItems: ProductCardData[];
  toggleWishlist: (product: ProductCardData) => void;
  isWishlisted: (id: number) => boolean;
  compare: ProductCardData[];
  toggleCompare: (product: ProductCardData) => void;
  clearCompare: () => void;
  isCompared: (id: number) => boolean;
  recent: ProductCardData[];
  pushRecent: (product: ProductCardData) => void;
  toasts: Toast[];
  notify: (text: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: number) => void;
};

const StoreContext = createContext<StoreValue | null>(null);

const KEY = "barqam-store-v2";

type Persisted = {
  cart: CartLine[];
  wishlist: ProductCardData[];
  compare: ProductCardData[];
  recent: ProductCardData[];
};

function readStorage(): Persisted {
  const empty: Persisted = { cart: [], wishlist: [], compare: [], recent: [] };
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    return {
      cart: parsed.cart ?? [],
      wishlist: parsed.wishlist ?? [],
      compare: parsed.compare ?? [],
      recent: parsed.recent ?? [],
    };
  } catch {
    return empty;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<ProductCardData[]>([]);
  const [compare, setCompare] = useState<ProductCardData[]>([]);
  const [recent, setRecent] = useState<ProductCardData[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = readStorage();
    setCart(stored.cart);
    setWishlist(stored.wishlist);
    setCompare(stored.compare);
    setRecent(stored.recent);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ cart, wishlist, compare, recent }));
    } catch {
      /* ignore quota errors */
    }
  }, [cart, wishlist, compare, recent, hydrated]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (text: string, tone: Toast["tone"] = "success") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => dismissToast(id), 3200);
    },
    [dismissToast],
  );

  const addToCart: StoreValue["addToCart"] = useCallback(
    (product, qty = 1, stock = 99) => {
      setCart((prev) => {
        const found = prev.find((l) => l.id === product.id);
        if (found) {
          return prev.map((l) =>
            l.id === product.id
              ? { ...l, qty: Math.min(l.qty + qty, Math.max(1, stock)) }
              : l,
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            price: product.price,
            oldPrice: product.oldPrice ?? null,
            image: product.image ?? null,
            qty: Math.min(qty, Math.max(1, stock)),
            stock,
          },
        ];
      });
      notify("به سبد خرید اضافه شد");
    },
    [notify],
  );

  const setQty = useCallback((id: number, qty: number) => {
    setCart((prev) =>
      prev
        .map((l) =>
          l.id === id
            ? { ...l, qty: Math.max(0, Math.min(qty, Math.max(1, l.stock))) }
            : l,
        )
        .filter((l) => l.qty > 0),
    );
  }, []);

  const removeFromCart = useCallback((id: number) => {
    setCart((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (product: ProductCardData) => {
      setWishlist((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        notify(
          exists ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد",
          exists ? "info" : "success",
        );
        return exists ? prev.filter((p) => p.id !== product.id) : [product, ...prev];
      });
    },
    [notify],
  );

  const toggleCompare = useCallback(
    (product: ProductCardData) => {
      setCompare((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        if (exists) {
          notify("از مقایسه حذف شد", "info");
          return prev.filter((p) => p.id !== product.id);
        }
        if (prev.length >= 4) {
          notify("حداکثر ۴ محصول قابل مقایسه است", "error");
          return prev;
        }
        notify("به مقایسه اضافه شد");
        return [...prev, product];
      });
    },
    [notify],
  );

  const clearCompare = useCallback(() => setCompare([]), []);

  const pushRecent = useCallback((product: ProductCardData) => {
    setRecent((prev) => [product, ...prev.filter((p) => p.id !== product.id)].slice(0, 8));
  }, []);

  const cartCount = useMemo(() => cart.reduce((s, l) => s + l.qty, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((s, l) => s + l.qty * l.price, 0),
    [cart],
  );

  const value: StoreValue = {
    cart,
    addToCart,
    setQty,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
    wishlist,
    wishlistItems: wishlist,
    toggleWishlist,
    isWishlisted: (id) => wishlist.some((w) => w.id === id),
    compare,
    toggleCompare,
    clearCompare,
    isCompared: (id) => compare.some((c) => c.id === id),
    recent,
    pushRecent,
    toasts,
    notify,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
