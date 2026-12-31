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
import {
  BASE_SHIPPING_COST,
  COUPONS,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/format";

export interface CartItem {
  key: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  qty: number;
  color?: string;
}

export interface ToastItem {
  id: number;
  title: string;
  subtitle: string;
  image?: string;
}

interface AddInput {
  slug: string;
  name: string;
  price: number;
  image: string;
  color?: string;
}

interface ShopContextValue {
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  couponCode: string;
  discountPercent: number;
  discountAmount: number;
  baseShipping: number;
  hydrated: boolean;
  wishlist: string[];
  isCartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  toasts: ToastItem[];
  dismissToast: (id: number) => void;
  addToCart: (item: AddInput, qty?: number, openDrawer?: boolean) => void;
  removeFromCart: (key: string) => void;
  updateQty: (key: string, qty: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  toggleWishlist: (slug: string) => void;
}

const ShopContext = createContext<ShopContextValue | null>(null);

const CART_KEY = "nohas_cart_v1";
const WISH_KEY = "nohas_wishlist_v1";
const COUPON_KEY = "nohas_coupon_v1";

function makeKey(slug: string, color?: string) {
  return `${slug}::${color ?? ""}`;
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastIdRef = useRef(1);

  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_KEY);
      if (rawCart) {
        const parsed = JSON.parse(rawCart) as CartItem[];
        if (Array.isArray(parsed)) setCart(parsed.filter((i) => i && i.slug && i.price > 0));
      }
      const rawWish = localStorage.getItem(WISH_KEY);
      if (rawWish) {
        const parsed = JSON.parse(rawWish) as string[];
        if (Array.isArray(parsed)) setWishlist(parsed);
      }
      const rawCoupon = localStorage.getItem(COUPON_KEY);
      if (rawCoupon && COUPONS[rawCoupon]) setCouponCode(rawCoupon);
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (couponCode) localStorage.setItem(COUPON_KEY, couponCode);
      else localStorage.removeItem(COUPON_KEY);
    } catch {}
  }, [couponCode, hydrated]);

  useEffect(() => {
    const anyOpen = isCartOpen || mobileMenuOpen || searchOpen;
    document.body.style.overflow = anyOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isCartOpen, mobileMenuOpen, searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCartOpen(false);
        setMobileMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((title: string, subtitle: string, image?: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, title, subtitle, image }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4600);
  }, []);

  const addToCart = useCallback(
    (item: AddInput, qty = 1, openDrawer = false) => {
      const safeQty = Math.max(1, Math.min(20, Math.round(qty) || 1));
      const key = makeKey(item.slug, item.color);
      setCart((prev) => {
        const existing = prev.find((c) => c.key === key);
        if (existing) {
          return prev.map((c) =>
            c.key === key ? { ...c, qty: Math.min(50, c.qty + safeQty) } : c,
          );
        }
        return [...prev, { ...item, key, qty: safeQty }];
      });
      pushToast(item.name, item.color ? `${item.color} — به سبد افزوده شد` : "به سبد خرید شما افزوده شد", item.image);
      if (openDrawer) setCartOpen(true);
    },
    [pushToast],
  );

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((c) => c.key !== key));
  }, []);

  const updateQty = useCallback((key: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((c) => c.key !== key)
        : prev.map((c) => (c.key === key ? { ...c, qty: Math.min(50, qty) } : c)),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCouponCode("");
  }, []);

  const applyCoupon = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    const found = COUPONS[clean];
    if (!found) {
      return { ok: false, message: "این کد تخفیف معتبر نیست یا منقضی شده است." };
    }
    setCouponCode(clean);
    return { ok: true, message: `کد تخفیف ${found.percent} درصدی اعمال شد.` };
  }, []);

  const removeCoupon = useCallback(() => setCouponCode(""), []);

  const toggleWishlist = useCallback((slug: string) => {
    setWishlist((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart],
  );
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);
  const discountPercent = couponCode ? (COUPONS[couponCode]?.percent ?? 0) : 0;
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const baseShipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : BASE_SHIPPING_COST;

  const value: ShopContextValue = {
    cart,
    cartCount,
    subtotal,
    couponCode,
    discountPercent,
    discountAmount,
    baseShipping,
    hydrated,
    wishlist,
    isCartOpen,
    setCartOpen,
    mobileMenuOpen,
    setMobileMenuOpen,
    searchOpen,
    setSearchOpen,
    toasts,
    dismissToast,
    addToCart,
    removeFromCart,
    updateQty,
    clearCart,
    applyCoupon,
    removeCoupon,
    toggleWishlist,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
