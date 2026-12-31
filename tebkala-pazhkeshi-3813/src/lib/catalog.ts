export type Category = {
  slug: string;
  name: string;
  description: string;
  image: string;
  icon: string;
  count: number;
  isFeatured?: boolean;
};

export type Product = {
  slug: string;
  name: string;
  shortDesc: string;
  description: string;
  categorySlug: string;
  categoryName: string;
  brandSlug: string;
  brandName: string;
  price: number;
  comparePrice?: number;
  sku: string;
  stock: number;
  image: string;
  gallery: string[];
  rating: number;
  reviewsCount: number;
  soldCount: number;
  isFeatured?: boolean;
  isNew?: boolean;
  isOnSale?: boolean;
  tags: string;
  specs: Record<string, string>;
};

export const IMGS = {
  stetho:
    "https://images.pexels.com/photos/41100462/pexels-photo-41100462.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  surgery:
    "https://images.pexels.com/photos/19814026/pexels-photo-19814026.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  microscope:
    "https://images.pexels.com/photos/7738296/pexels-photo-7738296.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  headlamp:
    "https://images.pexels.com/photos/11331921/pexels-photo-11331921.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  inhaler:
    "https://images.pexels.com/photos/32532077/pexels-photo-32532077.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  blood:
    "https://images.pexels.com/photos/12820057/pexels-photo-12820057.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  dental:
    "https://images.pexels.com/photos/9951387/pexels-photo-9951387.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  lab: "https://images.pexels.com/photos/9951393/pexels-photo-9951393.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  autoclave:
    "https://images.pexels.com/photos/9951400/pexels-photo-9951400.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  pills:
    "https://images.pexels.com/photos/35166625/pexels-photo-35166625.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  doctor:
    "https://images.pexels.com/photos/18828741/pexels-photo-18828741.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  team: "https://images.pexels.com/photos/8460371/pexels-photo-8460371.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  mask: "https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=800&q=80&auto=format&fit=crop",
  gloves:
    "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=800&q=80&auto=format&fit=crop",
  pressure:
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80&auto=format&fit=crop",
  oxygen:
    "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&q=80&auto=format&fit=crop",
  thermo:
    "https://images.unsplash.com/photo-1584362917165-526a968579e8?w=800&q=80&auto=format&fit=crop",
  wheelchair:
    "https://images.unsplash.com/photo-1591019479261-1a103585c559?w=800&q=80&auto=format&fit=crop",
  hospitalBed:
    "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=800&q=80&auto=format&fit=crop",
  ecg: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=800&q=80&auto=format&fit=crop",
  ultrasound:
    "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800&q=80&auto=format&fit=crop",
  syringe:
    "https://images.unsplash.com/photo-1631815589968-fdb09a223b1e?w=800&q=80&auto=format&fit=crop",
  supplements:
    "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=800&q=80&auto=format&fit=crop",
  sanitizer:
    "https://images.unsplash.com/photo-1584744982491-665216d95f8b?w=800&q=80&auto=format&fit=crop",
  glasses:
    "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=800&q=80&auto=format&fit=crop",
  surgery2:
    "https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=800&q=80&auto=format&fit=crop",
  nurse:
    "https://images.unsplash.com/photo-1550831107-1553da8c8464?w=800&q=80&auto=format&fit=crop",
  physio:
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80&auto=format&fit=crop",
};

export const categories: Category[] = [
  { slug: "diagnostic", name: "تشخیصی و معاینه", description: "گوشی پزشکی، فشارسنج، تب‌سنج و تجهیزات معاینه", image: IMGS.stetho, icon: "stethoscope", count: 86, isFeatured: true },
  { slug: "home-care", name: "مراقبت خانگی", description: "تخت بیمار، ویلچر، واکر و مراقبت در منزل", image: IMGS.hospitalBed, icon: "bed", count: 64, isFeatured: true },
  { slug: "respiratory", name: "تنفسی و اکسیژن", description: "اکسیژن‌ساز، نبولایزر، پالس‌اکسیمتر و ماسک", image: IMGS.oxygen, icon: "wind", count: 42, isFeatured: true },
  { slug: "surgery", name: "جراحی و استریل", description: "ست جراحی، اتوکلاو، چراغ جراحی و شان", image: IMGS.surgery, icon: "scissors", count: 58, isFeatured: true },
  { slug: "lab", name: "آزمایشگاهی", description: "میکروسکوپ، سانتریفیوژ و لوازم آزمایشگاه", image: IMGS.microscope, icon: "flask", count: 37, isFeatured: true },
  { slug: "dental", name: "دندانپزشکی", description: "یونیت، هندپیس، مواد و ابزار دندانپزشکی", image: IMGS.dental, icon: "smile", count: 49, isFeatured: true },
  { slug: "consumables", name: "مصرفی و یکبارمصرف", description: "دستکش، ماسک، سرنگ، باند و گاز استریل", image: IMGS.gloves, icon: "package", count: 120, isFeatured: true },
  { slug: "physio", name: "فیزیوتراپی و ارتوپدی", description: "زانوبند، کمربند طبی، tens و تجهیزات توانبخشی", image: IMGS.physio, icon: "activity", count: 53, isFeatured: true },
];

