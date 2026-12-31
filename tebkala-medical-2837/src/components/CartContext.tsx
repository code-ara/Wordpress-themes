"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type CartItemDTO = {
  id: number;
  productId: number;
  quantity: number;
  title: string;
  slug: string;
  sku: string;
  brand: string;
  price: number;
  salePrice: number | null;
  stock: number;
  imageUrl: string;
  warranty: string;
};

type ToastMessage = {
  id: number;
  text: string;
  type: "success" | "error";
};

type CartContextValue = {
  items: CartItemDTO[];
  subtotal: number;
  savings: number;
  totalCount: number;
  loading: boolean;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  refreshCart: () => Promise<void>;
  addToCart: (productId: number, quantity?: number, openAfter?: boolean) => Promise<boolean>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  showToast: (text: string, type?: "success" | "error") => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItemDTO[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [savings, setSavings] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (text: string, type: "success" | "error" = "success") => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const applyCartData = (data: {
    items?: CartItemDTO[];
    subtotal?: number;
    savings?: number;
    totalCount?: number;
  }) => {
    setItems(data.items ?? []);
    setSubtotal(data.subtotal ?? 0);
    setSavings(data.savings ?? 0);
    setTotalCount(data.totalCount ?? 0);
  };

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        applyCartData(data);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(
    async (productId: number, quantity = 1, openAfter = true) => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "خطا در افزودن کالا", "error");
          return false;
        }
        applyCartData(data);
        showToast("کالا با موفقیت به سبد خرید اضافه شد", "success");
        if (openAfter) {
          setDrawerOpen(true);
        }
        return true;
      } catch {
        showToast("خطا در ارتباط با سرور", "error");
        return false;
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    async (productId: number, quantity: number) => {
      try {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, quantity }),
        });
        if (res.ok) {
          const data = await res.json();
          applyCartData(data);
        }
      } catch {
        showToast("خطا در به‌روزرسانی تعداد", "error");
      }
    },
    [showToast]
  );

  const removeItem = useCallback(
    async (productId: number) => {
      try {
        const res = await fetch(`/api/cart?productId=${productId}`, {
          method: "DELETE",
        });
        if (res.ok) {
          const data = await res.json();
          applyCartData(data);
          showToast("کالا از سبد خرید حذف شد", "success");
        }
      } catch {
        showToast("خطا در حذف کالا", "error");
      }
    },
    [showToast]
  );

  const clearCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { method: "DELETE" });
      if (res.ok) {
        const data = await res.json();
        applyCartData(data);
      }
    } catch {
      // silent
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        subtotal,
        savings,
        totalCount,
        loading,
        drawerOpen,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        showToast,
      }}
    >
      {children}

      {/* Floating RTL Toast Notifications */}
      <div className="fixed bottom-5 left-5 z-[100] flex flex-col gap-2 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2.5 animate-fade-in ${
              toast.type === "error"
                ? "bg-red-600 text-white border-red-700"
                : "bg-slate-900 text-white border-slate-700"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                toast.type === "error" ? "bg-red-200" : "bg-teal-400"
              }`}
            />
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
