import { sql } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  coupons,
  goldRates,
  posts,
  products,
  reviews,
} from "@/db/schema";

const px = (id: number, size = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${size}&h=${size}&fit=crop`;

const cover = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200&h=720&fit=crop`;

const categoryRows = [
  {
    slug: "angoshtar",
    name: "انگشتر",
    description: "انگشترهای زنانه و مردانه طلا با طرح‌های کلاسیک و مدرن",
    icon: "💍",
    sortOrder: 1,
  },
  {
    slug: "gardanband",
    name: "گردنبند و آویز",
    description: "گردنبندهای زنجیری، ویترینی و آویزهای ۱۸ عیار",
    icon: "📿",
    sortOrder: 2,
  },
  {
    slug: "dastband",
    name: "دستبند",
    description: "دستبند و النگوی طلا برای استفاده روزمره و مجالس",
    icon: "✨",
    sortOrder: 3,
  },
  {
    slug: "gooshvare",
    name: "گوشواره",
    description: "گوشواره‌های آویز، حلق و جهمکی با کیفیت آبکاری روديوم",
    icon: "🌙",
    sortOrder: 4,
  },
  {
    slug: "service",
    name: "سرویس و نیم‌ست",
    description: "نیم‌ست و سرویس کامل طلا مناسب عروسی و مهمانی",
    icon: "👑",
    sortOrder: 5,
  },
  {
    slug: "seke",
    name: "سکه و شمش",
    description: "سکه بهار آزادی و شمش طلا برای سرمایه‌گذاری",
    icon: "🪙",
    sortOrder: 6,
  },
];

type ProductSeed = {
  slug: string;
  title: string;
  shortDesc: string;
  description: string;
  categorySlug: string;
  karat: number;
  weight: string;
  wagePercent: string;
  stonePrice: number;
  makingFee: number;
  images: string[];
  tags: string[];
  stock: number;
  isFeatured: boolean;
  isNew: boolean;
  rating: string;
  ratingCount: number;
  sales: number;
};

const productRows: ProductSeed[] = [
  {
    slug: "angoshtar-rose-negin",
    title: "انگشتر زنانه مدل نگین رُز",
    shortDesc: "انگشتر ۱۸ عیار با نگین صورتی و ریز الماس دور نگین",
    description:
      "انگشتر مدل نگین رُز از مجموعه‌ی گلستان نگین است؛ رکاب ۱۸ عیار با آبکاری روديوم، نگین مرکزی صورتی و ۱۲ عدد ریز نگین دور حلقه. وزن و ابعاد این مدل قابل سفارشی‌سازی است و برای سایز انگشت ۵۲ تا ۵۸ ساخته می‌شود.",
    categorySlug: "angoshtar",
    karat: 18,
    weight: "3.40",
    wagePercent: "12.00",
    stonePrice: 4_500_000,
    makingFee: 0,
    images: [px(8306529), px(6774653), px(6774655)],
    tags: ["انگشتر زنانه", "۱۸ عیار", "نگین‌دار"],
    stock: 6,
    isFeatured: true,
    isNew: true,
    rating: "4.80",
    ratingCount: 42,
    sales: 96,
  },
  {
    slug: "angoshtar-solitaire",
    title: "انگشتر سولیتر الماس",
    shortDesc: "سولیتر ۱۸ عیار با نگین الماس ۲۵ صدم قیراط",
    description:
      "انگشتر سولیتر کلاسیک با رکاب طلا ۱۸ عیار و نگین الماس ۲۵ صدم قیراط، رنگ D و پاکی VS. هر انگشتر همراه با شناسنامه‌ی نگین و گواهی اصالت کالا ارسال می‌شود.",
    categorySlug: "angoshtar",
    karat: 18,
    weight: "4.10",
    wagePercent: "15.00",
    stonePrice: 48_000_000,
    makingFee: 1_500_000,
    images: [px(14466167), px(14466164), px(8306529)],
    tags: ["سولیتر", "الماس", "دستبند نامزدی"],
    stock: 3,
    isFeatured: true,
    isNew: false,
    rating: "4.95",
    ratingCount: 18,
    sales: 31,
  },
  {
    slug: "angoshtar-bagh-irani",
    title: "انگشتر طلا ۱۸ عیار مدل باغ ایرانی",
    shortDesc: "طرح خاتم‌کاری ایرانی با سه ردیف ریز نگین",
    description:
      "الهام‌گرفته از نقوش باغ ایرانی؛ سه ردیف ریز نگین روی رکاب ۱۸ عیار، مناسب استفاده روزمره با وزن سبک و لبه‌های پولیش‌خورده.",
    categorySlug: "angoshtar",
    karat: 18,
    weight: "3.80",
    wagePercent: "10.00",
    stonePrice: 0,
    makingFee: 0,
    images: [px(8891950), px(8306532)],
    tags: ["نقش ایرانی", "۱۸ عیار"],
    stock: 9,
    isFeatured: false,
    isNew: true,
    rating: "4.60",
    ratingCount: 27,
    sales: 58,
  },
  {
    slug: "angoshtar-aqiq",
    title: "انگشتر مردانه عقیق و طلا",
    shortDesc: "رکاب ۱۸ عیار با نگین عقیق یمنی درجه یک",
    description:
      "انگشتر مردانه با رکاب طلا ۱۸ عیار و نگین عقیق یمنی دست‌تراش. وزن رکاب ۶.۲ گرم و قابل افزایش تا ۸ گرم برای سایزهای بزرگ است.",
    categorySlug: "angoshtar",
    karat: 18,
    weight: "6.20",
    wagePercent: "8.00",
    stonePrice: 6_000_000,
    makingFee: 0,
    images: [px(8306532), px(8891950)],
    tags: ["انگشتر مردانه", "عقیق"],
    stock: 4,
    isFeatured: false,
    isNew: false,
    rating: "4.70",
    ratingCount: 15,
    sales: 40,
  },
  {
    slug: "angoshtar-setareh",
    title: "انگشتر ستاره‌ی طلایی",
    shortDesc: "طرح مینیمال و سبک برای استفاده روزمره",
    description:
      "انگشتر طرح ستاره با وزن کمتر از ۳ گرم، گزینه‌ای مناسب برای هدیه و استفاده روزمره. اجرت این مدل پایین و ساخت آن یکپارچه است.",
    categorySlug: "angoshtar",
    karat: 18,
    weight: "2.90",
    wagePercent: "7.00",
    stonePrice: 0,
    makingFee: 0,
    images: [px(6774653), px(6774655)],
    tags: ["روزمره", "سبک"],
    stock: 14,
    isFeatured: false,
    isNew: false,
    rating: "4.40",
    ratingCount: 33,
    sales: 74,
  },
  {
    slug: "halgh-ezdevaj",
    title: "حلقه‌ی ازدواج کلاسیک",
    shortDesc: "حلقه‌ی ۱۸ عیار با اجرت پایین و پولیش آینه‌ای",
    description:
      "حلقه‌ی ازدواج با پولیش آینه‌ای و بدون نگین؛ اجرت پایین و نرخ معامله‌ی مناسب برای خرید پله‌ای وزن. امکان حک نام و تاریخ داخل حلقه رایگان است.",
    categorySlug: "angoshtar",
    karat: 18,
    weight: "3.10",
    wagePercent: "6.00",
    stonePrice: 0,
    makingFee: 0,
    images: [px(14466164), px(14466167)],
    tags: ["حلقه ازدواج", "بدون نگین"],
    stock: 20,
    isFeatured: true,
    isNew: false,
    rating: "4.85",
    ratingCount: 61,
    sales: 152,
  },
  {
    slug: "gardanband-mahtab",
    title: "گردنبند زنانه مدل ماهتاب",
    shortDesc: "گردنبند زنجیری ۱۸ عیار با پلاک ماه",
    description:
      "گردنبند ماهتاب شامل زنجیر ونیزی ۱۸ عیار به طول ۴۵ سانتی‌متر و پلاک ماه با ریز نگین. طول زنجیر تا ۵۰ سانتی‌متر قابل سفارش است.",
    categorySlug: "gardanband",
    karat: 18,
    weight: "8.60",
    wagePercent: "11.00",
    stonePrice: 2_800_000,
    makingFee: 0,
    images: [px(29013500), px(28976815), px(20858950)],
    tags: ["گردنبند", "زنجیر ونیزی"],
    stock: 7,
    isFeatured: true,
    isNew: true,
    rating: "4.75",
    ratingCount: 38,
    sales: 88,
  },
  {
    slug: "aviz-ghalb",
    title: "آویز قلب طلا ۱۸ عیار",
    shortDesc: "آویز قلب مینیمال همراه زنجیر",
    description:
      "آویز قلب با ابعاد ۱۴ میلی‌متر، ساخت یکپارچه و بدون نگین. مناسب هدیه‌ی روز عشق و مناسب‌ترین انتخاب برای اولین قطعه‌ی طلا.",
    categorySlug: "gardanband",
    karat: 18,
    weight: "4.20",
    wagePercent: "9.00",
    stonePrice: 0,
    makingFee: 0,
    images: [px(21235048), px(4735888)],
    tags: ["آویز", "هدیه"],
    stock: 18,
    isFeatured: false,
    isNew: true,
    rating: "4.65",
    ratingCount: 52,
    sales: 121,
  },
  {
    slug: "gardanband-persia",
    title: "گردنبند ویترینی مدل پرشیا",
    shortDesc: "گردنبند پهن با نقش اسلیمی و قفل ایمنی",
    description:
      "گردنبند ویترینی پرشیا با پهنای ۱۸ میلی‌متر و نقش اسلیمی لیزری. وزن بالا و اجرت ساخت دقیق، این مدل را به گزینه‌ای مناسب مجالس تبدیل کرده است.",
    categorySlug: "gardanband",
    karat: 18,
    weight: "12.40",
    wagePercent: "14.00",
    stonePrice: 0,
    makingFee: 800_000,
    images: [px(19869445), px(39450646)],
    tags: ["ویترینی", "مجلس"],
    stock: 5,
    isFeatured: false,
    isNew: false,
    rating: "4.55",
    ratingCount: 21,
    sales: 44,
  },
  {
    slug: "gardanband-geometry",
    title: "گردنبند هندسی مدرن",
    shortDesc: "طرح هندسی مینیمال برای استایل روزمره",
    description:
      "گردنبند مدرن با فرم‌های هندسی و زنجیر رولو. سطح طلایی مات و پولیش ترکیبی، متناسب با استایل مینیمال و اداری.",
    categorySlug: "gardanband",
    karat: 18,
    weight: "7.30",
    wagePercent: "10.00",
    stonePrice: 0,
    makingFee: 0,
    images: [px(39450646), px(4889719)],
    tags: ["مدرن", "هندسی"],
    stock: 11,
    isFeatured: false,
    isNew: true,
    rating: "4.50",
    ratingCount: 12,
    sales: 26,
  },
  {
    slug: "plak-nakhl",
    title: "پلاک طلا ۱۸ عیار طرح نخل",
    shortDesc: "پلاک سبک با زنجیر رولو ۴۰ سانتی",
    description:
      "پلاک طرح نخل با وزن ۵.۱ گرم، همراه زنجیر رولو ۴۰ سانتی‌متری. یکی از پرفروش‌ترین هدیه‌های فروشگاه با اجرت ۹ درصد.",
    categorySlug: "gardanband",
    karat: 18,
    weight: "5.10",
    wagePercent: "9.00",
    stonePrice: 0,
    makingFee: 0,
    images: [px(4889719), px(4735888)],
    tags: ["پلاک", "پرفروش"],
    stock: 15,
    isFeatured: false,
    isNew: false,
    rating: "4.70",
    ratingCount: 47,
    sales: 138,
  },
  {
    slug: "dastband-nangooyi-gol",
    title: "دستبند النگویی طرح گل",
    shortDesc: "النگوی ۱۸ عیار با نقش گل و لبه‌ی پخ‌خورده",
    description:
      "النگوی طرح گل با قفل فنری ایمن و لبه‌های پخ‌خورده؛ وزن ۱۵.۸ گرم و پهنای ۶ میلی‌متر. ساخت یکپارچه و بدون لحیم در نمای بیرونی.",
    categorySlug: "dastband",
    karat: 18,
    weight: "15.80",
    wagePercent: "13.00",
    stonePrice: 0,
    makingFee: 600_000,
    images: [px(37485307), px(37485309)],
    tags: ["النگو", "سفارشی"],
    stock: 4,
    isFeatured: true,
    isNew: false,
    rating: "4.90",
    ratingCount: 24,
    sales: 37,
  },
  {
    slug: "dastband-richi",
    title: "دستبند زنانه مدل ریچی",
    shortDesc: "دستبند سه‌رشته‌ای با بست تنظیم",
    description:
      "دستبند ریچی سه‌رشته‌ای با بست تنظیم طول؛ مناسب استفاده روزمره. وزن ۹.۲ گرم و اجرت ۱۰ درصد.",
    categorySlug: "dastband",
    karat: 18,
    weight: "9.20",
    wagePercent: "10.00",
    stonePrice: 0,
    makingFee: 0,
    images: [px(38827895), px(32874211)],
    tags: ["ریچی", "روزمره"],
    stock: 10,
    isFeatured: false,
    isNew: true,
    rating: "4.60",
    ratingCount: 19,
    sales: 51,
  },
  {
    slug: "dastband-sang-danade",
    title: "دستبند سنگ‌دانده مدل شب‌بو",
    shortDesc: "دستبند با نگین‌های رنگی و رکاب ۱۸ عیار",
    description:
      "دستبند شب‌بو با نگین‌های رنگی و رکاب طلا ۱۸ عیار؛ رنگ‌بندی سفید، سبز و یاسی موجود است. انتخاب مناسب مهمانی‌های خانوادگی.",
    categorySlug: "dastband",
    karat: 18,
    weight: "11.40",
    wagePercent: "12.00",
    stonePrice: 12_000_000,
    makingFee: 0,
    images: [px(37485309), px(13284499)],
    tags: ["سنگ‌دار", "مهمانی"],
    stock: 6,
    isFeatured: false,
    isNew: false,
    rating: "4.65",
    ratingCount: 14,
    sales: 29,
  },
  {
    slug: "dastband-geometric",
    title: "دستبند هندسی روزمره",
    shortDesc: "دستبند مینیمال با وزن کمتر از ۷ گرم",
    description:
      "دستبند مینیمال هندسی، سبک و کم‌وزن با قفل مغناطیسی مخفی. مناسب استفاده اداری و روزمره.",
    categorySlug: "dastband",
    karat: 18,
    weight: "6.70",
    wagePercent: "8.00",
    stonePrice: 0,
    makingFee: 0,
    images: [px(29357584), px(38827895)],
    tags: ["مینیمال", "اداری"],
    stock: 13,
    isFeatured: false,
    isNew: false,
    rating: "4.45",
    ratingCount: 9,
    sales: 22,
  },
  {
    slug: "gooshvare-shabnam",
    title: "گوشواره آویز مدل شبنم",
    shortDesc: "گوشواره آویز ۱۸ عیار با قفل پیچی",
    description:
      "گوشواره آویز شبنم با طول ۳.۲ سانتی‌متر و قفل پیچی برای اطمینان از نپریدن. وزن هر عدد ۱.۸ گرم و مجموع دو عدد ۳.۶ گرم.",
    categorySlug: "gooshvare",
    karat: 18,
    weight: "3.60",
    wagePercent: "11.00",
    stonePrice: 0,
    makingFee: 0,
    images: [px(12168883), px(31285201)],
    tags: ["آویز", "قفل پیچی"],
    stock: 16,
    isFeatured: true,
    isNew: true,
    rating: "4.80",
    ratingCount: 36,
    sales: 97,
  },
  {
    slug: "gooshvare-halghe",
    title: "گوشواره حلق طلا ۱۸ عیار",
    shortDesc: "حلق کوچک با قطر ۱.۵ سانتی‌متر",
    description:
      "گوشواره حلق کوچک با قطر ۱.۵ سانتی‌متر و سطح پولیش؛ مناسب استفاده پیوسته و روزمره با وزن بسیار کم.",
    categorySlug: "gooshvare",
    karat: 18,
    weight: "2.40",
    wagePercent: "9.00",
    stonePrice: 0,
    makingFee: 0,
    images: [px(15785528), px(11456370)],
    tags: ["حلق", "روزمره"],
    stock: 22,
    isFeatured: false,
    isNew: false,
    rating: "4.55",
    ratingCount: 44,
    sales: 110,
  },
  {
    slug: "gooshvare-johmaki",
    title: "گوشواره جهمکی سنتی",
    shortDesc: "جهمکی با نگین فیروزه و نقش سنتی",
    description:
      "گوشواره جهمکی سنتی با نگین فیروزه نیشابوری و قاب ۱۸ عیار؛ مناسب مراسم سنتی و مجالس عروسی.",
    categorySlug: "gooshvare",
    karat: 18,
    weight: "5.20",
    wagePercent: "14.00",
    stonePrice: 3_500_000,
    makingFee: 0,
    images: [px(37601639), px(34365842)],
    tags: ["جهمکی", "فیروزه", "سنتی"],
    stock: 8,
    isFeatured: false,
    isNew: false,
    rating: "4.70",
    ratingCount: 17,
    sales: 33,
  },
  {
    slug: "nim-set-shokoofeh",
    title: "نیم‌ست طلا ۱۸ عیار مدل شکوفه",
    shortDesc: "نیم‌ست سه‌تکه با ریز نگین",
    description:
      "نیم‌ست شکوفه شامل گردنبند، گوشواره و حلقه با ریز نگین؛ اجرت یکجا و بسته‌بندی هدیه. وزن کل ۲۲.۵ گرم و قابل افزایش.",
    categorySlug: "service",
    karat: 18,
    weight: "22.50",
    wagePercent: "12.00",
    stonePrice: 8_500_000,
    makingFee: 1_200_000,
    images: [px(20858959), px(28146843)],
    tags: ["نیم‌ست", "عروسی"],
    stock: 3,
    isFeatured: true,
    isNew: false,
    rating: "4.90",
    ratingCount: 13,
    sales: 19,
  },
  {
    slug: "service-ghasr",
    title: "سرویس کامل طلا طرح قصر",
    shortDesc: "سرویس چهار تکه با نقش قصر و وزن بالا",
    description:
      "سرویس کامل طرح قصر شامل گردنبند، دستبند، گوشواره و حلقه با وزن کل ۳۴.۲ گرم؛ ساخت دست‌ساز با جزئیات نقش قصر و قفل‌های ایمنی.",
    categorySlug: "service",
    karat: 18,
    weight: "34.20",
    wagePercent: "15.00",
    stonePrice: 15_000_000,
    makingFee: 2_500_000,
    images: [px(28146843), px(20858959)],
    tags: ["سرویس", "دست‌ساز"],
    stock: 2,
    isFeatured: false,
    isNew: true,
    rating: "5.00",
    ratingCount: 6,
    sales: 9,
  },
  {
    slug: "seke-bahar-azadi",
    title: "سکه تمام بهار آزادی (طرح جدید)",
    shortDesc: "سکه ۸.۱۳ گرمی با ضرب بانک مرکزی",
    description:
      "سکه تمام بهار آزادی طرح جدید، وزن ۸.۱۳ گرم و عیار ۹۰۰ (معادل ۲۱.۶ عیار). قیمت این محصول بر پایه‌ی نرخ روز بازار و با احتساب حباب محاسبه می‌شود.",
    categorySlug: "seke",
    karat: 24,
    weight: "8.13",
    wagePercent: "0.00",
    stonePrice: 0,
    makingFee: 9_500_000,
    images: [px(7314460), px(29528804)],
    tags: ["سکه", "سرمایه‌گذاری"],
    stock: 12,
    isFeatured: false,
    isNew: false,
    rating: "4.75",
    ratingCount: 55,
    sales: 210,
  },
  {
    slug: "shamsh-tala-10g",
    title: "شمش طلا ۱۰ گرمی ۲۴ عیار",
    shortDesc: "شمش ۲۴ عیار با کد رهگیری و بسته‌بندی سیل‌شده",
    description:
      "شمش طلا ۱۰ گرمی با عیار ۲۴ (۹۹۹.۹)، همراه کد رهگیری و بسته‌بندی سیل‌شده. مناسب سرمایه‌گذاری بلندمدت با اجرت ساخت پایین.",
    categorySlug: "seke",
    karat: 24,
    weight: "10.00",
    wagePercent: "2.00",
    stonePrice: 0,
    makingFee: 2_800_000,
    images: [px(29528804), px(7314460)],
    tags: ["شمش", "۲۴ عیار"],
    stock: 9,
    isFeatured: false,
    isNew: true,
    rating: "4.85",
    ratingCount: 23,
    sales: 64,
  },
];

const postRows = [
  {
    slug: "rahnamaye-kharid-tala",
    title: "راهنمای کامل خرید طلا: عیار، اجرت و مالیات را چطور حساب کنیم؟",
    excerpt:
      "قیمت نهایی هر قطعه طلا از سه بخش ارزش طلای خام، اجرت ساخت و مالیات بر ارزش افزوده تشکیل می‌شود. در این مقاله فرمول محاسبه را ساده کرده‌ایم.",
    content: `هر بار که قیمت طلا بالا می‌رود، سؤال اصلی خریداران این است: «چرا قیمت ویترین با محاسبه‌ی خودم فرق دارد؟» پاسخ در سه جزء نهفته است.

۱) ارزش طلای خام
مبنای محاسبه، قیمت هر گرم طلا در عیار محصول است. طلا ۲۴ عیار خالص است و طلا ۱۸ عیار یعنی ۷۵ درصد خلوص. بنابراین قیمت گرم ۱۸ عیار برابر است با قیمت گرم ۲۴ عیار ضرب در ۱۸ و تقسیم بر ۲۴.

۲) اجرت ساخت
اجرت، دستمزد ساخت است و به‌صورت درصد از ارزش طلای خام محاسبه می‌شود. هرچه جزئیات نقش و نگین‌ها بیشتر باشد، اجرت بالاتر می‌رود؛ از ۵ درصد برای حلقه‌ی ساده تا ۲۰ درصد برای سرویس‌های دست‌ساز.

۳) مالیات بر ارزش افزوده
مالیات فقط روی «اجرت ساخت» و «سود فروشنده» اعمال می‌شود، نه روی ارزش طلای خام. این نکته در فاکتور رسمی باید شفاف نوشته شود.

فرمول ساده برای شما:
(وزن × قیمت گرم عیار) + (اجرت درصدی از همان مبلغ) + قیمت نگین = قیمت قطعه

پیش از خرید، همیشه وزن دقیق را روی ترازوی کالیبره‌شده ببینید و فاکتور رسمی با ذکر عیار، وزن، اجرت و مالیات دریافت کنید.`,
    category: "راهنمای خرید",
    cover: cover(29043373),
    author: "نگار حسینی",
    readMinutes: 7,
    views: 3120,
  },
  {
    slug: "ghimat-tala-chegune-mohasebe-mishavad",
    title: "قیمت طلا چگونه محاسبه می‌شود؟ نگاهی به نرخ جهانی و بازار داخلی",
    excerpt:
      "نرخ انس جهانی، دلار و عرضه و تقاضای داخلی سه عامل اصلی تعیین قیمت روز طلا هستند. ببینید هر کدام چه سهمی دارند.",
    content: `قیمت طلا در بازار داخلی، آینه‌ی نرخ جهانی است؛ اما با چند لایه‌ی اضافه.

نرخ جهانی: قیمت انس جهانی در بازارهای لندن و نیویورک تعیین می‌شود و مبنای همه‌ی محاسبات است.

نرخ دلار: چون طلا با دلار معامله می‌شود، با افزایش نرخ دلار، قیمت ریالی طلا هم بالا می‌رود حتی اگر انس جهانی ثابت باشد.

عرضه و تقاضای داخلی: در فصل خرید عیدی و عروسی، تقاضا بالا می‌رود و حباب سکه و اجرت افزایش می‌یابد.

در فروشگاه ما، قیمت هر محصول به‌صورت زنده از نرخ روز محاسبه می‌شود؛ به همین دلیل هنگام ثبت سفارش، قیمت قطعه بر اساس آخرین نرخ به‌روزرسانی می‌شود.

نکته‌ی حرفه‌ای: برای خرید سرمایه‌گذاری، شمش و سکه با اجرت پایین انتخاب بهتری است و برای خرید مصرفی، طرح‌های پرفروش با اجرت منطقی بخرید تا هنگام فروش ضرر اجرت نکنید.`,
    category: "اقتصاد طلا",
    cover: cover(33257668),
    author: "امیر رضایی",
    readMinutes: 6,
    views: 2450,
  },
  {
    slug: "negahdari-az-zivar",
    title: "۱۰ قانون نگهداری از زیورآلات طلا که عمر آن‌ها را دو برابر می‌کند",
    excerpt:
      "عطر، آب کلر و حتی لمس مداوم، برق طلا را کم می‌کند. با این قوانین ساده، زیورآلات شما سال‌ها نو می‌ماند.",
    content: `طلا فلزی بادوام است اما آبکاری و نگین‌ها ظریف‌اند. رعایت این ده قانون، تفاوت چشمگیری ایجاد می‌کند.

۱. عطر و لوسیون را قبل از زدن زیورآلات بزنید، نه بعد از آن.
۲. قبل از شنا، حلقه و گردنبند را درآورید؛ کلر استخر آبکاری را کدر می‌کند.
۳. برای تمیز کردن، محلول آب گرم و کمی صابون بچه به همراه مسواک نرم کافی است.
۴. زیورآلات را جداگانه در کیسه‌ی پارچه‌ای نگه دارید تا ساییده نشوند.
۵. زیورآلات نگین‌دار را دوره‌ای به طلافروشی ببرید تا پره‌ها چک شوند.
۶. از تماس طلا با جیوه و مواد شیمیایی نظافت خانه خودداری کنید.
۷. زنجیرها را بسته و آویزان نگه دارید تا گره نخورند.
۸. در سفر، از جعبه‌ی مخصوص زیورآلات استفاده کنید.
۹. آبکاری روديوم هر دو سال یک بار برق اولیه را بازمی‌گرداند.
۱۰. خرید از فروشگاه معتبر با فاکتور رسمی، بیمه‌ی آینده‌ی زیورآلات شماست.`,
    category: "نگهداری",
    cover: cover(4735888),
    author: "سارا کاظمی",
    readMinutes: 5,
    views: 1890,
  },
  {
    slug: "tala-18-ya-21",
    title: "طلا ۱۸ عیار یا ۲۱ عیار؟ مقایسه‌ی کامل برای خرید هوشمند",
    excerpt:
      "عیار بالاتر همیشه به معنی انتخاب بهتر نیست. سختی، رنگ، قیمت و کاربرد هر عیار را با هم مقایسه می‌کنیم.",
    content: `انتخاب عیار، پیش از انتخاب طرح انجام می‌شود.

طلا ۱۸ عیار (۷۵۰): استاندارد جهانی زیورآلات است. سختی مناسب، رنگ متعادل و بهترین تعادل بین زیبایی و قیمت. برای قطعات روزمره و نگین‌دار انتخاب اول است.

طلا ۲۱ عیار (۸۷۵): خلوص بالاتر و رنگ پررنگ‌تر دارد؛ در بازارهای خاورمیانه محبوب است اما نرم‌تر است و برای قطعات ظریف مناسب نیست.

طلا ۲۴ عیار (۹۹۹): خالص و نرم؛ برای زیورآلات استفاده نمی‌شود و مخصوص شمش و سرمایه‌گذاری است.

جمع‌بندی: برای هدیه و استفاده روزمره ۱۸ عیار بخرید؛ برای سرمایه‌گذاری شمش ۲۴ عیار یا سکه.`,
    category: "راهنمای خرید",
    cover: cover(28146843),
    author: "نگار حسینی",
    readMinutes: 4,
    views: 1420,
  },
  {
    slug: "model-haye-angoshtar",
    title: "پرکاربردترین مدل‌های انگشتر زنانه امسال (راهنمای انتخاب سایز)",
    excerpt:
      "از انگشترهای مینیمال تا حلقه‌های نگین‌دار مجلسی؛ به‌همراه راهنمای دقیق اندازه‌گیری سایز انگشت در خانه.",
    content: `امسال دو روند موازی دیده می‌شود: مینیمال‌های سبک و کم‌وزن، و قطعات نگین‌دار با حجم بیشتر.

۱. انگشترهای تک‌رشته‌ی مینیمال: وزن زیر ۳ گرم، مناسب استفاده مداوم.
۲. حلقه‌های نگین‌دار کوچک: نگین‌های ۵ تا ۱۰ صدم قیراط با اجرت متوسط.
۳. انگشترهای نقش ایرانی: خاتم‌کاری و نقش اسلیمی با اجرت بالاتر.
۴. سولیترهای کلاسیک: برای نامزدی؛ همیشه بازار پایدار دارند.

راهنمای سایز: یک نوار کاغذی دور انگشت ببندید، طولش را با خط‌کش اندازه بگیرید و قطر داخلی را محاسبه کنید. جدول سایز استاندارد ایران از ۴۸ تا ۶۲ است و در هر فروشگاه معتبری باید جدول تبدیل موجود باشد.`,
    category: "ترند",
    cover: cover(29528804),
    author: "سارا کاظمی",
    readMinutes: 5,
    views: 980,
  },
];

const couponRows = [
  {
    code: "WELCOME10",
    percent: 10,
    maxDiscount: 4_000_000,
    description: "۱۰٪ تخفیف اولین خرید (حداکثر ۴ میلیون تومان)",
    active: true,
  },
  {
    code: "GOLD15",
    percent: 15,
    maxDiscount: 9_000_000,
    description: "۱۵٪ تخفیف ویژه‌ی سرویس و نیم‌ست (حداکثر ۹ میلیون تومان)",
    active: true,
  },
  {
    code: "EIDI5",
    percent: 5,
    maxDiscount: 2_000_000,
    description: "۵٪ تخفیف عیدی نوروزی",
    active: true,
  },
];

const reviewRows = [
  {
    productId: 2,
    name: "مریم صادقی",
    rating: 5,
    comment: "سولیتر دقیقاً مثل عکس بود و شناسنامه‌ی نگین هم همراهش بود. بسته‌بندی خیلی شیک.",
  },
  {
    productId: 2,
    name: "پویا احمدی",
    rating: 4,
    comment: "کیفیت ساخت عالیه، فقط ارسال یک روز طول کشید.",
  },
  {
    productId: 1,
    name: "الهام نوری",
    rating: 5,
    comment: "وزنش دقیقاً ۳.۴ گرم بود و روی ترازو چک کردم. صداقت فروشنده برای من مهم‌ترین بود.",
  },
  {
    productId: 7,
    name: "شبنم رستمی",
    rating: 5,
    comment: "زنجیرش خیلی لطیفه و قفلش محکمه. برای هدیه گرفتم و خیلی خوشش آمد.",
  },
  {
    productId: 16,
    name: "زهرا موسوی",
    rating: 4,
    comment: "قفل پیچی خیلی خوبه، نگرانی ندارم که بیفته. پیشنهاد می‌کنم.",
  },
  {
    productId: 21,
    name: "حسین کاظمی",
    rating: 5,
    comment: "سکه سالم و سیل‌بسته بود، کد رهگیری هم درست بود. معامله‌ی امن.",
  },
];

let seedPromise: Promise<void> | null = null;

async function runSeed() {
  const existing = await db.select({ count: sql<number>`count(*)::int` }).from(products);
  const productCount = existing[0]?.count ?? 0;

  await db.insert(categories).values(categoryRows).onConflictDoNothing();
  await db.insert(coupons).values(couponRows).onConflictDoNothing();
  await db
    .insert(goldRates)
    .values({
      gram18: 4_950_000,
      gram21: 5_775_000,
      gram24: 6_600_000,
      mesghal: 31_680_000,
      coin: 78_500_000,
      source: "بازار داخلی تهران",
      changePercent: "0.85",
    })
    .onConflictDoNothing();

  if (productCount === 0) {
    await db.insert(products).values(productRows).onConflictDoNothing();
    await db
      .insert(reviews)
      .values(reviewRows)
      .onConflictDoNothing();
  }

  const postCount = await db.select({ count: sql<number>`count(*)::int` }).from(posts);
  if ((postCount[0]?.count ?? 0) === 0) {
    await db.insert(posts).values(postRows).onConflictDoNothing();
  }
}

export async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      console.error("seed failed", error);
    });
  }
  return seedPromise;
}
