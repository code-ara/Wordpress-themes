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
  title: string;
  image: string;
  price: number;
  qty: number;
  karat: number;
  weight: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  goldWeight: number;
  toast: string | null;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  updateQty: (id: number, qty: number) => void;
  removeItem: (id: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "negin-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore corrupted storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items, ready]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const addItem = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((row) => row.id === item.id);
      if (existing) {
        return prev.map((row) =>
          row.id === item.id ? { ...row, qty: Math.min(20, row.qty + qty) } : row,
        );
      }
      return [...prev, { ...item, qty }];
    });
    setToast(`«${item.title}» به سبد خرید اضافه شد.`);
  }, []);

  const updateQty = useCallback((id: number, qty: number) => {
    setItems((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, qty: Math.max(1, Math.min(20, qty)) } : row,
      ),
    );
  }, []);

  const removeItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((row) => row.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, row) => sum + row.qty, 0);
    const subtotal = items.reduce((sum, row) => sum + row.price * row.qty, 0);
    const goldWeight = items.reduce((sum, row) => sum + row.weight * row.qty, 0);
    return { items, count, subtotal, goldWeight, toast, addItem, updateQty, removeItem, clear };
  }, [items, toast, addItem, updateQty, removeItem, clear]);

  return (
    <CartContext.Provider value={value}>
      {children}
      {toast ? (
        <div className="fixed bottom-6 left-6 z-[60] max-w-xs rounded-xl border border-gold-200 bg-white px-4 py-3 text-sm font-bold text-gold-800 shadow-lg">
          <span className="ml-2">🛍️</span>
          {toast}
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
