import { sql } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  coupons,
  products,
  reviews,
  type ProductSpec,
} from "@/db/schema";

type SeedProduct = {
  name: string;
  slug: string;
  brand: string;
  category: string;
  price: number;
  salePrice?: number;
  stock: number;
  rating: number;
  reviewCount: number;
  shortDescription: string;
  description: string;
  specs: ProductSpec[];
  colors: string[];
  imageUrl: string;
  badge?: string;
  isFeatured?: boolean;
};

const seedCategories = [
  {
    name: "گوشی موبایل",
    slug: "mobile",
    icon: "📱",
    description: "پرچمداران و میان‌رده‌های بازار با گارانتی رسمی",
    sortOrder: 1,
  },
  {
    name: "هدفون و ایرباد",
    slug: "audio",
    icon: "🎧",
    description: "صدای بی‌نقص برای موسیقی و مکالمه",
    sortOrder: 2,
  },
  {
    name: "ساعت هوشمند",
    slug: "watch",
    icon: "⌚",
    description: "سلامت و اعلان‌ها روی مچ دست شما",
    sortOrder: 3,
  },
  {
    name: "شارژر و پاوربانک",
    slug: "power",
    icon: "🔌",
    description: "انرژی همیشه همراه، با شارژ سریع",
    sortOrder: 4,
  },
];

