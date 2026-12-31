export type CategoryKey = "all" | "necklace" | "ring" | "earrings" | "bracelet" | "set";

export interface Product {
  id: number;
  name: string;
  category: Exclude<CategoryKey, "all">;
  categoryLabel: string;
  price: number;
  oldPrice?: number;
  weight: number;
  karat: 18 | 24;
  rating: number;
  reviews: number;
  image: string;
  badge?: "new" | "bestseller" | "sale" | "special";
  stone?: string;
  sku: string;
  sales: number;
  isNew: boolean;
}

export const CATEGORIES: { key: CategoryKey; label: string; image: string; tagline: string }[] = [
  {
    key: "necklace",
    label: "گردنبند و زنجیر",
    tagline: "از زنجیر کارتیه تا آویزهای نگین‌دار",
    image: "https://images.pexels.com/photos/10944923/pexels-photo-10944923.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  },
  {
    key: "ring",
    label: "انگشتر",
    tagline: "سولیتر، برلیان و طرح‌های مینیمال",
    image: "https://images.pexels.com/photos/30541185/pexels-photo-30541185.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
  {
    key: "earrings",
    label: "گوشواره",
    tagline: "حلقه‌ای، آویز و میخی ظریف",
    image: "https://images.pexels.com/photos/28716777/pexels-photo-28716777.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
  {
    key: "bracelet",
    label: "دستبند و النگو",
    tagline: "بافت حصیری و زنجیری لوکس",
    image: "https://images.pexels.com/photos/25227839/pexels-photo-25227839.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
  {
    key: "set",
    label: "سرویس و نیم‌ست",
    tagline: "سرویس عروس و نیم‌ست‌های مجلسی",
    image: "https://images.pexels.com/photos/37485302/pexels-photo-37485302.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "گردنبند طلا زنجیر کارتیه «رُزا»",
    category: "necklace",
    categoryLabel: "گردنبند و زنجیر",
    price: 58400000,
    weight: 7.82,
    karat: 18,
    rating: 4.9,
    reviews: 132,
    image: "https://images.pexels.com/photos/6964468/pexels-photo-6964468.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    badge: "bestseller",
    sku: "ZN-NK-1042",
    sales: 412,
    isNew: false,
  },
  {
    id: 2,
    name: "انگشتر طلا سولیتر نگین برلیان «ستاره»",
    category: "ring",
    categoryLabel: "انگشتر",
    price: 34900000,
    oldPrice: 41200000,
    weight: 3.45,
    karat: 18,
    rating: 5,
    reviews: 98,
    image: "https://images.pexels.com/photos/30541171/pexels-photo-30541171.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    badge: "sale",
    stone: "برلیان ۰٫۲۵ قیراط",
    sku: "ZN-RG-2210",
    sales: 286,
    isNew: false,
  },
  {
    id: 3,
    name: "گوشواره طلا حلقه‌ای مینیمال «حلقه نور»",
    category: "earrings",
    categoryLabel: "گوشواره",
    price: 12750000,
    weight: 1.94,
    karat: 18,
    rating: 4.7,
    reviews: 64,
    image: "https://images.pexels.com/photos/16935587/pexels-photo-16935587.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    sku: "ZN-ER-0875",
    sales: 198,
    isNew: true,
  },
  {
    id: 4,
    name: "دستبند طلا بافت حصیری «پیچک»",
    category: "bracelet",
    categoryLabel: "دستبند و النگو",
    price: 27300000,
    weight: 4.18,
    karat: 18,
    rating: 4.8,
    reviews: 87,
    image: "https://images.pexels.com/photos/34399150/pexels-photo-34399150.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    badge: "bestseller",
    sku: "ZN-BR-0631",
    sales: 354,
    isNew: false,
  },
  {
    id: 5,
    name: "سرویس طلای عروس «مِهر» با نگین‌کاری دستی",
    category: "set",
    categoryLabel: "سرویس و نیم‌ست",
    price: 186000000,
    oldPrice: 205000000,
    weight: 28.6,
    karat: 18,
    rating: 5,
    reviews: 41,
    image: "https://images.pexels.com/photos/29038003/pexels-photo-29038003.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    badge: "special",
    stone: "یاقوت و زمرد مصنوعی آزمایشگاهی",
    sku: "ZN-ST-3018",
    sales: 67,
    isNew: false,
  },
  {
    id: 6,
    name: "گردنبند طلا آویز قلب «دل‌آرا»",
    category: "necklace",
    categoryLabel: "گردنبند و زنجیر",
    price: 9860000,
    weight: 1.52,
    karat: 18,
    rating: 4.6,
    reviews: 153,
    image: "https://images.pexels.com/photos/16935588/pexels-photo-16935588.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    sku: "ZN-NK-1177",
    sales: 264,
    isNew: true,
  },
  {
    id: 7,
    name: "انگشتر طلا طرح گل «ونکلیف»",
    category: "ring",
    categoryLabel: "انگشتر",
    price: 21450000,
    weight: 3.08,
    karat: 18,
    rating: 4.8,
    reviews: 76,
    image: "https://images.pexels.com/photos/30541177/pexels-photo-30541177.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    sku: "ZN-RG-2354",
    sales: 171,
    isNew: false,
  },
  {
    id: 8,
    name: "نیم‌ست طلا مروارید پرورشی «صدف»",
    category: "set",
    categoryLabel: "سرویس و نیم‌ست",
    price: 74200000,
    weight: 11.35,
    karat: 18,
    rating: 4.9,
    reviews: 58,
    image: "https://images.pexels.com/photos/13595802/pexels-photo-13595802.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    badge: "new",
    stone: "مروارید پرورشی آب شیرین",
    sku: "ZN-ST-3120",
    sales: 93,
    isNew: true,
  },
  {
    id: 9,
    name: "گوشواره طلا آویز «جومکا» دست‌ساز",
    category: "earrings",
    categoryLabel: "گوشواره",
    price: 18900000,
    oldPrice: 22400000,
    weight: 2.87,
    karat: 18,
    rating: 4.7,
    reviews: 49,
    image: "https://images.pexels.com/photos/37601639/pexels-photo-37601639.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    badge: "sale",
    sku: "ZN-ER-0912",
    sales: 142,
    isNew: false,
  },
  {
    id: 10,
    name: "دستبند طلا زنجیری کارتیه «پیوند»",
    category: "bracelet",
    categoryLabel: "دستبند و النگو",
    price: 42600000,
    weight: 6.44,
    karat: 18,
    rating: 4.8,
    reviews: 111,
    image: "https://images.pexels.com/photos/8183945/pexels-photo-8183945.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    sku: "ZN-BR-0708",
    sales: 229,
    isNew: false,
  },
  {
    id: 11,
    name: "گردنبند طلا نگین الماس «امپراتور»",
    category: "necklace",
    categoryLabel: "گردنبند و زنجیر",
    price: 96500000,
    weight: 9.76,
    karat: 18,
    rating: 5,
    reviews: 37,
    image: "https://images.pexels.com/photos/24815712/pexels-photo-24815712.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    badge: "special",
    stone: "الماس تراش برلیان ۰٫۴۰ قیراط",
    sku: "ZN-NK-1290",
    sales: 54,
    isNew: true,
  },
  {
    id: 12,
    name: "انگشتر طلا و مروارید «نگین ماه»",
    category: "ring",
    categoryLabel: "انگشتر",
    price: 16300000,
    weight: 2.41,
    karat: 18,
    rating: 4.6,
    reviews: 82,
    image: "https://images.pexels.com/photos/31605847/pexels-photo-31605847.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    stone: "مروارید و نگین زیرکن",
    sku: "ZN-RG-2471",
    sales: 158,
    isNew: false,
  },
  {
    id: 13,
    name: "گردنبند طلا آویز ماه‌سنگ «مهتاب»",
    category: "necklace",
    categoryLabel: "گردنبند و زنجیر",
    price: 14280000,
    oldPrice: 16900000,
    weight: 2.13,
    karat: 18,
    rating: 4.7,
    reviews: 95,
    image: "https://images.pexels.com/photos/34372565/pexels-photo-34372565.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    badge: "sale",
    stone: "ماه‌سنگ طبیعی سریلانکا",
    sku: "ZN-NK-1333",
    sales: 187,
    isNew: false,
  },
  {
    id: 14,
    name: "گوشواره طلا مارپیچ «موج»",
    category: "earrings",
    categoryLabel: "گوشواره",
    price: 11940000,
    weight: 1.78,
    karat: 18,
    rating: 4.5,
    reviews: 43,
    image: "https://images.pexels.com/photos/15785485/pexels-photo-15785485.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    badge: "new",
    sku: "ZN-ER-1044",
    sales: 76,
    isNew: true,
  },
  {
    id: 15,
    name: "سرویس طلای سنتی «نگار» جعبه مخمل",
    category: "set",
    categoryLabel: "سرویس و نیم‌ست",
    price: 154000000,
    weight: 23.9,
    karat: 18,
    rating: 4.9,
    reviews: 29,
    image: "https://images.pexels.com/photos/32077584/pexels-photo-32077584.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    sku: "ZN-ST-3266",
    sales: 48,
    isNew: false,
  },
  {
    id: 16,
    name: "انگشتر طلا الماس تک‌نگین «آفتاب»",
    category: "ring",
    categoryLabel: "انگشتر",
    price: 52700000,
    oldPrice: 58900000,
    weight: 4.62,
    karat: 18,
    rating: 5,
    reviews: 67,
    image: "https://images.pexels.com/photos/2849742/pexels-photo-2849742.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    badge: "bestseller",
    stone: "الماس ۰٫۳۰ قیراط با شناسنامه GIA",
    sku: "ZN-RG-2598",
    sales: 203,
    isNew: false,
  },
];

export interface TickerItem {
  label: string;
  value: string;
  change: number; // percent, negative = down
}

export const GOLD_TICKER: TickerItem[] = [
  { label: "طلای ۱۸ عیار (گرم)", value: "۷٬۵۱۲٬۰۰۰ تومان", change: 0.84 },
  { label: "طلای ۲۴ عیار (گرم)", value: "۱۰٬۰۱۶٬۰۰۰ تومان", change: 0.81 },
  { label: "مثقال طلا", value: "۳۲٬۵۴۰٬۰۰۰ تومان", change: 0.79 },
  { label: "سکه امامی", value: "۸۳٬۴۵۰٬۰۰۰ تومان", change: 1.12 },
  { label: "سکه بهار آزادی", value: "۷۹٬۸۰۰٬۰۰۰ تومان", change: 0.95 },
  { label: "نیم سکه", value: "۴۵٬۲۰۰٬۰۰۰ تومان", change: -0.34 },
  { label: "ربع سکه", value: "۲۳٬۹۰۰٬۰۰۰ تومان", change: 0.42 },
  { label: "اونس جهانی طلا", value: "۲٬۹۱۴ دلار", change: 0.57 },
];

export const GOLD_PER_GRAM = 7512000;

export interface Testimonial {
  name: string;
  city: string;
  text: string;
  product: string;
  rating: number;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "سارا محمدی",
    city: "تهران",
    text: "سرویس عروسم را از زرین خریدم. کیفیت ساخت و ظرافت نگین‌کاری واقعاً بی‌نظیر بود؛ فاکتور رسمی و بسته‌بندی هدیه هم همه‌چیز را کامل کرد. همه مهمان‌ها ازم پرسیدن از کجا خریدم!",
    product: "سرویس طلای عروس «مِهر»",
    rating: 5,
  },
  {
    name: "مریم کاظمی",
    city: "اصفهان",
    text: "برای تولد مادرم گردنبند خریدم، کمتر از ۴۸ ساعت با بیمه کامل به دستم رسید. پشتیبانی برای انتخاب سایز و مدل خیلی صبورانه راهنمایی کرد. حتماً خرید بعدیم هم از اینجاست.",
    product: "گردنبند طلا زنجیر کارتیه «رُزا»",
    rating: 5,
  },
  {
    name: "نیلوفر رضایی",
    city: "شیراز",
    text: "انگشتر سولیترم دقیقاً همون چیزی شد که توی عکس دیده بودم، حتی درخشان‌تر! امکان تعویض سایز رایگان هم خیالم را راحت کرد. قیمت هم نسبت به بازار منصفانه‌تر بود.",
    product: "انگشتر طلا سولیتر «ستاره»",
    rating: 5,
  },
];

export const LOOKBOOK: string[] = [
  "https://images.pexels.com/photos/4155254/pexels-photo-4155254.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "https://images.pexels.com/photos/13219289/pexels-photo-13219289.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "https://images.pexels.com/photos/4938199/pexels-photo-4938199.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "https://images.pexels.com/photos/27357192/pexels-photo-27357192.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "https://images.pexels.com/photos/15064041/pexels-photo-15064041.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  "https://images.pexels.com/photos/13292930/pexels-photo-13292930.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
];
