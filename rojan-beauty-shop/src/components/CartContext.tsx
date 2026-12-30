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

import { CheckIcon, CloseIcon } from "@/components/Icons";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from "@/lib/utils";

export type CartItem = {
  key: string;
  productId: number;
  slug: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  qty: number;
  shade?: string;
  maxStock: number;
};

export type Coupon = { code: string; percent: number; maxDiscount: number | null } | null;

type Toast = { id: number; text: string; tone: "success" | "error" };

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon: Coupon;
  isOpen: boolean;
  hydrated: boolean;
  wishlist: string[];
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "key" | "qty"> & { qty?: number }) => void;
  removeItem: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  applyCoupon: (code: string) => Promise<{ ok: boolean; message: string }>;
  removeCoupon: () => void;
  toggleWishlist: (slug: string) => void;
  isWishlisted: (slug: string) => boolean;
  toast: (text: string, tone?: "success" | "error") => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = "rojan-cart-v2";
const WISH_KEY = "rojan-wishlist-v2";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [coupon, setCoupon] = useState<Coupon>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) setItems(JSON.parse(raw) as CartItem[]);
      const rawWish = localStorage.getItem(WISH_KEY);
      if (rawWish) setWishlist(JSON.parse(rawWish) as string[]);
    } catch {
      /* storage unavailable */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const toast = useCallback((text: string, tone: "success" | "error" = "success") => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  const addItem: CartContextValue["addItem"] = useCallback(
    (item) => {
      const key = `${item.slug}__${item.shade ?? "default"}`;
      setItems((prev) => {
        const existing = prev.find((row) => row.key === key);
        if (existing) {
          return prev.map((row) =>
            row.key === key
              ? { ...row, qty: Math.min(row.qty + (item.qty ?? 1), row.maxStock || 99) }
              : row,
          );
        }
        return [
          ...prev,
          {
            ...item,
            key,
            qty: Math.min(item.qty ?? 1, item.maxStock || 99),
          },
        ];
      });
    },
    [],
  );

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((row) => row.key !== key));
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      prev.map((row) =>
        row.key === key ? { ...row, qty: Math.max(1, Math.min(qty, row.maxStock || 99)) } : row,
      ),
    );
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    setCoupon(null);
  }, []);

  const toggleWishlist = useCallback(
    (slug: string) => {
      setWishlist((prev) => {
        const has = prev.includes(slug);
        toast(has ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد", has ? "error" : "success");
        return has ? prev.filter((row) => row !== slug) : [...prev, slug];
      });
    },
    [toast],
  );

  const applyCoupon = useCallback(
    async (code: string) => {
      if (!code.trim()) return { ok: false, message: "کد تخفیف را وارد کنید." };
      try {
        const res = await fetch("/api/coupons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          return { ok: false, message: data.message ?? "کد تخفیف معتبر نیست." };
        }
        setCoupon({
          code: data.coupon.code,
          percent: data.coupon.percent,
          maxDiscount: data.coupon.maxDiscount,
        });
        return { ok: true, message: `کد ${data.coupon.code} اعمال شد.` };
      } catch {
        return { ok: false, message: "خطا در ارتباط با سرور." };
      }
    },
    [],
  );

  const removeCoupon = useCallback(() => setCoupon(null), []);

  const { subtotal, count, discount, shipping, total } = useMemo(() => {
    const sub = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const qtyCount = items.reduce((sum, item) => sum + item.qty, 0);
    let disc = 0;
    if (coupon) {
      disc = Math.round((sub * coupon.percent) / 100);
      if (coupon.maxDiscount) disc = Math.min(disc, coupon.maxDiscount);
    }
    const afterDiscount = Math.max(0, sub - disc);
    const ship = afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
    return {
      subtotal: sub,
      count: qtyCount,
      discount: disc,
      shipping: ship,
      total: afterDiscount + ship,
    };
  }, [items, coupon]);

  const value: CartContextValue = {
    items,
    count,
    subtotal,
    discount,
    shipping,
    total,
    coupon,
    isOpen,
    hydrated,
    wishlist,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    addItem,
    removeItem,
    setQty,
    clear,
    applyCoupon,
    removeCoupon,
    toggleWishlist,
    isWishlisted: (slug: string) => wishlist.includes(slug),
    toast,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex flex-col items-center gap-2 px-4">
        {toasts.map((item) => (
          <div
            key={item.id}
            className={`animate-fade-up pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold shadow-lift ${
              item.tone === "success"
                ? "bg-plum-900 text-white"
                : "bg-white text-rose-700 ring-1 ring-rose-200"
            }`}
          >
            {item.tone === "success" ? (
              <CheckIcon className="size-4 text-brand-300" />
            ) : (
              <CloseIcon className="size-4" />
            )}
            {item.text}
          </div>
        ))}
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