export const brands = [
  { slug: "omron", name: "امرون", country: "ژاپن" },
  { slug: "beurer", name: "بیورر", country: "آلمان" },
  { slug: "littmann", name: "لیتمن", country: "آمریکا" },
  { slug: "medline", name: "مدلاین", country: "آمریکا" },
  { slug: "zenith", name: "زنیت‌مد", country: "ایران" },
  { slug: "vectra", name: "وکترا", country: "آلمان" },
  { slug: "avicenna", name: "ابن‌سینا", country: "ایران" },
  { slug: "philips-hc", name: "فیلیپس هلث", country: "هلند" },
];

export const products: Product[] = [
  {
    slug: "littmann-cardiology-iv-stethoscope",
    name: "گوشی پزشکی لیتمن کاردیولوژی IV مشکی",
    shortDesc: "دیافراگم دوطرفه، آکوستیک فوق‌العاده برای بزرگسال و اطفال",
    description: "گوشی پزشکی Littmann Cardiology IV استاندارد طلایی کاردیولوژی است. با تیوب دو لومن، گوشی استنلس‌استیل و دیافراگم قابل تنظیم برای فرکانس بالا و پایین، مناسب متخصصین قلب، ICU و اورژانس. همراه با کیف، دیافراگم اضافه و گارانتی ۵ ساله.",
    categorySlug: "diagnostic", categoryName: "تشخیصی و معاینه",
    brandSlug: "littmann", brandName: "لیتمن",
    price: 14850000, comparePrice: 16900000, sku: "LIT-CARD-IV-BLK", stock: 14,
    image: IMGS.stetho, gallery: [IMGS.stetho, IMGS.doctor, IMGS.nurse],
    rating: 4.9, reviewsCount: 214, soldCount: 1830, isFeatured: true, isOnSale: true,
    tags: "پرفروش,گارانتی‌دار", specs: { "نوع": "کاردیولوژی دوطرفه", "جنس سری": "استیل ضدزنگ", "طول تیوب": "۶۹ سانتی‌متر", "وزن": "۱۷۷ گرم", "گارانتی": "۵ ساله شرکتی", "اقلام همراه": "کیف، دیافراگم اضافه، ایرتیپ" },
  },
  {
    slug: "omron-m7-intelli-blood-pressure",
    name: "فشارسنج بازویی امرون M7 Intelli IT",
    shortDesc: "سنجش نامنظمی ضربان، اتصال بلوتوث و حافظه ۲ کاربره",
    description: "فشارسنج بازویی OMRON M7 با تکنولوژی Intelli Wrap برای دقت در هر زاویه بستن کاف، تشخیص حرکت بدن و آریتمی، میانگین ۳ اندازه‌گیری آخر و اتصال به اپلیکیشن OMRON connect. مناسب مصرف خانگی و مطب.",
    categorySlug: "diagnostic", categoryName: "تشخیصی و معاینه",
    brandSlug: "omron", brandName: "امرون",
    price: 6850000, comparePrice: 7900000, sku: "OMR-M7-IT", stock: 32,
    image: IMGS.pressure, gallery: [IMGS.pressure, IMGS.doctor, IMGS.team],
    rating: 4.8, reviewsCount: 486, soldCount: 4210, isFeatured: true, isOnSale: true,
    tags: "پرفروش,خانگی", specs: { "نوع": "بازویی تمام‌اتوماتیک", "حافظه": "۲×۱۰۰", "سایز کاف": "۲۲ تا ۴۲ سانتی‌متر", "اتصال": "بلوتوث", "منبع تغذیه": "باتری + آداپتور", "گارانتی": "۵ ساله" },
  },
  {
    slug: "beurer-ft85-infrared-thermometer",
    name: "تب‌سنج لیزری بیورر FT85 غیرتماسی",
    shortDesc: "پاسخ در ۰٫۵ ثانیه، حافظه ۶۰ عدد و هشدار تب",
    description: "تب‌سنج مادون‌قرمز Beurer FT85 با اندازه‌گیری پیشانی و اجسام، آلارم تب با نور قرمز، صفحه بزرگ با نور پس‌زمینه و قابلیت سایلنت برای نوزاد. دقت ±۰٫۲ درجه.",
    categorySlug: "diagnostic", categoryName: "تشخیصی و معاینه",
    brandSlug: "beurer", brandName: "بیورر",
    price: 1890000, comparePrice: 2350000, sku: "BEU-FT85", stock: 58,
    image: IMGS.thermo, gallery: [IMGS.thermo, IMGS.pills],
    rating: 4.6, reviewsCount: 178, soldCount: 1960, isFeatured: true, isOnSale: true,
    tags: "نوزاد,خانگی", specs: { "نوع": "مادون‌قرمز غیرتماسی", "زمان پاسخ": "۰٫۵ ثانیه", "حافظه": "۶۰ عدد", "دقت": "±۰٫۲°C", "گارانتی": "۲ ساله" },
  },
  {
    slug: "philips-everflo-oxygen-5l",
    name: "اکسیژن‌ساز ۵ لیتری فیلیپس EverFlo",
    shortDesc: "خلوص ۹۳٪، کم‌صدا ۴۵ دسی‌بل، مناسب ۲۴ ساعته",
    description: "اکسیژن‌ساز Philips EverFlo با فلوی ۰٫۵ تا ۵ لیتر، خلوص ۹۳±۳٪، وزن سبک ۱۴ کیلو، مصرف برق پایین و کارکرد مداوم. انتخاب اول بیماران COPD و مراقبت خانگی. همراه با نبولایزر و گارانتی ۳ ساله.",
    categorySlug: "respiratory", categoryName: "تنفسی و اکسیژن",
    brandSlug: "philips-hc", brandName: "فیلیپس هلث",
    price: 48500000, comparePrice: 53900000, sku: "PHI-EVER-5L", stock: 7,
    image: IMGS.oxygen, gallery: [IMGS.oxygen, IMGS.hospitalBed],
    rating: 4.9, reviewsCount: 96, soldCount: 640, isFeatured: true, isOnSale: true,
    tags: "بیمارستانی,خانگی", specs: { "ظرفیت": "۵ لیتر در دقیقه", "خلوص": "۹۳٪", "صدا": "۴۵ دسی‌بل", "وزن": "۱۴ کیلوگرم", "کارکرد": "۲۴ ساعته", "گارانتی": "۳ ساله + ۱۰ سال خدمات" },
  },
  {
    slug: "zenith-nebulizer-cn80",
    name: "نبولایزر کمپرسوری زنیت‌مد CN80",
    shortDesc: "ذرات زیر ۳ میکرون، ماسک کودک و بزرگسال",
    description: "نبولایزر کمپرسوری کم‌صدا با موتور پرقدرت، مناسب آسم و برونشیت. همراه با ماسک بزرگسال و کودک، قطعه دهانی و کیف حمل.",
    categorySlug: "respiratory", categoryName: "تنفسی و اکسیژن",
    brandSlug: "zenith", brandName: "زنیت‌مد",
    price: 2350000, comparePrice: 2890000, sku: "ZEN-CN80", stock: 45,
    image: IMGS.inhaler, gallery: [IMGS.inhaler, IMGS.mask],
    rating: 4.5, reviewsCount: 231, soldCount: 2870, isFeatured: true,
    tags: "آسم,کودک", specs: { "نوع": "کمپرسوری پیستونی", "اندازه ذرات": "۰٫۵ تا ۱۰ میکرون", "صدا": "۵۲ دسی‌بل", "اقلام": "۲ ماسک + نازل", "گارانتی": "۲ ساله" },
  },
  {
    slug: "vectra-pulse-oximeter-po60",
    name: "پالس‌اکسیمتر انگشتی وکترا PO60",
    shortDesc: "نمایش ضربان و SpO2 با ۴ جهت چرخش صفحه",
    description: "پالس‌اکسیمتر دقیق با سنسور نسل جدید، مناسب کوهنوردی، کرونا و بیماران قلبی. خاموشی خودکار و بند آویز.",
    categorySlug: "respiratory", categoryName: "تنفسی و اکسیژن",
    brandSlug: "vectra", brandName: "وکترا",
    price: 890000, comparePrice: 1190000, sku: "VEC-PO60", stock: 120,
    image: IMGS.thermo, gallery: [IMGS.thermo],
    rating: 4.4, reviewsCount: 512, soldCount: 5340, isFeatured: false, isOnSale: true,
    tags: "پرفروش", specs: { "دقت SpO2": "±۲٪", "محدوده": "۷۰ تا ۱۰۰٪", "صفحه": "OLED چرخشی", "باتری": "۲×AAA", "گارانتی": "۱ ساله" },
  },
  {
    slug: "avicenna-surgical-set-37pcs",
    name: "ست جراحی ۳۷ تکه ابن‌سینا استیل آلمان",
    shortDesc: "استیل ۴۱۰، کیف برزنتی، مناسب مطب و کلینیک",
    description: "ست کامل جراحی عمومی شامل دسته بیستوری، پنس، سوزنگیر، قیچی، شان‌گیر و اسپکولوم. ساخته شده از استیل ضدزنگ قابل اتوکلاو.",
    categorySlug: "surgery", categoryName: "جراحی و استریل",
    brandSlug: "avicenna", brandName: "ابن‌سینا",
    price: 4950000, comparePrice: 6200000, sku: "AVI-SURG37", stock: 22,
    image: IMGS.surgery, gallery: [IMGS.surgery, IMGS.surgery2],
    rating: 4.7, reviewsCount: 88, soldCount: 720, isFeatured: true, isOnSale: true,
    tags: "کلینیک", specs: { "تعداد": "۳۷ تکه", "جنس": "استیل ۴۱۰ آلمان", "قابلیت اتوکلاو": "دارد", "کیف": "برزنتی رولی", "گارانتی": "تعویض ۷ روزه" },
  },
  {
    slug: "zenith-autoclave-18l-bclass",
    name: "اتوکلاو ۱۸ لیتری زنیت‌مد کلاس B",
    shortDesc: "۳ برنامه استریل، پرینتر و مخزن داخلی",
    description: "اتوکلاو رومیزی کلاس B با پمپ وکیوم سه‌مرحله‌ای، مناسب ابزار حفره‌دار دندانپزشکی و جراحی. دارای تست Bowie-Dick و Helix.",
    categorySlug: "surgery", categoryName: "جراحی و استریل",
    brandSlug: "zenith", brandName: "زنیت‌مد",
    price: 62500000, comparePrice: 69800000, sku: "ZEN-AUTO18B", stock: 4,
    image: IMGS.autoclave, gallery: [IMGS.autoclave, IMGS.lab],
    rating: 4.8, reviewsCount: 41, soldCount: 190, isFeatured: true,
    tags: "دندانپزشکی", specs: { "حجم": "۱۸ لیتر", "کلاس": "B", "برنامه": "۱۲۱ و ۱۳۴ درجه", "مخزن": "آب مقطر داخلی", "گارانتی": "۲ ساله" },
  },
  {
    slug: "vectra-surgical-headlight-led",
    name: "هدلایت جراحی وکترا LED با باتری",
    shortDesc: "نور ۹۰۰۰۰ لوکس، ۸ ساعت شارژدهی",
    description: "هدلایت سبک ۱۸۰ گرمی با لنز چندلایه، مناسب جراحی عمومی، ENT و دندانپزشکی. همراه با ۲ باتری لیتیومی.",
    categorySlug: "surgery", categoryName: "جراحی و استریل",
    brandSlug: "vectra", brandName: "وکترا",
    price: 7850000, comparePrice: 9200000, sku: "VEC-HEAD-LED", stock: 18,
    image: IMGS.headlamp, gallery: [IMGS.headlamp],
    rating: 4.6, reviewsCount: 64, soldCount: 410, isFeatured: false, isNew: true,
    tags: "جدید", specs: { "شدت نور": "۹۰۰۰۰ لوکس", "باتری": "۸ ساعت", "وزن": "۱۸۰ گرم", "بزرگنمایی": "لوپ اختیاری ۳٫۵×" },
  },
  {
    slug: "medline-wheelchair-m500",
    name: "ویلچر تاشو مدلاین M500 آلومینیومی",
    shortDesc: "تحمل ۱۲۰ کیلو، چرخ عقب بادی و ترمز دوبل",
    description: "ویلچر سبک آلومینیومی تاشو با زیرپایی جداشونده، دسته تاشو برای نزدیک شدن به میز و تشک ضد زخم بستر. مناسب سالمندان و توانبخشی.",
    categorySlug: "home-care", categoryName: "مراقبت خانگی",
    brandSlug: "medline", brandName: "مدلاین",
    price: 12400000, comparePrice: 14200000, sku: "MED-W500", stock: 11,
    image: IMGS.wheelchair, gallery: [IMGS.wheelchair],
    rating: 4.7, reviewsCount: 132, soldCount: 890, isFeatured: true, isOnSale: true,
    tags: "سالمند", specs: { "جنس": "آلومینیوم هواپیمایی", "تحمل": "۱۲۰ کیلو", "وزن": "۱۳٫۵ کیلو", "تاشو": "دارد", "گارانتی": "۱۸ ماهه" },
  },
  {
    slug: "zenith-hospital-bed-electric-3func",
    name: "تخت بیمارستانی برقی ۳ شکن زنیت‌مد",
    shortDesc: "ریموت، نرده ABS و تشک وکیوم",
    description: "تخت برقی سه‌شکن با موتور لیناک دانمارک، تنظیم ارتفاع، سر و پا. همراه با تشک طبی، میز غذاخوری و سرم‌پایه.",
    categorySlug: "home-care", categoryName: "مراقبت خانگی",
    brandSlug: "zenith", brandName: "زنیت‌مد",
    price: 38500000, comparePrice: 42900000, sku: "ZEN-BED3E", stock: 6,
    image: IMGS.hospitalBed, gallery: [IMGS.hospitalBed, IMGS.team],
    rating: 4.8, reviewsCount: 47, soldCount: 230, isFeatured: true,
    tags: "بیمارستانی", specs: { "عملکرد": "۳ شکن برقی", "موتور": "LINAK دانمارک", "تحمل": "۲۲۰ کیلو", "نرده": "ABS", "گارانتی": "۲ ساله + نصب رایگان تهران" },
  },
  {
    slug: "beurer-ecg-mobile-cardio",
    name: "دستگاه نوار قلب پرتابل بیورر ME90",
    shortDesc: "ثبت ۳۰ ثانیه‌ای و انتقال به موبایل",
    description: "الکتروکاردیوگراف تک‌کاناله موبایل با اپلیکیشن Beurer CardioExpert، تشخیص AFib و اشتراک‌گذاری PDF با پزشک.",
    categorySlug: "diagnostic", categoryName: "تشخیصی و معاینه",
    brandSlug: "beurer", brandName: "بیورر",
    price: 7950000, comparePrice: 8900000, sku: "BEU-ME90", stock: 16,
    image: IMGS.ecg, gallery: [IMGS.ecg],
    rating: 4.5, reviewsCount: 73, soldCount: 380, isFeatured: false, isNew: true,
    tags: "جدید,قلب", specs: { "کانال": "تک‌کاناله", "اتصال": "بلوتوث + USB", "اپ": "iOS و اندروید", "باتری": "لیتیومی شارژی" },
  },
  {
    slug: "avicenna-microscope-bm2000",
    name: "میکروسکوپ دوچشمی ابن‌سینا BM2000",
    shortDesc: "بزرگنمایی ۲۰۰۰× با لنز پلان آکروماتیک",
    description: "میکروسکوپ آزمایشگاهی با چشمی WF10× و عدسی ۱۰۰× روغنی، کندانسور آبه و نور LED قابل تنظیم. مناسب آزمایشگاه و دانشگاه.",
    categorySlug: "lab", categoryName: "آزمایشگاهی",
    brandSlug: "avicenna", brandName: "ابن‌سینا",
    price: 18900000, comparePrice: 21500000, sku: "AVI-BM2000", stock: 9,
    image: IMGS.microscope, gallery: [IMGS.microscope, IMGS.lab],
    rating: 4.7, reviewsCount: 52, soldCount: 210, isFeatured: true,
    tags: "آزمایشگاه", specs: { "بزرگنمایی": "۴۰ تا ۲۰۰۰×", "چشمی": "دوچشمی ۳۰ درجه", "نور": "LED 3W", "گارانتی": "۱۸ ماهه" },
  },
  {
    slug: "medline-latex-gloves-100",
    name: "دستکش لاتکس مدلاین ۱۰۰ عددی بدون پودر",
    shortDesc: "گرید پزشکی، سایز M/L، بسته ۱۰۰ عددی",
    description: "دستکش معاینه لاتکس بدون پودر، ضخامت بالا و حساسیت لمسی عالی. مناسب مطب، آزمایشگاه و آشپزخانه صنعتی.",
    categorySlug: "consumables", categoryName: "مصرفی و یکبارمصرف",
    brandSlug: "medline", brandName: "مدلاین",
    price: 385000, comparePrice: 460000, sku: "MED-GLV100", stock: 400,
    image: IMGS.gloves, gallery: [IMGS.gloves],
    rating: 4.6, reviewsCount: 891, soldCount: 12400, isFeatured: true, isOnSale: true,
    tags: "پرفروش‌ترین", specs: { "جنس": "لاتکس طبیعی", "پودر": "بدون پودر", "تعداد": "۱۰۰ عدد", "استاندارد": "CE و FDA" },
  },
  {
    slug: "zenith-surgical-mask-50",
    name: "ماسک سه‌لایه پزشکی زنیت‌مد ۵۰ عددی",
    shortDesc: "ملت‌بلون، کش پهن و گیره بینی",
    description: "ماسک سه‌لایه با لایه ملت‌بلون، فیلتراسیون ۹۸٪ BFE. بسته ۵۰ عددی استریل‌نشده.",
    categorySlug: "consumables", categoryName: "مصرفی و یکبارمصرف",
    brandSlug: "zenith", brandName: "زنیت‌مد",
    price: 145000, comparePrice: 190000, sku: "ZEN-MSK50", stock: 800,
    image: IMGS.mask, gallery: [IMGS.mask],
    rating: 4.5, reviewsCount: 1204, soldCount: 18200, isFeatured: false, isOnSale: true,
    tags: "پرفروش", specs: { "لایه": "۳ لایه + ملت‌بلون", "فیلتر": "BFE 98٪", "تعداد": "۵۰ عدد" },
  },
  {
    slug: "avicenna-disinfectant-5l",
    name: "ضدعفونی‌کننده سطوح ابن‌سینا ۵ لیتری",
    shortDesc: "بر پایه الکل ۷۰٪، رایحه لیمو",
    description: "محلول ضدعفونی سطوح و تجهیزات با اثر سریع ۳۰ ثانیه‌ای، بدون نیاز به آبکشی.",
    categorySlug: "consumables", categoryName: "مصرفی و یکبارمصرف",
    brandSlug: "avicenna", brandName: "ابن‌سینا",
    price: 420000, comparePrice: 510000, sku: "AVI-DIS5L", stock: 150,
    image: IMGS.sanitizer, gallery: [IMGS.sanitizer],
    rating: 4.4, reviewsCount: 210, soldCount: 3400, isFeatured: false,
    tags: "کلینیک", specs: { "حجم": "۵ لیتر", "پایه": "اتانول ۷۰٪", "اثر": "۳۰ ثانیه", "مجوز": "سیب سلامت" },
  },
  {
    slug: "littmann-sprague-rapaport",
    name: "گوشی پزشکی لیتمن Sprague راپاپورت",
    shortDesc: "۵ سر قابل تعویض، مناسب آموزش",
    description: "گوشی اقتصادی لیتمن با ۵ سری مختلف برای اطفال و بزرگسال، تیوب ضخیم ضد نویز.",
    categorySlug: "diagnostic", categoryName: "تشخیصی و معاینه",
    brandSlug: "littmann", brandName: "لیتمن",
    price: 5950000, comparePrice: 6900000, sku: "LIT-SPRA", stock: 27,
    image: IMGS.nurse, gallery: [IMGS.nurse, IMGS.stetho],
    rating: 4.6, reviewsCount: 149, soldCount: 1120, isFeatured: false, isNew: true,
    tags: "دانشجویی", specs: { "نوع": "اسپرگ دو تیوبه", "سری": "۵ عدد", "گارانتی": "۳ ساله" },
  },
  {
    slug: "beurer-tens-em49",
    name: "دستگاه فیزیوتراپی تنس بیورر EM49",
    shortDesc: "۶۴ برنامه، ۲ کانال و الکترود اضافه",
    description: "تحریک الکتریکی عصب برای کمردرد، آرتروز و ریکاوری ورزشی. دارای تایمر و حافظه پزشک.",
    categorySlug: "physio", categoryName: "فیزیوتراپی و ارتوپدی",
    brandSlug: "beurer", brandName: "بیورر",
    price: 3450000, comparePrice: 3980000, sku: "BEU-EM49", stock: 24,
    image: IMGS.physio, gallery: [IMGS.physio],
    rating: 4.5, reviewsCount: 167, soldCount: 980, isFeatured: true,
    tags: "درد", specs: { "برنامه": "۶۴ عدد", "کانال": "۲ کاناله", "الکترود": "۴ پد + یدک", "گارانتی": "۲ ساله" },
  },
  {
    slug: "medline-orthopedic-belt",
    name: "کمربند طبی پاک‌سا Lumbosacral",
    shortDesc: "آتل پلی‌آمید، تنفس‌پذیر و ضدحساسیت",
    description: "کمربند سخت با ۴ آتل برای دیسک کمر و بعد از جراحی. پارچه air mesh ضدتعریق.",
    categorySlug: "physio", categoryName: "فیزیوتراپی و ارتوپدی",
    brandSlug: "medline", brandName: "مدلاین",
    price: 780000, comparePrice: 950000, sku: "MED-BELT-L", stock: 90,
    image: IMGS.wheelchair, gallery: [IMGS.wheelchair],
    rating: 4.3, reviewsCount: 298, soldCount: 2650, isFeatured: false,
    tags: "کمر", specs: { "سایز": "M تا XXL", "آتل": "۴ عدد", "جنس": "مش تنفسی" },
  },
  {
    slug: "philips-ultrasound-lumify",
    name: "سونوگرافی پرتابل فیلیپس Lumify",
    shortDesc: "پروب خطی + کانوکس، اتصال به تبلت",
    description: "سونوگرافی جیبی با کیفیت تصویر HD، مناسب اورژانس، زنان و فیزیوتراپی. همراه با تبلت و کیف ضدضربه.",
    categorySlug: "diagnostic", categoryName: "تشخیصی و معاینه",
    brandSlug: "philips-hc", brandName: "فیلیپس هلث",
    price: 285000000, comparePrice: 310000000, sku: "PHI-LUMIFY", stock: 2,
    image: IMGS.ultrasound, gallery: [IMGS.ultrasound],
    rating: 5.0, reviewsCount: 12, soldCount: 38, isFeatured: true, isNew: true,
    tags: "بیمارستانی,پیشرفته", specs: { "پروب": "خطی + کانوکس", "اتصال": "USB-C به اندروید", "حافظه": "ابری + داخلی", "گارانتی": "۳ ساله" },
  },
  {
    slug: "zenith-syringe-5cc-100",
    name: "سرنگ ۵ سی‌سی لوئرلاک زنیت‌مد ۱۰۰ عددی",
    shortDesc: "سوزن گیج ۲۳، استریل EO",
    description: "سرنگ پزشکی سه‌تکه با پیستون لاستیکی بدون لاتکس، درجه شفاف و سوزن تیز ژاپنی.",
    categorySlug: "consumables", categoryName: "مصرفی و یکبارمصرف",
    brandSlug: "zenith", brandName: "زنیت‌مد",
    price: 295000, comparePrice: 350000, sku: "ZEN-SYR5", stock: 500,
    image: IMGS.syringe, gallery: [IMGS.syringe],
    rating: 4.6, reviewsCount: 342, soldCount: 8900, isFeatured: false,
    tags: "تزریقات", specs: { "حجم": "۵ سی‌سی", "سوزن": "G23", "استریل": "EO", "تعداد": "۱۰۰ عدد" },
  },
  {
    slug: "avicenna-vitamin-d3-1000",
    name: "ویتامین D3 + K2 ابن‌سینا ۶۰ سافت‌ژل",
    shortDesc: "تقویت استخوان و ایمنی",
    description: "مکمل D3 1000 واحد + K2 برای جذب کلسیم، سلامت استخوان و قلب. تولید تحت لیسانس.",
    categorySlug: "consumables", categoryName: "مصرفی و یکبارمصرف",
    brandSlug: "avicenna", brandName: "ابن‌سینا",
    price: 265000, comparePrice: 320000, sku: "AVI-D3K2", stock: 200,
    image: IMGS.supplements, gallery: [IMGS.supplements, IMGS.pills],
    rating: 4.7, reviewsCount: 428, soldCount: 6700, isFeatured: true,
    tags: "مکمل", specs: { "تعداد": "۶۰ سافت‌ژل", "دوز": "D3 1000IU + K2", "مجوز": "سازمان غذا و دارو" },
  },
  {
    slug: "omron-nebulizer-ne-c28",
    name: "نبولایزر امرون NE-C28P اروپایی",
    shortDesc: "کمپرسور قدرتمند، مناسب تمام سنین",
    description: "نبولایزر ساخت ایتالیا با تکنولوژی VVT، ذرات یکنواخت و کیف نگهداری.",
    categorySlug: "respiratory", categoryName: "تنفسی و اکسیژن",
    brandSlug: "omron", brandName: "امرون",
    price: 4150000, comparePrice: 4780000, sku: "OMR-C28P", stock: 19,
    image: IMGS.blood, gallery: [IMGS.blood],
    rating: 4.7, reviewsCount: 189, soldCount: 1340, isFeatured: true,
    tags: "اروپایی", specs: { "ساخت": "ایتالیا", "ذرات": "۳ میکرون", "صدا": "۶۰ دسی‌بل", "گارانتی": "۳ ساله" },
  },
  {
    slug: "vectra-dermoscope-dl200",
    name: "درماتوسکوپ وکترا DL200 با نور پلاریزه",
    shortDesc: "بزرگنمایی ۱۰×، اتصال موبایل",
    description: "درماتوسکوپ تشخیص ضایعات پوستی با ۲ حالت نور پلاریزه و غیرپلاریزه، مناسب متخصص پوست.",
    categorySlug: "diagnostic", categoryName: "تشخیصی و معاینه",
    brandSlug: "vectra", brandName: "وکترا",
    price: 9850000, comparePrice: 11200000, sku: "VEC-DL200", stock: 8,
    image: IMGS.glasses, gallery: [IMGS.glasses],
    rating: 4.8, reviewsCount: 29, soldCount: 140, isFeatured: false, isNew: true,
    tags: "پوست", specs: { "بزرگنمایی": "۱۰×", "نور": "LED پلاریزه", "اتصال": "آداپتور موبایل" },
  },
];

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  category: string;
  author: string;
  readTime: number;
  date: string;
};

