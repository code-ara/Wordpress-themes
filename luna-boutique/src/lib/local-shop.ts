import { FREE_SHIPPING_AT, SHIPPING_FEE, type CartLine, type CheckoutDetails, type OrderItem, type OrderReceipt, type Product } from "@/lib/types";
import { normalizeDigits } from "@/lib/utils";

const CART_KEY = "luna-cart-static";
const ORDERS_KEY = "luna-orders-static";
const NEWSLETTER_KEY = "luna-newsletter-static";

export function loadStaticCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as CartLine[]) : [];
  } catch { return []; }
}

export function saveStaticCart(cart: CartLine[]) {
  try { window.localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* Browser storage may be unavailable. */ }
}

export function addStaticCart(cart: CartLine[], product: Product, size: string, color: string, quantity: number): CartLine[] {
  const existing = cart.find((line) => line.product.id === product.id && line.size === size && line.color === color);
  if (existing) {
    return cart.map((line) => line.id === existing.id ? { ...line, quantity: Math.min(10, product.stock, line.quantity + quantity) } : line);
  }
  return [...cart, { id: Date.now(), product, quantity: Math.min(10, product.stock, quantity), size, color }];
}

export function updateStaticCart(cart: CartLine[], id: number, quantity: number): CartLine[] {
  if (quantity <= 0) return cart.filter((line) => line.id !== id);
  return cart.map((line) => line.id === id ? { ...line, quantity: Math.min(10, line.product.stock, quantity) } : line);
}

function validateDetails(details: CheckoutDetails) {
  const phone = normalizeDigits(details.phone).replace(/[\s-]/g, "");
  const postalCode = normalizeDigits(details.postalCode).replace(/[\s-]/g, "");
  if (details.name.trim().length < 3 || !/^09\d{9}$/.test(phone) || details.city.trim().length < 2 || details.address.trim().length < 10 || !/^\d{10}$/.test(postalCode)) {
    throw new Error("لطفاً نام، شماره موبایل ۱۱ رقمی، شهر، نشانی کامل و کد پستی ۱۰ رقمی را وارد کن.");
  }
  return { phone, postalCode };
}

function loadOrders(): Record<string, OrderReceipt & { phone: string }> {
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? (parsed as Record<string, OrderReceipt & { phone: string }>) : {};
  } catch { return {}; }
}

function saveOrders(orders: Record<string, OrderReceipt & { phone: string }>) {
  try { window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch { /* Browser storage may be unavailable. */ }
}

export function createStaticOrder(cart: CartLine[], details: CheckoutDetails): OrderReceipt {
  if (!cart.length) throw new Error("سبد خریدت خالی است. اول یک لباس دوست‌داشتنی انتخاب کن.");
  const { phone } = validateDetails(details);
  const items: OrderItem[] = cart.map((line) => ({
    productId: line.product.id,
    name: line.product.name,
    image: line.product.image,
    price: line.product.price,
    quantity: line.quantity,
    size: line.size,
    color: line.product.colors.find((color) => color.hex === line.color)?.name || line.color,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_AT ? 0 : SHIPPING_FEE;
  const code = `LN-${Math.random().toString(16).slice(2, 12).toUpperCase()}`;
  const receipt: OrderReceipt = { code, total: subtotal + shipping, status: "processing", createdAt: new Date().toISOString(), items };
  const orders = loadOrders();
  orders[`${code}:${phone}`] = { ...receipt, phone };
  saveOrders(orders);
  saveStaticCart([]);
  return receipt;
}

export function findStaticOrder(code: string, phone: string): OrderReceipt | null {
  const normalizedPhone = normalizeDigits(phone).replace(/[\s-]/g, "");
  const order = loadOrders()[`${code.trim().toUpperCase()}:${normalizedPhone}`];
  if (!order) return null;
  const { phone: _phone, ...receipt } = order;
  return receipt;
}

export function subscribeStatic(email: string): string {
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new Error("لطفاً یک نشانی ایمیل معتبر وارد کن.");
  try {
    const raw = window.localStorage.getItem(NEWSLETTER_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (list.includes(normalized)) return "تو از قبل عضو خانواده لونایی. خوشحالیم که کنار مایی!";
    window.localStorage.setItem(NEWSLETTER_KEY, JSON.stringify([...list, normalized]));
  } catch { /* Still show a friendly confirmation in restricted browsers. */ }
  return "به دنیای لونا خوش آمدی! از تازه‌های ما باخبر می‌شی.";
}