const seedProducts: SeedProduct[] = [
  {
    name: "گوشی اپل iPhone 16 Pro Max ظرفیت ۲۵۶ گیگابایت",
    slug: "iphone-16-pro-max-256",
    brand: "اپل",
    category: "mobile",
    price: 94500000,
    salePrice: 89900000,
    stock: 7,
    rating: 4.9,
    reviewCount: 128,
    shortDescription: "تیتانیوم گرید ۵، تراشه A18 Pro و دوربین ۴۸ مگاپیکسلی",
    description:
      "آیفون ۱۶ پرو مکس پرچمدار اپل با بدنه تیتانیومی سبک، نمایشگر ۶.۹ اینچی Super Retina XDR با نرخ نوسازی ۱۲۰ هرتز و تراشه A18 Pro تجربه‌ای بی‌رقیب از سرعت و کیفیت تصویر می‌سازد. سیستم دوربین سه‌گانه با سنسور اصلی ۴۸ مگاپیکسلی و قابلیت فیلم‌برداری ۴K/۱۲۰ فریم، همراه با باتری پرمصرف و شارژ سریع ۴۵ واتی، این گوشی را به انتخاب اول حرفه‌ای‌ها تبدیل کرده است.",
    specs: [
      { label: "نمایشگر", value: "۶.۹ اینچ Super Retina XDR – 120Hz" },
      { label: "پردازنده", value: "Apple A18 Pro" },
      { label: "حافظه", value: "۲۵۶ گیگابایت رم ۸ گیگابایت" },
      { label: "دوربین", value: "۴۸ + ۴۸ + ۱۲ مگاپیکسل" },
      { label: "باتری", value: "۴۶۸۵ میلی‌آمپر ساعت" },
      { label: "گارانتی", value: "۱۸ ماه گارانتی رسمی" },
    ],
    colors: ["تیتانیوم مشکی", "تیتانیوم طبیعی", "تیتانیوم صحرایی"],
    imageUrl: "/images/phone-black.jpg",
    badge: "پرفروش‌ترین",
    isFeatured: true,
  },
  {
    name: "گوشی اپل iPhone 16 ظرفیت ۱۲۸ گیگابایت",
    slug: "iphone-16-128",
    brand: "اپل",
    category: "mobile",
    price: 62900000,
    salePrice: 59400000,
    stock: 12,
    rating: 4.7,
    reviewCount: 86,
    shortDescription: "تراشه A18، دکمه کنترل دوربین و باتری بهبود یافته",
    description:
      "آیفون ۱۶ با تراشه A18 و دوربین دوگانه ۴۸ مگاپیکسلی، انتخابی هوشمندانه برای کسانی است که قدرت پرچمدار را با قیمتی متعادل‌تر می‌خواهند. دکمه جدید Camera Control ثبت لحظه‌ها را ساده‌تر کرده و باتری بزرگ‌تر مصرف روزانه را پوشش می‌دهد.",
    specs: [
      { label: "نمایشگر", value: "۶.۱ اینچ Super Retina XDR" },
      { label: "پردازنده", value: "Apple A18" },
      { label: "حافظه", value: "۱۲۸ گیگابایت رم ۸ گیگابایت" },
      { label: "دوربین", value: "۴۸ + ۱۲ مگاپیکسل" },
      { label: "گارانتی", value: "۱۸ ماه گارانتی رسمی" },
    ],
    colors: ["آبی روشن", "صورتی", "مشکی"],
    imageUrl: "/images/phone-gold.jpg",
    isFeatured: true,
  },
  {
    name: "گوشی اپل iPhone 15 ظرفیت ۱۲۸ گیگابایت",
    slug: "iphone-15-128",
    brand: "اپل",
    category: "mobile",
    price: 48900000,
    salePrice: 46200000,
    stock: 9,
    rating: 4.6,
    reviewCount: 214,
    shortDescription: "پورت USB-C، Dynamic Island و دوربین ۴۸ مگاپیکسلی",
    description:
      "آیفون ۱۵ با طراحی شیشه‌ای-آلومینیومی، Dynamic Island و پورت USB-C تجربه‌ای مدرن را با قیمتی منطقی ارائه می‌دهد. تراشه A16 Bionic همچنان یکی از سریع‌ترین پردازنده‌های بازار است.",
    specs: [
      { label: "نمایشگر", value: "۶.۱ اینچ Super Retina XDR" },
      { label: "پردازنده", value: "Apple A16 Bionic" },
      { label: "حافظه", value: "۱۲۸ گیگابایت رم ۶ گیگابایت" },
      { label: "دوربین", value: "۴۸ + ۱۲ مگاپیکسل" },
      { label: "گارانتی", value: "۱۲ ماه گارانتی رسمی" },
    ],
    colors: ["آبی", "مشکی", "سبز"],
    imageUrl: "/images/phone-blue.jpg",
  },
  {
    name: "گوشی سامسونگ Galaxy S25 Ultra ظرفیت ۵۱۲ گیگابایت",
    slug: "galaxy-s25-ultra-512",
    brand: "سامسونگ",
    category: "mobile",
    price: 82900000,
    salePrice: 78500000,
    stock: 5,
    rating: 4.8,
    reviewCount: 97,
    shortDescription: "قلم S Pen، دوربین ۲۰۰ مگاپیکسل و نمایشگر ۶.۹ اینچی",
    description:
      "گلکسی S25 اولترا با دوربین اصلی ۲۰۰ مگاپیکسلی، تراشه Snapdragon 8 Elite و قلم هوشمند S Pen، کامل‌ترین گوشی اندرویدی بازار است. بدنه تیتانیومی و گلس Gorilla Armor 2 دوام بی‌نظیری ایجاد می‌کنند.",
    specs: [
      { label: "نمایشگر", value: "۶.۹ اینچ Dynamic AMOLED 2X – 120Hz" },
      { label: "پردازنده", value: "Snapdragon 8 Elite" },
      { label: "حافظه", value: "۵۱۲ گیگابایت رم ۱۲ گیگابایت" },
      { label: "دوربین", value: "۲۰۰ + ۵۰ + ۵۰ + ۱۰ مگاپیکسل" },
      { label: "باتری", value: "۵۰۰۰ میلی‌آمپر ساعت" },
      { label: "گارانتی", value: "۱۸ ماه گارانتی رسمی" },
    ],
    colors: ["تیتانیوم مشکی", "تیتانیوم خاکستری", "آبی"],
    imageUrl: "/images/phone-blue.jpg",
    badge: "پرچمدار",
    isFeatured: true,
  },
  {
    name: "گوشی سامسونگ Galaxy S25 ظرفیت ۲۵۶ گیگابایت",
    slug: "galaxy-s25-256",
    brand: "سامسونگ",
    category: "mobile",
    price: 61500000,
    stock: 8,
    rating: 4.6,
    reviewCount: 64,
    shortDescription: "بدنه جمع‌وجور، هوش مصنوعی Galaxy AI و تراشه ۸ الیت",
    description:
      "گلکسی S25 با نمایشگر ۶.۲ اینچی و بدنه سبک، قدرتمندترین گوشی جمع‌وجور بازار است. قابلیت‌های Galaxy AI مانند ترجمه همزمان و ویرایش عکس هوشمند تجربه کاری و روزمره را متحول می‌کند.",
    specs: [
      { label: "نمایشگر", value: "۶.۲ اینچ Dynamic AMOLED 2X" },
      { label: "پردازنده", value: "Snapdragon 8 Elite" },
      { label: "حافظه", value: "۲۵۶ گیگابایت رم ۱۲ گیگابایت" },
      { label: "دوربین", value: "۵۰ + ۱۰ + ۱۲ مگاپیکسل" },
      { label: "گارانتی", value: "۱۸ ماه گارانتی رسمی" },
    ],
    colors: ["مشکی", "نقره‌ای", "سرمه‌ای"],
    imageUrl: "/images/phone-black.jpg",
  },
  {
    name: "گوشی سامسونگ Galaxy A56 ظرفیت ۱۲۸ گیگابایت",
    slug: "galaxy-a56-128",
    brand: "سامسونگ",
    category: "mobile",
    price: 24800000,
    salePrice: 23100000,
    stock: 21,
    rating: 4.4,
    reviewCount: 152,
    shortDescription: "بهترین انتخاب میان‌رده با باتری ۵۰۰۰ و نمایشگر ۱۲۰ هرتز",
    description:
      "گلکسی A56 با بدنه ضدآب IP67، نمایشگر Super AMOLED ۱۲۰ هرتز و چهار سال آپدیت سیستم‌عامل، یک میان‌رده مطمئن برای استفاده چندساله است.",
    specs: [
      { label: "نمایشگر", value: "۶.۷ اینچ Super AMOLED – 120Hz" },
      { label: "پردازنده", value: "Exynos 1580" },
      { label: "حافظه", value: "۱۲۸ گیگابایت رم ۸ گیگابایت" },
      { label: "دوربین", value: "۵۰ + ۱۲ + ۵ مگاپیکسل" },
      { label: "باتری", value: "۵۰۰۰ میلی‌آمپر ساعت" },
    ],
    colors: ["مشکی", "سبز نعنایی", "صورتی"],
    imageUrl: "/images/phone-green.jpg",
  },
  {
    name: "گوشی شیائومی 15 Ultra ظرفیت ۵۱۲ گیگابایت",
    slug: "xiaomi-15-ultra-512",
    brand: "شیائومی",
    category: "mobile",
    price: 71000000,
    salePrice: 66900000,
    stock: 4,
    rating: 4.7,
    reviewCount: 41,
    shortDescription: "دوربین لایکا با سنسور یک اینچی و شارژ ۹۰ واتی",
    description:
      "شیائومی ۱۵ اولترا با همکاری لایکا و سنسور یک اینچی، عکاسی حرفه‌ای را در جیب شما می‌گذارد. شارژ سریع ۹۰ واتی در ۳۵ دقیقه باتری ۶۰۰۰ میلی‌آمپری را پر می‌کند.",
    specs: [
      { label: "نمایشگر", value: "۶.۷۳ اینچ AMOLED – 120Hz" },
      { label: "پردازنده", value: "Snapdragon 8 Elite" },
      { label: "حافظه", value: "۵۱۲ گیگابایت رم ۱۶ گیگابایت" },
      { label: "دوربین", value: "۵۰ + ۲۰۰ + ۵۰ + ۵۰ مگاپیکسل" },
      { label: "باتری", value: "۶۰۰۰ میلی‌آمپر ساعت" },
    ],
    colors: ["مشکی", "سفید", "نقره‌ای"],
    imageUrl: "/images/phone-gold.jpg",
    isFeatured: true,
  },
  {
    name: "گوشی شیائومی Redmi Note 14 Pro ظرفیت ۲۵۶ گیگابایت",
    slug: "redmi-note-14-pro-256",
    brand: "شیائومی",
    category: "mobile",
    price: 17600000,
    stock: 26,
    rating: 4.3,
    reviewCount: 189,
    shortDescription: "بهترین گوشی اقتصادی با دوربین ۲۰۰ مگاپیکسلی",
    description:
      "ردمی نوت ۱۴ پرو با دوربین ۲۰۰ مگاپیکسلی، نمایشگر خمیده AMOLED و شارژ سریع ۶۷ واتی، پرفروش‌ترین گوشی اقتصادی بازار ایران است.",
    specs: [
      { label: "نمایشگر", value: "۶.۶۷ اینچ AMOLED – 120Hz" },
      { label: "پردازنده", value: "MediaTek Dimensity 7300" },
      { label: "حافظه", value: "۲۵۶ گیگابایت رم ۸ گیگابایت" },
      { label: "دوربین", value: "۲۰۰ + ۸ + ۲ مگاپیکسل" },
      { label: "باتری", value: "۵۵۰۰ میلی‌آمپر ساعت" },
    ],
    colors: ["مشکی", "بنفش", "سبز"],
    imageUrl: "/images/phone-green.jpg",
  },
  {
    name: "گوشی گوگل Pixel 9 Pro ظرفیت ۲۵۶ گیگابایت",
    slug: "pixel-9-pro-256",
    brand: "گوگل",
    category: "mobile",
    price: 58000000,
    salePrice: 54900000,
    stock: 6,
    rating: 4.6,
    reviewCount: 33,
    shortDescription: "بهترین دوربین محاسباتی و اندروید خالص با Gemini",
    description:
      "پیکسل ۹ پرو با تراشه Tensor G4 و دستیار هوشمند Gemini، بهترین تجربه عکاسی محاسباتی و اندروید خالص را ارائه می‌دهد. هفت سال آپدیت سیستم‌عامل تضمین شده است.",
    specs: [
      { label: "نمایشگر", value: "۶.۳ اینچ LTPO OLED – 120Hz" },
      { label: "پردازنده", value: "Google Tensor G4" },
      { label: "حافظه", value: "۲۵۶ گیگابایت رم ۱۶ گیگابایت" },
      { label: "دوربین", value: "۵۰ + ۴۸ + ۴۸ مگاپیکسل" },
      { label: "گارانتی", value: "۱۲ ماه گارانتی فروشگاه" },
    ],
    colors: ["مشکی", "کرم", "سبز"],
    imageUrl: "/images/phone-black.jpg",
  },
  {
    name: "ایرباد اپل AirPods Pro 2 با پورت USB-C",
    slug: "airpods-pro-2",
    brand: "اپل",
    category: "audio",
    price: 9200000,
    salePrice: 8450000,
    stock: 18,
    rating: 4.8,
    reviewCount: 143,
    shortDescription: "حذف نویز فعال دو برابر قوی‌تر و صدای فضایی",
    description:
      "ایرپاد پرو ۲ با تراشه H2، حذف نویز فعال نسل جدید و حالت Shazam داخلی، بهترین همراه آیفون شماست. کیس شارژ MagSafe با اسپیکر یاب، پیدا کردن ایرباد را ساده می‌کند.",
    specs: [
      { label: "نوع", value: "In-Ear بی‌سیم" },
      { label: "حذف نویز", value: "ANC نسل دوم" },
      { label: "باتری", value: "تا ۶ ساعت + ۳۰ ساعت با کیس" },
      { label: "اتصال", value: "Bluetooth 5.3" },
    ],
    colors: ["سفید"],
    imageUrl: "/images/accessory-earbuds.jpg",
    badge: "پیشنهاد ویژه",
    isFeatured: true,
  },
  {
    name: "ایرباد سامسونگ Galaxy Buds 3 Pro",
    slug: "galaxy-buds-3-pro",
    brand: "سامسونگ",
    category: "audio",
    price: 6400000,
    stock: 14,
    rating: 4.5,
    reviewCount: 57,
    shortDescription: "صدای Hi-Fi ۲۴ بیتی و طراحی ساقه‌ای مدرن",
    description:
      "گلکسی بادز ۳ پرو با درایور دوگانه، صدای ۲۴ بیتی Hi-Fi و ترجمه همزمان Galaxy AI تجربه‌ای کامل برای کاربران سامسونگ می‌سازد.",
    specs: [
      { label: "نوع", value: "In-Ear بی‌سیم" },
      { label: "حذف نویز", value: "ANC هوشمند" },
      { label: "باتری", value: "تا ۷ ساعت + ۳۰ ساعت با کیس" },
      { label: "مقاومت", value: "IP57" },
    ],
    colors: ["نقره‌ای", "مشکی"],
    imageUrl: "/images/accessory-earbuds.jpg",
  },
  {
    name: "ساعت هوشمند اپل Watch Series 10 سایز ۴۶ میلی‌متر",
    slug: "apple-watch-series-10-46",
    brand: "اپل",
    category: "watch",
    price: 34500000,
    salePrice: 32900000,
    stock: 10,
    rating: 4.7,
    reviewCount: 72,
    shortDescription: "نمایشگر بزرگ‌تر OLED، بدنه نازک‌تر و سنسور خواب",
    description:
      "اپل واچ سری ۱۰ با نمایشگر Wide-angle OLED و بدنه تنها ۹.۷ میلی‌متری، نازک‌ترین ساعت اپل تا امروز است. سنسور آپنه خواب و شارژ سریع ۸۰ درصدی در ۳۰ دقیقه از ویژگی‌های آن است.",
    specs: [
      { label: "نمایشگر", value: "OLED همیشه روشن ۴۶ میلی‌متر" },
      { label: "باتری", value: "تا ۱۸ ساعت" },
      { label: "مقاومت", value: "۵۰ متر آب‌بندی" },
      { label: "سنسورها", value: "ضربان قلب، ECG، اکسیژن خون" },
    ],
    colors: ["مشکی جت", "نقره‌ای", "رزگلد"],
    imageUrl: "/images/accessory-watch.jpg",
    isFeatured: true,
  },
  {
    name: "ساعت هوشمند سامسونگ Galaxy Watch 7 سایز ۴۴ میلی‌متر",
    slug: "galaxy-watch-7-44",
    brand: "سامسونگ",
    category: "watch",
    price: 19800000,
    stock: 13,
    rating: 4.4,
    reviewCount: 48,
    shortDescription: "سنسور BioActive، تحلیل خواب و Wear OS 5",
    description:
      "گلکسی واچ ۷ با سنسور BioActive نسل جدید، پایش دقیق خواب و ترکیب بدن را ارائه می‌دهد. صفحه Super AMOLED روشن و باتری ۴۰ ساعته آن را برای استفاده روزمره ایده‌آل کرده است.",
    specs: [
      { label: "نمایشگر", value: "Super AMOLED ۱.۵ اینچ" },
      { label: "باتری", value: "۴۲۵ میلی‌آمپر ساعت" },
      { label: "سیستم‌عامل", value: "Wear OS 5" },
      { label: "مقاومت", value: "IP68 + 5ATM" },
    ],
    colors: ["مشکی", "نقره‌ای", "سبز"],
    imageUrl: "/images/accessory-watch.jpg",
  },
  {
    name: "شارژر دیواری ۶۵ وات GaN با کابل USB-C",
    slug: "gan-charger-65w",
    brand: "انکر",
    category: "power",
    price: 1850000,
    salePrice: 1490000,
    stock: 40,
    rating: 4.6,
    reviewCount: 205,
    shortDescription: "سه پورت، شارژ سریع همزمان سه دستگاه",
    description:
      "شارژر ۶۵ واتی GaN با فناوری PowerIQ 4.0 سه دستگاه را همزمان با حداکثر سرعت شارژ می‌کند. ابعاد جمع‌وجور و محافظت چندلایه در برابر نوسان برق از مزایای آن است.",
    specs: [
      { label: "توان", value: "۶۵ وات" },
      { label: "پورت‌ها", value: "۲× USB-C + ۱× USB-A" },
      { label: "فناوری", value: "GaN Prime + PD 3.1" },
      { label: "محتویات", value: "شارژر + کابل ۱۰۰ واتی ۱.۵ متری" },
    ],
    colors: ["سفید", "مشکی"],
    imageUrl: "/images/accessory-charger.jpg",
    badge: "تخفیف‌دار",
  },
  {
    name: "پاوربانک ۲۰۰۰۰ میلی‌آمپر با شارژ سریع ۶۵ وات",
    slug: "powerbank-20000-65w",
    brand: "بیسوس",
    category: "power",
    price: 2300000,
    stock: 25,
    rating: 4.5,
    reviewCount: 118,
    shortDescription: "ظرفیت بالا با نمایشگر دیجیتال و شارژ لپ‌تاپ",
    description:
      "پاوربانک ۲۰ هزار میلی‌آمپری با توان ۶۵ وات قادر به شارژ لپ‌تاپ‌های USB-C است. نمایشگر دیجیتال درصد شارژ باقی‌مانده را دقیق نشان می‌دهد.",
    specs: [
      { label: "ظرفیت", value: "۲۰۰۰۰ میلی‌آمپر ساعت" },
      { label: "توان خروجی", value: "۶۵ وات" },
      { label: "پورت‌ها", value: "۲× USB-C + ۱× USB-A" },
      { label: "وزن", value: "۴۲۰ گرم" },
    ],
    colors: ["مشکی", "آبی"],
    imageUrl: "/images/accessory-charger.jpg",
  },
  {
    name: "پایه نگهدارنده مغناطیسی MagSafe با شارژ سریع ۱۵ وات",
    slug: "magsafe-stand-15w",
    brand: "انکر",
    category: "power",
    price: 1450000,
    salePrice: 1190000,
    stock: 30,
    rating: 4.3,
    reviewCount: 61,
    shortDescription: "نگهدارنده رومیزی با زاویه قابل تنظیم",
    description:
      "پایه مغناطیسی MagSafe با آهنرباهای قوی، گوشی را در حالت افقی یا عمودی نگه می‌دارد و با توان ۱۵ وات شارژ سریع را فراهم می‌کند. مناسب میز کار و شب‌های شارژ.",
    specs: [
      { label: "توان", value: "۱۵ وات" },
      { label: "سازگاری", value: "iPhone 12 و جدیدتر" },
      { label: "جنس", value: "آلومینیوم + سیلیکون" },
      { label: "محتویات", value: "پایه + کابل ۱.۵ متری" },
    ],
    colors: ["نقره‌ای", "مشکی"],
    imageUrl: "/images/accessory-charger.jpg",
  },
];

