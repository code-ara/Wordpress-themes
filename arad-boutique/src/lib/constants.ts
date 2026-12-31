export const STORE = {
  name: "بوتیک آراد",
  fullName: "بوتیک مردانه آراد",
  latin: "ARAD",
  tagline: "پوشاک و اکسسوری مردانه",
  phone: "۰۲۱-۸۸۶۵۴۳۲۱",
  mobile: "۰۹۱۲-۳۴۵-۶۷۸۹",
  email: "info@aradboutique.ir",
  address: "تهران، خیابان ولیعصر، بالاتر از پارک ساعی، مجتمع تجاری آراد، طبقه همکف، واحد ۱۲",
  hours: "شنبه تا پنجشنبه، ۱۰ صبح تا ۹ شب",
  instagram: "arad.boutique",
};

export const FREE_SHIPPING_THRESHOLD = 5_000_000;

export const SHIPPING_METHODS = [
  {
    id: "post",
    label: "پست پیشتاز",
    description: "تحویل ۳ تا ۵ روز کاری — رایگان برای خریدهای بالای ۵ میلیون تومان",
    cost: 120_000,
  },
  { id: "tipax", label: "تیپاکس", description: "تحویل ۱ تا ۳ روز کاری در سراسر کشور", cost: 190_000 },
  { id: "courier", label: "پیک موتوری", description: "فقط شهر تهران — تحویل همان روز", cost: 90_000 },
] as const;

export type ShippingMethodId = (typeof SHIPPING_METHODS)[number]["id"];

export const PAYMENT_METHODS = [
  {
    id: "online",
    label: "پرداخت آنلاین (درگاه بانکی)",
    description: "پرداخت امن با تمامی کارت‌های عضو شبکه شتاب از طریق درگاه بانکی.",
  },
  {
    id: "card",
    label: "کارت به کارت",
    description: "مبلغ سفارش را به شماره کارت فروشگاه واریز کنید؛ سفارش پس از تأیید واریز ارسال می‌شود.",
  },
  {
    id: "cod",
    label: "پرداخت در محل",
    description: "پرداخت با کارتخوان سیار هنگام تحویل سفارش.",
  },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]["id"];

export const ORDER_STATUSES: Record<string, { label: string; className: string }> = {
  pending: { label: "در انتظار پرداخت", className: "bg-[#e5e5e5] text-[#454545]" },
  processing: { label: "در حال انجام", className: "bg-[#c6e1c6] text-[#5b841b]" },
  "on-hold": { label: "در انتظار بررسی", className: "bg-[#f8dda7] text-[#94660c]" },
  shipped: { label: "ارسال شده", className: "bg-[#cfe3f7] text-[#1d5a8c]" },
  completed: { label: "تکمیل شده", className: "bg-[#c8d7e1] text-[#2e4453]" },
  cancelled: { label: "لغو شده", className: "bg-[#e5e5e5] text-[#777777]" },
  failed: { label: "ناموفق", className: "bg-[#eba3a3] text-[#761919]" },
};

export const ORDER_STATUS_KEYS = Object.keys(ORDER_STATUSES);
export const INACTIVE_STATUSES = ["cancelled", "failed"];
export const PAID_STATUSES = ["processing", "on-hold", "shipped", "completed"];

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
];

export const BANK_CARD = {
  number: "۶۰۳۷-۹۹۷۵-۱۲۳۴-۵۶۷۸",
  owner: "فروشگاه پوشاک آراد",
  bank: "بانک ملی ایران",
};

export const SIZE_ORDER = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "3XL",
  "28",
  "29",
  "30",
  "31",
  "32",
  "33",
  "34",
  "36",
  "38",
  "40",
  "41",
  "42",
  "43",
  "44",
  "45",
  "46",
  "48",
  "50",
  "52",
  "54",
  "56",
];

export function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a);
    const ib = SIZE_ORDER.indexOf(b);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib) || a.localeCompare(b);
  });
}

export type CouponInfo = {
  code: string;
  type: "percent" | "fixed";
  amount: number;
  minTotal: number;
};

export function calcDiscount(coupon: CouponInfo | null, subtotal: number): number {
  if (!coupon || subtotal <= 0 || subtotal < coupon.minTotal) return 0;
  if (coupon.type === "percent") {
    return Math.min(subtotal, Math.round((subtotal * coupon.amount) / 100));
  }
  return Math.min(subtotal, coupon.amount);
}

export function calcShipping(methodId: string, amountAfterDiscount: number): number | null {
  const method = SHIPPING_METHODS.find((m) => m.id === methodId);
  if (!method) return null;
  if (method.id === "post" && amountAfterDiscount >= FREE_SHIPPING_THRESHOLD) return 0;
  return method.cost;
}

export function shippingLabel(id: string): string {
  return SHIPPING_METHODS.find((m) => m.id === id)?.label ?? id;
}

export function paymentLabel(id: string): string {
  return PAYMENT_METHODS.find((m) => m.id === id)?.label ?? id;
}
