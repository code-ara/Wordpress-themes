export const STORE = {
  name: "راد",
  fullName: "بوتیک مردانه راد",
  phone: "۰۲۱-۵۵۵۰۰۱۴۲",
  phoneHref: "tel:+982155500142",
  email: "hello@rad-boutique.example",
  address: "تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۲۴۱۸",
  hours: "شنبه تا پنجشنبه، ۱۰ تا ۲۱",
  instagram: "rad.boutique",
} as const;

export const FREE_SHIPPING_THRESHOLD = 5_000_000;
export const MAX_QTY_PER_ITEM = 10;

export type ShippingMethod = {
  id: string;
  name: string;
  eta: string;
  cost: number;
  freeEligible: boolean;
  tehranOnly: boolean;
};

export const SHIPPING_METHODS: ShippingMethod[] = [
  {
    id: "post",
    name: "پست پیشتاز",
    eta: "۳ تا ۵ روز کاری",
    cost: 85_000,
    freeEligible: true,
    tehranOnly: false,
  },
  {
    id: "tipax",
    name: "تیپاکس",
    eta: "۱ تا ۳ روز کاری",
    cost: 160_000,
    freeEligible: false,
    tehranOnly: false,
  },
  {
    id: "courier",
    name: "پیک راد",
    eta: "همان روز، برای سفارش‌های پیش از ساعت ۱۴",
    cost: 120_000,
    freeEligible: false,
    tehranOnly: true,
  },
];

export function shippingCostFor(methodId: string, payable: number): number {
  const method = SHIPPING_METHODS.find((m) => m.id === methodId);
  if (!method) return 0;
  if (method.freeEligible && payable >= FREE_SHIPPING_THRESHOLD) return 0;
  return method.cost;
}

export const PAYMENT_METHODS = [
  {
    id: "cod",
    name: "پرداخت هنگام تحویل",
    desc: "مبلغ را موقع تحویل بسته، با کارت یا نقد به مأمور ارسال می‌پردازید.",
  },
  {
    id: "card",
    name: "کارت به کارت",
    desc: "بعد از ثبت سفارش برای هماهنگی واریز با شما تماس می‌گیریم.",
  },
] as const;

export const ORDER_STATUSES = [
  { id: "pending", label: "در انتظار تأیید" },
  { id: "processing", label: "در حال آماده‌سازی" },
  { id: "shipped", label: "ارسال شده" },
  { id: "delivered", label: "تحویل شده" },
  { id: "cancelled", label: "لغو شده" },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]["id"];

export function statusLabel(id: string): string {
  return ORDER_STATUSES.find((s) => s.id === id)?.label ?? id;
}

export function shippingName(id: string): string {
  return SHIPPING_METHODS.find((m) => m.id === id)?.name ?? id;
}

export function paymentName(id: string): string {
  return PAYMENT_METHODS.find((m) => m.id === id)?.name ?? id;
}

export const PROVINCES = [
  "تهران",
  "البرز",
  "اصفهان",
  "فارس",
  "خراسان رضوی",
  "آذربایجان شرقی",
  "آذربایجان غربی",
  "اردبیل",
  "ایلام",
  "بوشهر",
  "چهارمحال و بختیاری",
  "خراسان جنوبی",
  "خراسان شمالی",
  "خوزستان",
  "زنجان",
  "سمنان",
  "سیستان و بلوچستان",
  "قزوین",
  "قم",
  "کردستان",
  "کرمان",
  "کرمانشاه",
  "کهگیلویه و بویراحمد",
  "گلستان",
  "گیلان",
  "لرستان",
  "مازندران",
  "مرکزی",
  "هرمزگان",
  "همدان",
  "یزد",
] as const;

export const PRICE_RANGES = [
  { id: "u3", label: "تا ۳ میلیون تومان", min: 0, max: 3_000_000 },
  { id: "3-7", label: "۳ تا ۷ میلیون تومان", min: 3_000_000, max: 7_000_000 },
  { id: "7-15", label: "۷ تا ۱۵ میلیون تومان", min: 7_000_000, max: 15_000_000 },
  { id: "o15", label: "بالای ۱۵ میلیون تومان", min: 15_000_000, max: Number.MAX_SAFE_INTEGER },
] as const;

export const SORT_OPTIONS = [
  { id: "newest", label: "تازه‌ترین" },
  { id: "popular", label: "پرفروش‌ترین" },
  { id: "price-asc", label: "ارزان‌ترین" },
  { id: "price-desc", label: "گران‌ترین" },
] as const;