const seedReviews = [
  {
    slug: "iphone-16-pro-max-256",
    author: "محمدرضا کاظمی",
    rating: 5,
    body: "کیفیت ساخت فوق‌العاده‌ست، دوربین در نور کم واقعاً بهتر از نسل قبل شده. ارسال هم کمتر از ۲۴ ساعت طول کشید.",
  },
  {
    slug: "iphone-16-pro-max-256",
    author: "سارا احمدی",
    rating: 4,
    body: "گوشی عالیه ولی قیمت کمی بالاست. بسته‌بندی و گارانتی کاملاً رسمی بود.",
  },
  {
    slug: "galaxy-s25-ultra-512",
    author: "امیر حسینی",
    rating: 5,
    body: "قلم S Pen برای یادداشت‌برداری در جلسات بی‌نظیره. نمایشگر زیر نور آفتاب هم کاملاً خواناست.",
  },
  {
    slug: "galaxy-a56-128",
    author: "نگار رستمی",
    rating: 4,
    body: "در این قیمت بهترین گزینه‌ست، باتری تا شب راحت می‌رسه و بدنه ضدآب بودنش خیال آدم رو راحت می‌کنه.",
  },
  {
    slug: "airpods-pro-2",
    author: "پویا صادقی",
    rating: 5,
    body: "حذف نویزش باورنکردنیه، توی مترو تقریباً هیچ صدایی نمی‌شنوم. اورجینال بود و سریال چک شد.",
  },
  {
    slug: "gan-charger-65w",
    author: "الهام نوری",
    rating: 5,
    body: "هم گوشی هم لپ‌تاپ رو با هم شارژ می‌کنه و داغ هم نمی‌شه. خرید خوبی بود.",
  },
];

