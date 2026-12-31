import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import TopBar from "./components/TopBar";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Services from "./components/Services";
import Categories from "./components/Categories";
import Shop from "./components/Shop";
import Offer from "./components/Offer";
import Craft from "./components/Craft";
import { Lookbook, Testimonials } from "./components/Social";
import Footer from "./components/Footer";
import CartDrawer, { type CartItem } from "./components/CartDrawer";
import QuickView from "./components/QuickView";
import type { CategoryKey, Product } from "./data/products";

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Set<number>>(new Set());
  const [cartOpen, setCartOpen] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [category, setCategory] = useState<CategoryKey>("all");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  const addToCart = useCallback(
    (p: Product, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.product.id === p.id);
        if (existing) return prev.map((i) => (i.product.id === p.id ? { ...i, qty: i.qty + qty } : i));
        return [...prev, { product: p, qty }];
      });
      showToast(`«${p.name}» به سبد خرید اضافه شد`);
    },
    [showToast]
  );

  const updateQty = useCallback((id: number, qty: number) => {
    setCart((prev) => (qty <= 0 ? prev.filter((i) => i.product.id !== id) : prev.map((i) => (i.product.id === id ? { ...i, qty } : i))));
  }, []);

  const removeItem = useCallback((id: number) => {
    setCart((prev) => prev.filter((i) => i.product.id !== id));
  }, []);

  const toggleWish = useCallback((id: number) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);
  const cartTotal = useMemo(() => cart.reduce((s, i) => s + i.product.price * i.qty, 0), [cart]);

  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen]);

  const goShop = useCallback(() => {
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <div className="min-h-screen">
      <TopBar />
      <Header
        cartCount={cartCount}
        cartTotal={cartTotal}
        wishlistCount={wishlist.size}
        query={query}
        onQueryChange={setQuery}
        onCartOpen={() => setCartOpen(true)}
        onSelectCategory={setCategory}
      />

      <main>
        <Hero onShopClick={goShop} />
        <Services />
        <Categories onSelect={setCategory} />
        <Shop
          category={category}
          onCategoryChange={setCategory}
          query={query}
          wishlist={wishlist}
          onAdd={(p) => addToCart(p, 1)}
          onQuickView={setQuickView}
          onToggleWish={toggleWish}
        />
        <Offer onAdd={(p) => addToCart(p, 1)} />
        <Craft />
        <Testimonials />
        <Lookbook />
      </main>

      <Footer />

      <CartDrawer open={cartOpen} items={cart} onClose={() => setCartOpen(false)} onUpdateQty={updateQty} onRemove={removeItem} />
      <QuickView
        product={quickView}
        wished={quickView ? wishlist.has(quickView.id) : false}
        onClose={() => setQuickView(null)}
        onAdd={addToCart}
        onToggleWish={toggleWish}
      />

      {/* toast */}
      {toast && (
        <div className="fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4">
          <div className="flex animate-toast items-center gap-3 rounded-full bg-ink-950 py-3 pe-4 ps-5 text-sm font-bold text-cream-50 shadow-2xl shadow-ink-950/40 ring-1 ring-gold-500/30">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            <span className="max-w-[52vw] truncate sm:max-w-md">{toast}</span>
            <button
              onClick={() => {
                setToast(null);
                setCartOpen(true);
              }}
              className="shrink-0 rounded-full bg-gold-500 px-4 py-1.5 text-xs font-black text-ink-950 transition hover:bg-gold-400"
            >
              مشاهده سبد
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
