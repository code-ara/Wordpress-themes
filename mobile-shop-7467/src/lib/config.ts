export const STORE = {
  name: "موبایل‌شاپ",
  latinName: "MobileShop",
  tagline: "فروشگاه تخصصی گوشی موبایل و لوازم جانبی",
  phone: "۰۲۱-۹۱۰۰۲۲۳۳",
  address: "تهران، خیابان ولیعصر، مرکز خرید دیجیتال، پلاک ۱۲",
  email: "support@mobileshop.ir",
  freeShippingThreshold: 10_000_000,
  shippingCosts: {
    express: 149_000,
    standard: 89_000,
    pickup: 0,
  },
  shippingLabels: {
    express: "ارسال فوری (تهران، همان روز)",
    standard: "ارسال عادی (۲ تا ۴ روز کاری)",
    pickup: "تحویل حضوری از فروشگاه",
  },
} as const;

export const PAYMENT_LABELS: Record<string, string> = {
  online: "پرداخت آنلاین (درگاه بانکی)",
  cod: "پرداخت در محل (کارت‌خوان سیار)",
  bank: "کارت به کارت / حساب شرکتی",
};
