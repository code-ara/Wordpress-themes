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

export type CartItem = {
  id: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  stock: number;
};

export type Toast = { id: number; message: string; kind: "cart" | "heart" | "info" };

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (id: number, qty: number) => void;
  remove: (id: number) => void;
  clear: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  wishlist: number[];
  toggleWishlist: (id: number, name: string) => void;
  toasts: Toast[];
  notify: (message: string, kind?: Toast["kind"]) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = "zhav-cart-v1";
const WISH_KEY = "zhav-wishlist-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_KEY);
      if (rawCart) setItems(JSON.parse(rawCart) as CartItem[]);
      const rawWish = localStorage.getItem(WISH_KEY);
      if (rawWish) setWishlist(JSON.parse(rawWish) as number[]);
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  useEffect(() => {
    if (hydrated) localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  const notify = useCallback((message: string, kind: Toast["kind"] = "info") => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, message, kind }]);
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 3200);
  }, []);

  const add = useCallback(
    (item: Omit<CartItem, "qty">, qty = 1) => {
      setItems((prev) => {
        const existing = prev.find((x) => x.id === item.id);
        if (existing) {
          return prev.map((x) =>
            x.id === item.id
              ? { ...x, qty: Math.min(x.qty + qty, Math.max(1, item.stock)), stock: item.stock }
              : x
          );
        }
        return [...prev, { ...item, qty: Math.min(qty, Math.max(1, item.stock)) }];
      });
      notify(`«${item.name}» به سبد خرید اضافه شد`, "cart");
    },
    [notify]
  );

  const setQty = useCallback((id: number, qty: number) => {
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, qty: Math.max(1, Math.min(qty, x.stock)) } : x))
    );
  }, []);

  const remove = useCallback((id: number) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const toggleWishlist = useCallback(
    (id: number, name: string) => {
      setWishlist((prev) => {
        const has = prev.includes(id);
        notify(
          has ? `«${name}» از علاقه‌مندی‌ها حذف شد` : `«${name}» به علاقه‌مندی‌ها اضافه شد`,
          "heart"
        );
        return has ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [notify]
  );

  const { count, subtotal } = useMemo(() => {
    let c = 0;
    let s = 0;
    for (const item of items) {
      c += item.qty;
      s += item.price * item.qty;
    }
    return { count: c, subtotal: s };
  }, [items]);

  const value: CartContextValue = {
    items,
    hydrated,
    count,
    subtotal,
    add,
    setQty,
    remove,
    clear,
    drawerOpen,
    setDrawerOpen,
    wishlist,
    toggleWishlist,
    toasts,
    notify,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}