let seedPromise: Promise<void> | null = null;

async function runSeed() {
  // چند ورکرِ `next build` می‌توانند هم‌زمان seed را اجرا کنند؛ قفل مشورتیِ تراکنشی
  // باعث می‌شود فقط یکی داده‌ها را وارد کند و بقیه بعد از آن سریع رد شوند.
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(748219302)`);

  const existing = await tx.select({ id: products.id }).from(products).limit(1);
  if (existing.length > 0) return;

  const insertedCategories = await tx
    .insert(categories)
    .values(seedCategories)
    .onConflictDoNothing()
    .returning();

  const categoryMap = new Map(
    insertedCategories.map((category) => [category.slug, category.id]),
  );

  if (categoryMap.size === 0) {
    const all = await tx.select().from(categories);
    for (const category of all) categoryMap.set(category.slug, category.id);
  }

  const insertedProducts = await tx
    .insert(products)
    .values(
      seedProducts.map((product) => ({
        name: product.name,
        slug: product.slug,
        brand: product.brand,
        categoryId: categoryMap.get(product.category) ?? 1,
        price: product.price,
        salePrice: product.salePrice ?? null,
        stock: product.stock,
        rating: product.rating,
        reviewCount: product.reviewCount,
        shortDescription: product.shortDescription,
        description: product.description,
        specs: product.specs,
        colors: product.colors,
        imageUrl: product.imageUrl,
        badge: product.badge ?? null,
        isFeatured: product.isFeatured ?? false,
      })),
    )
    .onConflictDoNothing()
    .returning({ id: products.id, slug: products.slug });

  const productMap = new Map(
    insertedProducts.map((product) => [product.slug, product.id]),
  );

  const reviewRows = seedReviews
    .map((review) => {
      const productId = productMap.get(review.slug);
      if (!productId) return null;
      return {
        productId,
        author: review.author,
        rating: review.rating,
        body: review.body,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  if (reviewRows.length > 0) {
    await tx.insert(reviews).values(reviewRows);
  }

  await tx
    .insert(coupons)
    .values([
      { code: "WELCOME10", percent: 10, minTotal: 5000000 },
      { code: "NOWRUZ15", percent: 15, minTotal: 20000000 },
    ])
    .onConflictDoNothing();

  // A couple of demo orders so the admin dashboard is not empty.
  await tx.execute(sql`
    insert into orders (code, customer_name, phone, province, city, address, postal_code,
      payment_method, shipping_method, subtotal, discount, shipping_cost, total, status, created_at)
    values
      ('WP-100241', 'زهرا موسوی', '09121234567', 'تهران', 'تهران', 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۴', '1594733111',
       'online', 'express', 92900000, 0, 0, 92900000, 'delivered', now() - interval '6 days'),
      ('WP-100242', 'علی رضایی', '09351112233', 'اصفهان', 'اصفهان', 'خیابان چهارباغ بالا، برج آسمان، طبقه ۷', '8134567890',
       'cod', 'standard', 24800000, 2480000, 89000, 22409000, 'processing', now() - interval '2 days')
    on conflict (code) do nothing;
  `);

  const demoOrders = await tx.execute<{ id: number; code: string }>(sql`
    select id, code from orders where code in ('WP-100241', 'WP-100242')
  `);

  for (const row of demoOrders.rows) {
    const items =
      row.code === "WP-100241"
        ? [
            { slug: "iphone-16-pro-max-256", name: "گوشی اپل iPhone 16 Pro Max ظرفیت ۲۵۶ گیگابایت", brand: "اپل", imageUrl: "/images/phone-black.jpg", price: 89900000, quantity: 1 },
            { slug: "gan-charger-65w", name: "شارژر دیواری ۶۵ وات GaN با کابل USB-C", brand: "انکر", imageUrl: "/images/accessory-charger.jpg", price: 1490000, quantity: 2 },
          ]
        : [
            { slug: "galaxy-a56-128", name: "گوشی سامسونگ Galaxy A56 ظرفیت ۱۲۸ گیگابایت", brand: "سامسونگ", imageUrl: "/images/phone-green.jpg", price: 23100000, quantity: 1 },
            { slug: "magsafe-stand-15w", name: "پایه نگهدارنده مغناطیسی MagSafe با شارژ سریع ۱۵ وات", brand: "انکر", imageUrl: "/images/accessory-charger.jpg", price: 1190000, quantity: 1 },
          ];

    if (items.length === 0) continue;
    await tx.execute(sql`
      insert into order_items (order_id, product_id, name, brand, image_url, price, quantity)
      values ${sql.join(
        items.map(
          (item) => sql`(${row.id}, ${productMap.get(item.slug) ?? null}, ${item.name}, ${item.brand}, ${item.imageUrl}, ${item.price}, ${item.quantity})`,
        ),
        sql`, `,
      )}
    `);
  }
  });
}

export async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}
