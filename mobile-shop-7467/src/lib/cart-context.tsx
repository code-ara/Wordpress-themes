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

export type CartItem = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  imageUrl: string;
  price: number;
  quantity: number;
  maxQuantity: number;
};

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clear: () => void;
};

const STORAGE_KEY = "mobileshop_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(
            parsed.filter(
              (item) =>
                typeof item?.id === "number" && typeof item?.quantity === "number",
            ),
          );
        }
      }
    } catch {
      // ignore broken storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage might be full or blocked
    }
  }, [items, ready]);

  const addItem = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((row) => row.id === item.id);
      const maxQuantity = Math.max(1, item.maxQuantity);
      if (existing) {
        return current.map((row) =>
          row.id === item.id
            ? {
                ...row,
                ...item,
                maxQuantity,
                quantity: Math.min(maxQuantity, row.quantity + quantity),
              }
            : row,
        );
      }
      return [...current, { ...item, maxQuantity, quantity: Math.min(maxQuantity, quantity) }];
    });
  }, []);

  const removeItem = useCallback((id: number) => {
    setItems((current) => current.filter((row) => row.id !== id));
  }, []);

  const updateQuantity = useCallback((id: number, quantity: number) => {
    setItems((current) =>
      current
        .map((row) =>
          row.id === id
            ? {
                ...row,
                quantity: Math.max(1, Math.min(Math.max(1, row.maxQuantity), quantity)),
              }
            : row,
        )
        .filter((row) => row.quantity > 0),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { items, ready, count, subtotal, addItem, removeItem, updateQuantity, clear };
  }, [items, ready, addItem, removeItem, updateQuantity, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
