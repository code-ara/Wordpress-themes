export const BASE_GOLD_18 = 7850000; // تومان به ازای هر گرم طلای ۱۸ عیار

export const CATEGORIES = [
  { id: "all", label: "همه محصولات", icon: "✦" },
  { id: "necklace", label: "گردنبند", icon: "◈" },
  { id: "bracelet", label: "دستبند", icon: "◎" },
  { id: "ring", label: "انگشتر", icon: "⬡" },
  { id: "earring", label: "گوشواره", icon: "◇" },
  { id: "bangle", label: "النگو", icon: "◉" },
  { id: "set", label: "سرویس طلا", icon: "❖" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export function categoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

/** محاسبه قیمت نهایی طلا طبق فرمول رایج بازار ایران */
export function calcGoldPrice(
  weight: number,
  makingChargePct: number,
  goldPerGram: number = BASE_GOLD_18
) {
  const base = weight * goldPerGram;
  const making = (base * makingChargePct) / 100;
  const profit = (base + making) * 0.07;
  const tax = (making + profit) * 0.09;
  const total = Math.round((base + making + profit + tax) / 1000) * 1000;
  return { base: Math.round(base), making: Math.round(making), profit: Math.round(profit), tax: Math.round(tax), total };
}

export function toFa(n: number | string): string {
  const num = typeof n === "string" ? Number(n) : n;
  if (Number.isNaN(num)) return String(n);
  return num.toLocaleString("fa-IR");
}

export function toFaPrice(n: number): string {
  return `${toFa(n)} تومان`;
}

export function toFaDecimal(n: number, digits = 2): string {
  return n.toLocaleString("fa-IR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export interface SeedProduct {
  name: string;
  category: string;
  karat: number;
  weight: number;
  makingCharge: number;
  image: string;
  description: string;
  stock: number;
  featured: boolean;
  rating: number;
  oldPriceFactor?: number;
}

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    name: "گردنبند کارتیه کلاسیک",
    category: "necklace",
    karat: 18,
    weight: 12.5,
    makingCharge: 12,
    image: "https://images.pexels.com/photos/29013500/pexels-photo-29013500.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "گردنبند کارتیه با طراحی کلاسیک و زنجیر بافت ظریف، ساخته‌شده از طلای ۱۸ عیار با پرداخت آینه‌ای. انتخابی ماندگار برای استفاده روزمره و مهمانی.",
    stock: 4,
    featured: true,
    rating: 4.9,
    oldPriceFactor: 1.12,
  },
  {
    name: "گردنبند مروارید طلایی",
    category: "necklace",
    karat: 18,
    weight: 8.2,
    makingCharge: 15,
    image: "https://images.pexels.com/photos/4889719/pexels-photo-4889719.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "گردنبند ظریف با آویز مروارید و زنجیر طلایی، ترکیب لطافت مروارید و درخشش طلا برای استایلی رمانتیک و شیک.",
    stock: 6,
    featured: false,
    rating: 4.7,
  },
  {
    name: "گردنبند هندسی مدرن",
    category: "necklace",
    karat: 18,
    weight: 6.8,
    makingCharge: 18,
    image: "https://images.pexels.com/photos/39450646/pexels-photo-39450646.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "طراحی هندسی مینیمال با خطوط تیز و فرم‌های مدرن؛ مناسب بانوانی که به دنبال استایل متفاوت و امروزی هستند.",
    stock: 3,
    featured: true,
    rating: 4.8,
  },
  {
    name: "گردنبند چندلایه لاکچری",
    category: "necklace",
    karat: 18,
    weight: 9.4,
    makingCharge: 14,
    image: "https://images.pexels.com/photos/13924051/pexels-photo-13924051.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "گردنبند چندلایه با زنجیرهای ظریف و آویزهای کوچک؛ ترند امسال برای استایل لایه‌ای و بوهمی.",
    stock: 5,
    featured: false,
    rating: 4.6,
  },
  {
    name: "انگشتر تک‌نگین الماس",
    category: "ring",
    karat: 18,
    weight: 4.2,
    makingCharge: 20,
    image: "https://images.pexels.com/photos/35657236/pexels-photo-35657236.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "انگشتر تک‌نگین با الماس تراش‌خورده و رکاب طلای ۱۸ عیار؛ نماد تعهد و انتخابی بی‌نقص برای خواستگاری.",
    stock: 2,
    featured: true,
    rating: 5.0,
  },
  {
    name: "حلقه ازدواج طلایی",
    category: "ring",
    karat: 18,
    weight: 5.5,
    makingCharge: 10,
    image: "https://images.pexels.com/photos/29624003/pexels-photo-29624003.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "جفت حلقه ازدواج با پرداخت مات و براق، طراحی ساده و ماندگار که سال‌ها همراه شما خواهد بود.",
    stock: 8,
    featured: false,
    rating: 4.8,
  },
  {
    name: "انگشتر فانتزی دست‌ساز",
    category: "ring",
    karat: 18,
    weight: 3.8,
    makingCharge: 22,
    image: "https://images.pexels.com/photos/8032249/pexels-photo-8032249.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "انگشتر فانتزی با طراحی دست‌ساز و جزئیات ظریف؛ هر قطعه یک اثر هنری منحصربه‌فرد است.",
    stock: 4,
    featured: false,
    rating: 4.5,
  },
  {
    name: "دستبند زنجیری ظریف",
    category: "bracelet",
    karat: 18,
    weight: 7.6,
    makingCharge: 13,
    image: "https://images.pexels.com/photos/12753202/pexels-photo-12753202.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "دستبند زنجیری با حلقه‌های به‌هم‌بافته و قفل ایمن؛ سبک، راحت و مناسب استفاده روزانه.",
    stock: 7,
    featured: true,
    rating: 4.7,
  },
  {
    name: "دستبند هندسی مینیمال",
    category: "bracelet",
    karat: 18,
    weight: 5.9,
    makingCharge: 16,
    image: "https://images.pexels.com/photos/29502321/pexels-photo-29502321.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "دستبند با فرم‌های هندسی و طراحی مینیمال؛ مکمل استایل مدرن و اداری شما.",
    stock: 5,
    featured: false,
    rating: 4.6,
  },
  {
    name: "دستبند شرقی مرواریدی",
    category: "bracelet",
    karat: 21,
    weight: 11.2,
    makingCharge: 17,
    image: "https://images.pexels.com/photos/6387623/pexels-photo-6387623.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "دستبند شرقی با تزئینات مروارید و کریستال، طلای ۲۱ عیار؛ جلوه‌ای اصیل و مجلل برای مراسم خاص.",
    stock: 3,
    featured: true,
    rating: 4.9,
  },
  {
    name: "گوشواره آویز مجلسی",
    category: "earring",
    karat: 18,
    weight: 3.2,
    makingCharge: 19,
    image: "https://images.pexels.com/photos/12320900/pexels-photo-12320900.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "گوشواره آویز با حرکت نرم و درخشش خیره‌کننده؛ انتخابی ایده‌آل برای مهمانی و مراسم.",
    stock: 6,
    featured: false,
    rating: 4.7,
  },
  {
    name: "سرویس کامل طلای آریا",
    category: "set",
    karat: 18,
    weight: 28.5,
    makingCharge: 11,
    image: "https://images.pexels.com/photos/29043373/pexels-photo-29043373.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "سرویس کامل شامل گردنبند، گوشواره، دستبند و انگشتر با طراحی هماهنگ؛ کالکشن ویژه عروس و هدیه‌های لوکس.",
    stock: 2,
    featured: true,
    rating: 5.0,
    oldPriceFactor: 1.08,
  },
  {
    name: "آویز گل بهاری",
    category: "necklace",
    karat: 18,
    weight: 5.1,
    makingCharge: 15,
    image: "https://images.pexels.com/photos/4735885/pexels-photo-4735885.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "آویز گل با گلبرگ‌های ظریف و جزئیات برجسته؛ نماد تازگی و لطافت برای هدیه دادن.",
    stock: 9,
    featured: false,
    rating: 4.4,
  },
  {
    name: "ست گردنبند و آویز سنگی",
    category: "set",
    karat: 18,
    weight: 14.8,
    makingCharge: 12,
    image: "https://images.pexels.com/photos/4735888/pexels-photo-4735888.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "ست گردنبند و آویز با سنگ‌های تزئینی و زنجیر طلایی؛ ترکیبی از ظرافت و وقار.",
    stock: 4,
    featured: false,
    rating: 4.6,
  },
  {
    name: "النگو کلاسیک سنتی",
    category: "bangle",
    karat: 18,
    weight: 15.3,
    makingCharge: 9,
    image: "https://images.pexels.com/photos/13219289/pexels-photo-13219289.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "النگو کلاسیک با سطح صاف و پرداخت براق؛ سرمایه‌گذاری‌ای مطمئن با اجرت پایین.",
    stock: 5,
    featured: false,
    rating: 4.8,
  },
  {
    name: "حلقه ست ازدواج",
    category: "ring",
    karat: 18,
    weight: 6.1,
    makingCharge: 12,
    image: "https://images.pexels.com/photos/6927690/pexels-photo-6927690.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "ست حلقه ازدواج با طراحی مکمل و هماهنگ؛ شروع زیبای زندگی مشترک.",
    stock: 6,
    featured: false,
    rating: 4.7,
  },
];

export const HERO_IMAGE =
  "https://images.pexels.com/photos/27257368/pexels-photo-27257368.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

export const CATEGORY_IMAGES: Record<string, string> = {
  necklace: "https://images.pexels.com/photos/29013500/pexels-photo-29013500.jpeg?auto=compress&cs=tinysrgb&dpr=1&fit=crop&h=200&w=280",
  bracelet: "https://images.pexels.com/photos/12753202/pexels-photo-12753202.jpeg?auto=compress&cs=tinysrgb&dpr=1&fit=crop&h=200&w=280",
  ring: "https://images.pexels.com/photos/29624003/pexels-photo-29624003.jpeg?auto=compress&cs=tinysrgb&dpr=1&fit=crop&h=200&w=280",
  earring: "https://images.pexels.com/photos/12320900/pexels-photo-12320900.jpeg?auto=compress&cs=tinysrgb&dpr=1&fit=crop&h=200&w=280",
  bangle: "https://images.pexels.com/photos/13219289/pexels-photo-13219289.jpeg?auto=compress&cs=tinysrgb&dpr=1&fit=crop&h=200&w=280",
  set: "https://images.pexels.com/photos/29043373/pexels-photo-29043373.jpeg?auto=compress&cs=tinysrgb&dpr=1&fit=crop&h=200&w=280",
};