export const posts: Post[] = [
  {
    slug: "blood-pressure-home-guide",
    title: "راهنمای کامل اندازه‌گیری فشار خون در خانه",
    excerpt: "۷ خطای رایج که فشار شما را اشتباه نشان می‌دهد + بهترین زمان اندازه‌گیری",
    image: IMGS.pressure, category: "آموزش", author: "دکتر سارا محمدی", readTime: 8, date: "۱۴۰۵/۰۸/۱۲",
  },
  {
    slug: "oxygen-concentrator-buying-guide",
    title: "راهنمای خرید اکسیژن‌ساز: ۵ لیتری یا ۱۰ لیتری؟",
    excerpt: "تفاوت خلوص، فلوی مداوم و پالسی + نکات نگهداری که عمر دستگاه را دو برابر می‌کند",
    image: IMGS.oxygen, category: "راهنمای خرید", author: "مهندس رضا کریمی", readTime: 12, date: "۱۴۰۵/۰۸/۰۵",
  },
  {
    slug: "stethoscope-littmann-original",
    title: "چطور گوشی لیتمن اصل را از تقلبی تشخیص دهیم؟",
    excerpt: "۵ نشانه ظاهری + استعلام سریال از سایت اصلی",
    image: IMGS.stetho, category: "راهنمای خرید", author: "تیم طب‌کالا", readTime: 6, date: "۱۴۰۵/۰۷/۲۸",
  },
  {
    slug: "hospital-bed-home-care",
    title: "مراقبت از بیمار در منزل: چک‌لیست تجهیزات ضروری",
    excerpt: "از تخت و تشک مواج تا اکسیژن‌ساز؛ بودجه‌بندی هوشمند برای خانواده‌ها",
    image: IMGS.hospitalBed, category: "مراقبت خانگی", author: "پرستار مریم احمدی", readTime: 10, date: "۱۴۰۵/۰۷/۲۰",
  },
  {
    slug: "autoclave-maintenance",
    title: "نگهداری اتوکلاو مطب: چرا تست اسپور مهم است؟",
    excerpt: "برنامه هفتگی و ماهانه + آب مقطر یا آب RO؟",
    image: IMGS.autoclave, category: "تجهیزات کلینیک", author: "دکتر علی نادری", readTime: 7, date: "۱۴۰۵/۰۷/۱۵",
  },
  {
    slug: "vitamin-d-iran",
    title: "کمبود ویتامین D در ایران: دوز مناسب چقدر است؟",
    excerpt: "نظر متخصص غدد درباره D3 و K2 و زمان مصرف",
    image: IMGS.supplements, category: "سلامت", author: "دکتر نیما فرهادی", readTime: 5, date: "۱۴۰۵/۰۷/۰۸",
  },
];
