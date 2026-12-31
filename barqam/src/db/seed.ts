import { db, pool } from "./index";
import {
  categories,
  coupons,
  messages,
  orderItems,
  orders,
  posts,
  products,
  reviews,
  type SpecGroup,
} from "./schema";
import { sql } from "drizzle-orm";

const px = (id: number, w = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

const IMG = {
  tv: [13806260, 7546717, 6020432, 12285888, 6557551, 4777979, 4329870],
  fridge: [8032016, 6996088, 38310818, 8289912, 6508357, 6835090],
  laundry: [4700400, 34397245, 8774555, 4386143, 9669475, 10344208, 8774448],
  hvac: [38788452, 41253532, 16848596, 24828656, 39318564, 14086132],
  cleaning: [9462142, 9462148, 4792772, 4792771, 9462141, 4792774, 3616735],
  care: [32641724, 3998416, 3992848, 16407082, 14612735, 3998418],
  smart: [22307556, 4790268, 16888144, 36326800, 1666313, 4790255],
  room: [7546323, 7174113, 29012619, 8082243, 33529500, 8089172],
};

const gallery = (pool: number[], i: number) => [
  px(pool[i % pool.length]),
  px(pool[(i + 2) % pool.length]),
  px(pool[(i + 4) % pool.length]),
];

const CATEGORIES = [
  {
    name: "تلویزیون و صوتی تصویری",
    slug: "tv-audio",
    tagline: "تلویزیون LED، QLED، ساندبار و سینمای خانگی",
    icon: "tv",
    image: px(IMG.tv[0], 1000),
    sortOrder: 1,
  },
  {
    name: "یخچال و فریزر",
    slug: "fridge-freezer",
    tagline: "ساید بای ساید، دوقلو، کمبی و فریزر صندوقی",
    icon: "fridge",
    image: px(IMG.fridge[0], 1000),
    sortOrder: 2,
  },
  {
    name: "لباسشویی و ظرفشویی",
    slug: "laundry-dishwasher",
    tagline: "لباسشویی اتوماتیک، خشک‌کن و ظرفشویی ۱۴ نفره",
    icon: "washer",
    image: px(IMG.laundry[0], 1000),
    sortOrder: 3,
  },
  {
    name: "سرمایش و گرمایش",
    slug: "heating-cooling",
    tagline: "کولر گازی، پکیج دیواری، آبگرمکن و رادیاتور برقی",
    icon: "ac",
    image: px(IMG.hvac[0], 1000),
    sortOrder: 4,
  },
  {
    name: "جاروبرقی و نظافت",
    slug: "cleaning",
    tagline: "جاروبرقی، جارو شارژی، رباتیک و بخارشوی",
    icon: "vacuum",
    image: px(IMG.cleaning[0], 1000),
    sortOrder: 5,
  },
  {
    name: "لوازم برقی شخصی",
    slug: "personal-care",
    tagline: "سشوار، ریش‌تراش، اتو مو و مسواک برقی",
    icon: "dryer",
    image: px(IMG.care[0], 1000),
    sortOrder: 6,
  },
  {
    name: "خانه هوشمند",
    slug: "smart-home",
    tagline: "پریز هوشمند، دوربین امنیتی، قفل دیجیتال و اسپیکر",
    icon: "smart",
    image: px(IMG.smart[0], 1000),
    sortOrder: 7,
  },
];

type Row = {
  name: string;
  slug: string;
  sku: string;
  brand: string;
  cat: string;
  price: number;
  oldPrice?: number;
  stock: number;
  rating: number;
  reviewCount: number;
  sold: number;
  energy?: string;
  warranty?: string;
  color?: string;
  badges?: string[];
  featured?: boolean;
  bestSeller?: boolean;
  isNew?: boolean;
  img: number[];
  short: string;
  desc: string;
  specs: SpecGroup[];
};

const R = (o: Row) => o;

const PRODUCTS: Row[] = [
  // ── تلویزیون و صوتی تصویری ─────────────────────────────
  R({
    name: "تلویزیون ال‌ای‌دی هوشمند اسنوا ۵۵ اینچ مدل SSD-55SA650",
    slug: "snowa-55-inch-smart-led-ssd-55sa650",
    sku: "SNW-TV-55SA650",
    brand: "اسنوا",
    cat: "tv-audio",
    price: 28900000,
    oldPrice: 32500000,
    stock: 14,
    rating: 4.5,
    reviewCount: 128,
    sold: 431,
    energy: "A",
    warranty: "۲۴ ماه گارانتی انتخاب سرویس",
    color: "مشکی",
    badges: ["پرفروش", "ارسال رایگان"],
    featured: true,
    bestSeller: true,
    img: IMG.tv,
    short: "کیفیت تصویر 4K با پشتیبانی از HDR10 و سیستم عامل اندروید ۱۱",
    desc: "تلویزیون ۵۵ اینچ اسنوا با پنل IPS و رزولوشن ۳۸۴۰×۲۱۶۰، تجربه تماشای سینمایی را در خانه فراهم می‌کند. قابلیت اتصال به اینترنت، نصب اپلیکیشن‌های اندرویدی، گیرنده دیجیتال داخلی و پورت HDMI نسخه ۲.۱ از مهم‌ترین امکانات آن است.",
    specs: [
      {
        group: "تصویر",
        items: [
          { label: "سایز صفحه", value: "۵۵ اینچ" },
          { label: "رزولوشن", value: "4K Ultra HD (3840×2160)" },
          { label: "نرخ نوسازی", value: "۶۰ هرتز" },
          { label: "فناوری HDR", value: "HDR10 + HLG" },
          { label: "نوع پنل", value: "IPS ضدبازتاب" },
        ],
      },
      {
        group: "صدا و اتصالات",
        items: [
          { label: "توان صوتی", value: "۲×۱۵ وات دالبی دیجیتال" },
          { label: "سیستم عامل", value: "Android TV 11" },
          { label: "HDMI", value: "۳ عدد (یک پورت ARC)" },
          { label: "USB", value: "۲ عدد" },
          { label: "اتصال بی‌سیم", value: "Wi-Fi دو بانده + بلوتوث ۵.۰" },
        ],
      },
    ],
  }),
  R({
    name: "تلویزیون کیولد سامسونگ ۶۵ اینچ مدل Q70C",
    slug: "samsung-65-inch-qled-q70c",
    sku: "SMS-TV-Q70C-65",
    brand: "سامسونگ",
    cat: "tv-audio",
    price: 74500000,
    oldPrice: 81000000,
    stock: 6,
    rating: 4.8,
    reviewCount: 96,
    sold: 214,
    energy: "A+",
    warranty: "۱۸ ماه گارانتی سام سرویس",
    color: "مشکی تیتانیوم",
    badges: ["ویژه", "گارانتی تعویض"],
    featured: true,
    img: IMG.tv,
    short: "نمایشگر QLED با پردازنده کوانتومی 4K و نرخ نوسازی ۱۲۰ هرتز",
    desc: "سامسونگ Q70C با فناوری نقاط کوانتومی، رنگ‌هایی با پوشش ۱۰۰ درصدی DCI-P3 تولید می‌کند. حالت گیمینگ با ورودی تأخیر کم، صدای متحرک OTS و دسترسی به سرویس‌های هوشمند Tizen آن را به انتخابی عالی برای سالن‌های بزرگ تبدیل کرده است.",
    specs: [
      {
        group: "تصویر",
        items: [
          { label: "سایز صفحه", value: "۶۵ اینچ" },
          { label: "نوع نمایشگر", value: "QLED نقطه کوانتومی" },
          { label: "پردازنده", value: "Quantum Processor 4K" },
          { label: "نرخ نوسازی", value: "۱۲۰ هرتز (Motion Xcelerator)" },
          { label: "فناوری HDR", value: "Quantum HDR + HDR10+" },
        ],
      },
      {
        group: "صدا و امکانات",
        items: [
          { label: "توان صوتی", value: "۲۰ وات OTS Lite" },
          { label: "سیستم عامل", value: "Tizen" },
          { label: "حالت گیمینگ", value: "ALLM و VRR" },
          { label: "HDMI", value: "۴ عدد نسخه ۲.۱" },
          { label: "دستیار صوتی", value: "Bixby و Alexa" },
        ],
      },
    ],
  }),
  R({
    name: "تلویزیون نانوسل ال‌جی ۵۰ اینچ مدل NANO80",
    slug: "lg-50-inch-nanocell-nano80",
    sku: "LG-TV-NANO80-50",
    brand: "ال‌جی",
    cat: "tv-audio",
    price: 46900000,
    stock: 9,
    rating: 4.6,
    reviewCount: 74,
    sold: 168,
    energy: "A",
    warranty: "۲۴ ماه گارانتی جی‌پلاس",
    color: "مشکی",
    badges: ["موجود"],
    img: IMG.tv,
    short: "فناوری NanoCell با رنگ‌های خالص و پردازنده آلفا ۵ نسل ششم",
    desc: "تلویزیون نانوسل ال‌جی با فیلتر نانو ذرات، طول موج‌های اضافی نور را حذف می‌کند تا رنگ‌ها دقیق و طبیعی نمایش داده شوند. رابط کاربری webOS 23 و کنترل جادویی (Magic Remote) تجربه کاربری روانی ارائه می‌دهد.",
    specs: [
      {
        group: "تصویر",
        items: [
          { label: "سایز صفحه", value: "۵۰ اینچ" },
          { label: "فناوری پنل", value: "NanoCell" },
          { label: "پردازنده", value: "α5 Gen6 AI Processor 4K" },
          { label: "رزولوشن", value: "4K UHD" },
          { label: "HDR", value: "HDR10 Pro / HLG" },
        ],
      },
      {
        group: "صدا و اتصالات",
        items: [
          { label: "توان صوتی", value: "۲۰ وات AI Sound" },
          { label: "سیستم عامل", value: "webOS 23" },
          { label: "HDMI", value: "۳ عدد" },
          { label: "بلوتوث", value: "نسخه ۵.۱" },
          { label: "کنترل", value: "Magic Remote" },
        ],
      },
    ],
  }),
  R({
    name: "ساندبار خانگی جی‌پلاس مدل GTV-905 با ساب‌ووفر",
    slug: "g-plus-soundbar-gtv-905",
    sku: "GP-SB-905",
    brand: "جی‌پلاس",
    cat: "tv-audio",
    price: 8450000,
    oldPrice: 9900000,
    stock: 22,
    rating: 4.2,
    reviewCount: 58,
    sold: 302,
    warranty: "۱۸ ماه گارانتی جی‌پلاس",
    color: "مشکی",
    badges: ["تخفیف ویژه"],
    bestSeller: true,
    img: IMG.tv,
    short: "توان خروجی ۳۲۰ وات با ساب‌ووفر بی‌سیم و اتصال بلوتوث ۵.۳",
    desc: "ساندبار GTV-905 با سه کانال صوتی و ساب‌ووفر بی‌سیم، صدای فراگیر سینمایی ایجاد می‌کند. ورودی‌های HDMI ARC، اپتیکال، USB و بلوتوث امکان اتصال به انواع تلویزیون و موبایل را فراهم می‌کند.",
    specs: [
      {
        group: "مشخصات صوتی",
        items: [
          { label: "توان خروجی", value: "۳۲۰ وات" },
          { label: "کانال", value: "۳.۱ کانال" },
          { label: "ساب‌ووفر", value: "بی‌سیم ۶.۵ اینچ" },
          { label: "حالت‌ها", value: "سینما، موسیقی، خبر، شب" },
        ],
      },
      {
        group: "اتصالات",
        items: [
          { label: "HDMI ARC", value: "دارد" },
          { label: "ورودی اپتیکال", value: "دارد" },
          { label: "بلوتوث", value: "نسخه ۵.۳" },
          { label: "USB", value: "پخش مستقیم موسیقی" },
        ],
      },
    ],
  }),
  R({
    name: "تلویزیون تی‌سی‌ال ۴۳ اینچ Full HD مدل S5400",
    slug: "tcl-43-inch-full-hd-s5400",
    sku: "TCL-TV-S5400-43",
    brand: "تی‌سی‌ال",
    cat: "tv-audio",
    price: 15800000,
    stock: 31,
    rating: 4.1,
    reviewCount: 42,
    sold: 187,
    energy: "A",
    warranty: "۲۴ ماه گارانتی",
    color: "مشکی",
    badges: ["اقتصادی"],
    img: IMG.tv,
    short: "تلویزیون اندرویدی فول‌اچ‌دی مناسب اتاق خواب و فضاهای کوچک",
    desc: "تی‌سی‌ال S5400 با اندروید تی‌وی، دسترسی کامل به گوگل‌پلی و دستیار گوگل را فراهم می‌کند. حاشیه باریک و پایه‌های دوطرفه، نصب روی میز یا دیوار را آسان کرده است.",
    specs: [
      {
        group: "تصویر",
        items: [
          { label: "سایز صفحه", value: "۴۳ اینچ" },
          { label: "رزولوشن", value: "Full HD 1920×1080" },
          { label: "HDR", value: "HDR10" },
          { label: "نرخ نوسازی", value: "۶۰ هرتز" },
        ],
      },
      {
        group: "امکانات",
        items: [
          { label: "سیستم عامل", value: "Android TV 11" },
          { label: "توان صوتی", value: "۲×۱۰ وات" },
          { label: "HDMI", value: "۲ عدد" },
          { label: "گیرنده دیجیتال", value: "DVB-T2 داخلی" },
        ],
      },
    ],
  }),
  R({
    name: "سینمای خانگی سونی مدل HT-S400 توان ۳۳۰ وات",
    slug: "sony-home-theater-ht-s400",
    sku: "SNY-HT-S400",
    brand: "سونی",
    cat: "tv-audio",
    price: 19300000,
    stock: 0,
    rating: 4.7,
    reviewCount: 35,
    sold: 96,
    warranty: "۱۸ ماه گارانتی",
    color: "مشکی",
    badges: ["ناموجود"],
    img: IMG.tv,
    short: "ساندبار ۲.۱ کانال با صدای فراگیر S-Force PRO و بلوتوث",
    desc: "HT-S400 با فناوری S-Force PRO Front Surround، صدایی سه‌بعدی بدون نیاز به اسپیکر عقب تولید می‌کند. نمایشگر LED روی بدنه، حالت صدا و اتصال فعال را نشان می‌دهد.",
    specs: [
      {
        group: "مشخصات صوتی",
        items: [
          { label: "توان کل", value: "۳۳۰ وات" },
          { label: "کانال", value: "۲.۱" },
          { label: "فناوری فراگیر", value: "S-Force PRO" },
          { label: "ساب‌ووفر", value: "بی‌سیم ۱۶۰ وات" },
        ],
      },
      {
        group: "اتصالات",
        items: [
          { label: "HDMI ARC", value: "دارد" },
          { label: "بلوتوث", value: "نسخه ۵.۰" },
          { label: "اپتیکال", value: "دارد" },
          { label: "نصب دیواری", value: "پشتیبانی می‌شود" },
        ],
      },
    ],
  }),

  // ── یخچال و فریزر ─────────────────────────────────────
  R({
    name: "یخچال فریزر دوقلو اسنوا مدل SF-1200 سفید",
    slug: "snowa-twin-fridge-freezer-sf-1200",
    sku: "SNW-RF-SF1200",
    brand: "اسنوا",
    cat: "fridge-freezer",
    price: 62900000,
    oldPrice: 69500000,
    stock: 8,
    rating: 4.4,
    reviewCount: 87,
    sold: 156,
    energy: "A+",
    warranty: "۱۲۴ ماه گارانتی کمپرسور",
    color: "سفید صدفی",
    badges: ["پرفروش", "نصب رایگان"],
    featured: true,
    bestSeller: true,
    img: IMG.fridge,
    short: "مجموع ظرفیت ۶۰۴ لیتر با کمپرسور اینورتر و نمایشگر لمسی",
    desc: "دوقلوی اسنوا SF-1200 با سیستم سرمایش چندگانه و بدون برفک، دمای یکنواختی در تمام طبقات ایجاد می‌کند. محفظه میوه و سبزیجات با کنترل رطوبت و یخ‌ساز اتوماتیک از امکانات کاربردی آن است.",
    specs: [
      {
        group: "ظرفیت و ابعاد",
        items: [
          { label: "ظرفیت کل", value: "۶۰۴ لیتر" },
          { label: "یخچال", value: "۳۵۰ لیتر" },
          { label: "فریزر", value: "۲۵۴ لیتر" },
          { label: "ابعاد", value: "۱۸۲ × ۱۲۰ × ۷۲ سانتی‌متر" },
        ],
      },
      {
        group: "فنی",
        items: [
          { label: "نوع کمپرسور", value: "اینورتر کم‌مصرف" },
          { label: "برفک", value: "بدون برفک (No Frost)" },
          { label: "رده انرژی", value: "A+" },
          { label: "نمایشگر", value: "لمسی دیجیتال روی درب" },
          { label: "یخ‌ساز", value: "اتوماتیک" },
        ],
      },
    ],
  }),
  R({
    name: "یخچال ساید بای ساید سامسونگ ۳۰ فوت مدل RS62",
    slug: "samsung-side-by-side-30ft-rs62",
    sku: "SMS-RF-RS62",
    brand: "سامسونگ",
    cat: "fridge-freezer",
    price: 98500000,
    stock: 4,
    rating: 4.9,
    reviewCount: 51,
    sold: 78,
    energy: "A++",
    warranty: "۱۸ ماه سام سرویس + ۱۰ سال کمپرسور",
    color: "نقره‌ای استیل",
    badges: ["ویژه", "ارسال با باربری اختصاصی"],
    featured: true,
    img: IMG.fridge,
    short: "ساید بای ساید با آب‌سردکن، یخ‌ساز و فناوری SpaceMax",
    desc: "سامسونگ RS62 با دیواره‌های نازک‌تر SpaceMax ظرفیت داخلی بیشتری نسبت به ابعاد بیرونی ارائه می‌دهد. سیستم All-Around Cooling دما و رطوبت هر طبقه را به‌صورت مستقل کنترل می‌کند.",
    specs: [
      {
        group: "ظرفیت و ابعاد",
        items: [
          { label: "ظرفیت کل", value: "۶۲۰ لیتر (۳۰ فوت)" },
          { label: "نوع", value: "ساید بای ساید" },
          { label: "ابعاد", value: "۱۷۸ × ۹۱ × ۷۲ سانتی‌متر" },
          { label: "تعداد طبقات", value: "۴ طبقه شیشه‌ای مقاوم" },
        ],
      },
      {
        group: "فنی",
        items: [
          { label: "کمپرسور", value: "Digital Inverter" },
          { label: "سرمایش", value: "All-Around Cooling" },
          { label: "آبسردکن و یخ‌ساز", value: "دارد" },
          { label: "فیلتر بوگیر", value: "Deodorizing Filter" },
          { label: "رده انرژی", value: "A++" },
        ],
      },
    ],
  }),
  R({
    name: "فریزر صندوقی الکترواستیل ۲۴۰ لیتری مدل EI-240",
    slug: "electrosteel-chest-freezer-ei-240",
    sku: "ELS-FR-EI240",
    brand: "الکترواستیل",
    cat: "fridge-freezer",
    price: 24700000,
    oldPrice: 27300000,
    stock: 17,
    rating: 4.3,
    reviewCount: 63,
    sold: 241,
    energy: "A",
    warranty: "۳۰ ماه گارانتی",
    color: "سفید",
    badges: ["پرفروش"],
    bestSeller: true,
    img: IMG.fridge,
    short: "مناسب فروشگاه‌ها و خانواده‌های پرجمعیت با قفل درب و سبد متحرک",
    desc: "فریزر صندوقی EI-240 با ظرفیت ۲۴۰ لیتر و بدنه عایق فشرده، در صورت قطعی برق تا ۲۴ ساعت دما را حفظ می‌کند. کنترلر دیجیتال دما و چراغ هشدار افزایش دما از ویژگی‌های آن است.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "ظرفیت", value: "۲۴۰ لیتر" },
          { label: "نوع", value: "صندوقی (Chest)" },
          { label: "حفظ دما در قطعی برق", value: "۲۴ ساعت" },
          { label: "سبد", value: "۲ سبد متحرک" },
        ],
      },
      {
        group: "فنی",
        items: [
          { label: "کنترل دما", value: "دیجیتال با نمایشگر" },
          { label: "گاز مبرد", value: "R600a" },
          { label: "قفل درب", value: "دارد" },
          { label: "چرخ", value: "۴ چرخ گردان" },
        ],
      },
    ],
  }),
  R({
    name: "یخچال فریزر کمبی دوو مدل D2F-0052",
    slug: "daewoo-combi-fridge-d2f-0052",
    sku: "DWO-RF-D2F0052",
    brand: "دوو",
    cat: "fridge-freezer",
    price: 41300000,
    stock: 11,
    rating: 4.2,
    reviewCount: 39,
    sold: 112,
    energy: "A+",
    warranty: "۲۴ ماه گارانتی دوو",
    color: "استیل ضدزنگ",
    badges: ["موجود"],
    img: IMG.fridge,
    short: "یخچال فریزر بالا‌پایین ۴۰۰ لیتری با کشوی تازگی‌ساز",
    desc: "مدل کمبی دوو با جریان هوای چندگانه و محفظه Fresh Zone، ماندگاری مواد غذایی را افزایش می‌دهد. طبقات شیشه‌ای مقاوم تا ۱۰۰ کیلوگرم بار را تحمل می‌کنند.",
    specs: [
      {
        group: "ظرفیت",
        items: [
          { label: "ظرفیت کل", value: "۴۰۰ لیتر" },
          { label: "چیدمان", value: "فریزر بالا" },
          { label: "طبقات", value: "۳ طبقه + ۲ کشو" },
        ],
      },
      {
        group: "فنی",
        items: [
          { label: "کمپرسور", value: "اینورتر" },
          { label: "برفک", value: "بدون برفک" },
          { label: "نمایشگر", value: "LED داخلی" },
          { label: "حالت انجماد سریع", value: "دارد" },
        ],
      },
    ],
  }),
  R({
    name: "یخچال تک درب هیمالیا ۴۰۰ لیتری مدل HM-400",
    slug: "himalia-single-door-hm-400",
    sku: "HIM-RF-HM400",
    brand: "هیمالیا",
    cat: "fridge-freezer",
    price: 22400000,
    stock: 19,
    rating: 4.0,
    reviewCount: 44,
    sold: 173,
    energy: "A",
    warranty: "۲۴ ماه گارانتی",
    color: "سفید",
    badges: ["اقتصادی"],
    img: IMG.fridge,
    short: "یخچال تک درب جادار با مصرف کم و طراحی کلاسیک",
    desc: "هیمالیا HM-400 برای خانواده‌های کوچک و محیط‌های اداری مناسب است. محفظه فریزر داخلی، چراغ LED و طبقات قابل تنظیم دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "ظرفیت", value: "۴۰۰ لیتر" },
          { label: "نوع", value: "تک درب با فریزر داخلی" },
          { label: "ارتفاع", value: "۱۷۵ سانتی‌متر" },
          { label: "رده انرژی", value: "A" },
        ],
      },
    ],
  }),
  R({
    name: "یخچال فریزر جی‌پلاس مدل GDF-7750 اینورتر",
    slug: "g-plus-combi-fridge-gdf-7750",
    sku: "GP-RF-GDF7750",
    brand: "جی‌پلاس",
    cat: "fridge-freezer",
    price: 36800000,
    oldPrice: 40200000,
    stock: 13,
    rating: 4.1,
    reviewCount: 28,
    sold: 84,
    energy: "A+",
    warranty: "۱۲۴ ماه گارانتی کمپرسور",
    color: "دودی",
    badges: ["تخفیف ویژه"],
    isNew: true,
    img: IMG.fridge,
    short: "طراحی مدرن با دستگیره مخفی و پنل کنترل خارجی",
    desc: "جی‌پلاس GDF-7750 با ظرفیت ۵۳۰ لیتر، جریان هوای چندگانه و فیلتر ضدباکتری ارائه می‌دهد. بدنه ضد اثر انگشت و دستگیره‌های مخفی ظاهری یکدست به آشپزخانه می‌دهد.",
    specs: [
      {
        group: "ظرفیت",
        items: [
          { label: "ظرفیت کل", value: "۵۳۰ لیتر" },
          { label: "چیدمان", value: "فریزر پایین (Combi)" },
          { label: "یخ‌ساز", value: "نیمه‌اتوماتیک" },
        ],
      },
      {
        group: "فنی",
        items: [
          { label: "کمپرسور", value: "اینورتر دیجیتال" },
          { label: "فیلتر", value: "آنتی‌باکتریال" },
          { label: "پنل کنترل", value: "لمسی بیرونی" },
          { label: "رده انرژی", value: "A+" },
        ],
      },
    ],
  }),

  // ── لباسشویی و ظرفشویی ─────────────────────────────────
  R({
    name: "ماشین لباسشویی پاکشوما ۹ کیلوگرم مدل TFP-96400",
    slug: "pakshoma-washing-machine-9kg-tfp-96400",
    sku: "PKS-WM-TFP96400",
    brand: "پاکشوما",
    cat: "laundry-dishwasher",
    price: 32900000,
    oldPrice: 36400000,
    stock: 16,
    rating: 4.6,
    reviewCount: 152,
    sold: 508,
    energy: "A+++",
    warranty: "۱۴۶ ماه گارانتی موتور",
    color: "سفید",
    badges: ["پرفروش", "نصب رایگان"],
    featured: true,
    bestSeller: true,
    img: IMG.laundry,
    short: "۱۵ برنامه شستشو با موتور اینورتر و سیستم بخارشو",
    desc: "پاکشوما TFP-96400 با ظرفیت ۹ کیلوگرم، مناسب خانواده‌های پرجمعیت است. موتور دایرکت درایو نویز و لرزش را کاهش می‌دهد و برنامه بخارشو برای لباس نوزاد و افراد حساس کاربرد دارد.",
    specs: [
      {
        group: "شستشو",
        items: [
          { label: "ظرفیت", value: "۹ کیلوگرم" },
          { label: "تعداد برنامه", value: "۱۵ برنامه" },
          { label: "حداکثر دور خشک‌کن", value: "۱۴۰۰ دور در دقیقه" },
          { label: "شستشوی بخار", value: "دارد" },
          { label: "شستشوی سریع", value: "۱۵ دقیقه‌ای" },
        ],
      },
      {
        group: "فنی",
        items: [
          { label: "موتور", value: "اینورتر دایرکت درایو" },
          { label: "سطح صدا", value: "۴۹ دسی‌بل" },
          { label: "رده انرژی", value: "A+++" },
          { label: "نمایشگر", value: "LED لمسی" },
          { label: "قفل کودک", value: "دارد" },
        ],
      },
    ],
  }),
  R({
    name: "ماشین لباسشویی بوش ۸ کیلوگرم سری ۶ مدل WAN28280",
    slug: "bosch-washing-machine-8kg-series-6",
    sku: "BSH-WM-WAN28280",
    brand: "بوش",
    cat: "laundry-dishwasher",
    price: 58400000,
    stock: 5,
    rating: 4.8,
    reviewCount: 67,
    sold: 132,
    energy: "A+++",
    warranty: "۲۴ ماه گارانتی بوش سرویس",
    color: "سفید",
    badges: ["ویژه"],
    featured: true,
    img: IMG.laundry,
    short: "فناوری EcoSilence Drive و ActiveWater Plus با مصرف بهینه",
    desc: "بوش سری ۶ با سنسور تشخیص وزن و میزان کف، مصرف آب و برق را تا ۳۰ درصد کاهش می‌دهد. برنامه AllergyPlus برای حذف آلرژن‌ها و دیگ VarioDrum برای محافظت از الیاف لباس طراحی شده است.",
    specs: [
      {
        group: "شستشو",
        items: [
          { label: "ظرفیت", value: "۸ کیلوگرم" },
          { label: "تعداد برنامه", value: "۱۴ برنامه" },
          { label: "دور خشک‌کن", value: "۱۴۰۰ دور" },
          { label: "برنامه ضد آلرژی", value: "AllergyPlus" },
        ],
      },
      {
        group: "فنی",
        items: [
          { label: "موتور", value: "EcoSilence Drive بدون ذغال" },
          { label: "مدیریت آب", value: "ActiveWater Plus" },
          { label: "سطح صدا", value: "۴۷ دسی‌بل" },
          { label: "دیگ", value: "VarioDrum" },
          { label: "رده انرژی", value: "A+++" },
        ],
      },
    ],
  }),
  R({
    name: "ماشین ظرفشویی ال‌جی ۱۴ نفره مدل DF42",
    slug: "lg-dishwasher-14-place-df42",
    sku: "LG-DW-DF42",
    brand: "ال‌جی",
    cat: "laundry-dishwasher",
    price: 44900000,
    oldPrice: 48700000,
    stock: 7,
    rating: 4.7,
    reviewCount: 48,
    sold: 96,
    energy: "A++",
    warranty: "۱۸ ماه گارانتی",
    color: "استیل",
    badges: ["تخفیف ویژه"],
    img: IMG.laundry,
    short: "شستشوی بخار TrueSteam با بازوی چهارگانه QuadWash",
    desc: "ظرفشویی ال‌جی با چهار بازوی آب‌پاش و فناوری QuadWash، حتی ظروف بزرگ و عمیق را کامل می‌شوید. سبد سوم مخصوص قاشق و چنگال و موتور اینورتر Direct Drive از ویژگی‌های آن است.",
    specs: [
      {
        group: "شستشو",
        items: [
          { label: "ظرفیت", value: "۱۴ نفره" },
          { label: "تعداد برنامه", value: "۹ برنامه" },
          { label: "فناوری بخار", value: "TrueSteam" },
          { label: "بازوی آب‌پاش", value: "QuadWash چهارگانه" },
        ],
      },
      {
        group: "فنی",
        items: [
          { label: "موتور", value: "Inverter Direct Drive" },
          { label: "خشک‌کن", value: "Condensing + باز شدن خودکار درب" },
          { label: "سطح صدا", value: "۴۴ دسی‌بل" },
          { label: "سبد", value: "۳ سبد با ارتفاع متغیر" },
        ],
      },
    ],
  }),
  R({
    name: "ماشین لباسشویی اسنوا ۷ کیلوگرم مدل SWM-74",
    slug: "snowa-washing-machine-7kg-swm-74",
    sku: "SNW-WM-SWM74",
    brand: "اسنوا",
    cat: "laundry-dishwasher",
    price: 21700000,
    stock: 24,
    rating: 4.2,
    reviewCount: 112,
    sold: 389,
    energy: "A++",
    warranty: "۱۲۴ ماه گارانتی موتور",
    color: "سفید",
    badges: ["پرفروش"],
    bestSeller: true,
    img: IMG.laundry,
    short: "گزینه اقتصادی با ۱۲ برنامه و صفحه نمایش دیجیتال",
    desc: "اسنوا SWM-74 با ظرفیت ۷ کیلوگرم برای خانواده‌های سه تا چهار نفره ایده‌آل است. سیستم عیب‌یاب خودکار و قفل کودک دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "ظرفیت", value: "۷ کیلوگرم" },
          { label: "تعداد برنامه", value: "۱۲ برنامه" },
          { label: "دور خشک‌کن", value: "۱۲۰۰ دور" },
          { label: "رده انرژی", value: "A++" },
        ],
      },
    ],
  }),
  R({
    name: "ماشین خشک‌کن لباس دوو ۹ کیلوگرمی مدل DWD-9011",
    slug: "daewoo-clothes-dryer-9kg-dwd-9011",
    sku: "DWO-DR-DWD9011",
    brand: "دوو",
    cat: "laundry-dishwasher",
    price: 27300000,
    stock: 10,
    rating: 4.3,
    reviewCount: 31,
    sold: 64,
    energy: "A++",
    warranty: "۲۴ ماه گارانتی",
    color: "سفید",
    badges: ["جدید"],
    isNew: true,
    img: IMG.laundry,
    short: "خشک‌کن حرارتی با سنسور رطوبت و برنامه ضد چروک",
    desc: "خشک‌کن دوو با سنسور رطوبت، پایان چرخه را به‌صورت هوشمند تشخیص می‌دهد تا لباس‌ها بیش از حد گرم نشوند. قابلیت نصب روی لباسشویی با پایه مخصوص دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "ظرفیت", value: "۹ کیلوگرم" },
          { label: "نوع خشک‌کن", value: "حرارتی با سنسور رطوبت" },
          { label: "تعداد برنامه", value: "۱۴ برنامه" },
          { label: "ضد چروک", value: "دارد" },
          { label: "رده انرژی", value: "A++" },
        ],
      },
    ],
  }),
  R({
    name: "ماشین ظرفشویی بوش سری ۴ مدل SMS4HMI",
    slug: "bosch-dishwasher-series-4-sms4hmi",
    sku: "BSH-DW-SMS4HMI",
    brand: "بوش",
    cat: "laundry-dishwasher",
    price: 39900000,
    stock: 0,
    rating: 4.5,
    reviewCount: 27,
    sold: 55,
    energy: "A++",
    warranty: "۲۴ ماه گارانتی",
    color: "استیل",
    badges: ["ناموجود"],
    img: IMG.laundry,
    short: "ظرفشویی ۱۳ نفره با اتصال هوشمند Home Connect",
    desc: "بوش سری ۴ از طریق اپلیکیشن Home Connect قابل کنترل است و میزان قرص مصرفی را گزارش می‌دهد. سیستم AquaStop از نشتی آب جلوگیری می‌کند.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "ظرفیت", value: "۱۳ نفره" },
          { label: "تعداد برنامه", value: "۶ برنامه" },
          { label: "اتصال هوشمند", value: "Home Connect Wi-Fi" },
          { label: "محافظت از نشتی", value: "AquaStop" },
        ],
      },
    ],
  }),

  // ── سرمایش و گرمایش ───────────────────────────────────
  R({
    name: "کولر گازی اسپلیت ایران‌رادیاتور ۲۴۰۰۰ اینورتر",
    slug: "iran-radiator-split-ac-24000-inverter",
    sku: "IRR-AC-24INV",
    brand: "ایران‌رادیاتور",
    cat: "heating-cooling",
    price: 46500000,
    oldPrice: 51000000,
    stock: 9,
    rating: 4.4,
    reviewCount: 58,
    sold: 141,
    energy: "A",
    warranty: "۶۰ ماه گارانتی کمپرسور",
    color: "سفید",
    badges: ["پرفروش", "نصب با هماهنگی"],
    featured: true,
    bestSeller: true,
    img: IMG.hvac,
    short: "سرمایش و گرمایش تا ۶۰ مترمربع با کمپرسور اینورتر",
    desc: "کولر گازی ۲۴۰۰۰ ایران‌رادیاتور با گاز مبرد R410a و کمپرسور اینورتر، مصرف برق را تا ۴۰ درصد کاهش می‌دهد. فیلتر چندلایه ضدگرد و غبار و حالت خواب هوشمند دارد.",
    specs: [
      {
        group: "ظرفیت",
        items: [
          { label: "ظرفیت سرمایش", value: "۲۴۰۰۰ BTU/h" },
          { label: "سطح پوشش", value: "۴۵ تا ۶۰ مترمربع" },
          { label: "نوع", value: "اسپلیت دیواری دوکاره" },
        ],
      },
      {
        group: "فنی",
        items: [
          { label: "کمپرسور", value: "روتاری اینورتر" },
          { label: "گاز مبرد", value: "R410a" },
          { label: "رده انرژی", value: "A" },
          { label: "فیلتر", value: "چندلایه ضدباکتری" },
          { label: "حالت خواب", value: "هوشمند" },
        ],
      },
    ],
  }),
  R({
    name: "کولر گازی جی‌پلاس ۱۸۰۰۰ اینورتر مدل GTAC-18",
    slug: "g-plus-split-ac-18000-inverter",
    sku: "GP-AC-GTAC18",
    brand: "جی‌پلاس",
    cat: "heating-cooling",
    price: 33900000,
    stock: 15,
    rating: 4.2,
    reviewCount: 44,
    sold: 118,
    energy: "A+",
    warranty: "۱۸ ماه گارانتی + ۵ سال کمپرسور",
    color: "سفید",
    badges: ["موجود"],
    img: IMG.hvac,
    short: "مناسب فضاهای ۳۰ تا ۴۵ متری با کنترل وای‌فای",
    desc: "کولر گازی جی‌پلاس GTAC-18 امکان کنترل از راه دور با اپلیکیشن موبایل را دارد. پرتاب باد چهارجهته و حالت توربو از دیگر امکانات است.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "ظرفیت", value: "۱۸۰۰۰ BTU/h" },
          { label: "سطح پوشش", value: "۳۰ تا ۴۵ مترمربع" },
          { label: "کنترل وای‌فای", value: "دارد" },
          { label: "گاز مبرد", value: "R410a" },
          { label: "رده انرژی", value: "A+" },
        ],
      },
    ],
  }),
  R({
    name: "پکیج دیواری بوتان مدل پرلا پرو ۲۴ هزار",
    slug: "butane-perla-pro-24-wall-mounted-boiler",
    sku: "BTN-PKG-PERLA24",
    brand: "بوتان",
    cat: "heating-cooling",
    price: 29800000,
    stock: 12,
    rating: 4.5,
    reviewCount: 71,
    sold: 189,
    energy: "A",
    warranty: "۲۴ ماه گارانتی بوتان",
    color: "سفید",
    badges: ["پرفروش"],
    bestSeller: true,
    img: IMG.hvac,
    short: "گرمایش آب مصرفی و رادیاتور برای واحدهای تا ۱۵۰ متر",
    desc: "پکیج پرلا پرو با دو مبدل حرارتی مجزا و صفحه نمایش دیجیتال، دمای آب گرم را پایدار نگه می‌دارد. سیستم محافظت در برابر یخ‌زدگی و افت فشار آب دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "ظرفیت حرارتی", value: "۲۴۰۰۰ کیلوکالری" },
          { label: "متراژ مناسب", value: "تا ۱۵۰ مترمربع" },
          { label: "مبدل حرارتی", value: "دو مبدل (بایت‌رمیک)" },
          { label: "نوع دودکش", value: "فن‌دار" },
          { label: "راندمان", value: "۹۳ درصد" },
        ],
      },
    ],
  }),
  R({
    name: "آبگرمکن برقی الکترواستیل ۸۰ لیتری مدل EWH-80",
    slug: "electrosteel-electric-water-heater-80l",
    sku: "ELS-EWH-80",
    brand: "الکترواستیل",
    cat: "heating-cooling",
    price: 12400000,
    oldPrice: 13900000,
    stock: 21,
    rating: 4.1,
    reviewCount: 36,
    sold: 143,
    energy: "B",
    warranty: "۶۰ ماه گارانتی مخزن",
    color: "سفید",
    badges: ["تخفیف ویژه"],
    img: IMG.hvac,
    short: "مخزن لعاب‌کاری شده با ترموستات ایمنی و المنت ۲۰۰۰ وات",
    desc: "آبگرمکن EWH-80 با عایق فشرده پلی‌اورتان، اتلاف حرارتی را کاهش می‌دهد. ترموستات دوگانه و شیر اطمینان از خطرات احتمالی جلوگیری می‌کند.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "ظرفیت", value: "۸۰ لیتر" },
          { label: "توان المنت", value: "۲۰۰۰ وات" },
          { label: "فشار کاری", value: "۸ بار" },
          { label: "عایق", value: "پلی‌اورتان فشرده" },
          { label: "ترموستات", value: "دوگانه با قطع ایمنی" },
        ],
      },
    ],
  }),
  R({
    name: "رادیاتور برقی روغنی پارس خزر ۱۱ پره",
    slug: "pars-khazar-oil-radiator-11-fin",
    sku: "PKH-OR-11",
    brand: "پارس خزر",
    cat: "heating-cooling",
    price: 7800000,
    stock: 27,
    rating: 4.0,
    reviewCount: 52,
    sold: 226,
    warranty: "۱۲ ماه گارانتی",
    color: "سفید",
    badges: ["پرفروش"],
    img: IMG.hvac,
    short: "گرمایش بی‌صدا با تایمر ۲۴ ساعته و ترموستات قابل تنظیم",
    desc: "رادیاتور روغنی پارس خزر برای اتاق خواب و محیط کار مناسب است. محفظه جمع‌کن کابل، چرخ‌های گردان و محافظ واژگونی دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "تعداد پره", value: "۱۱ پره" },
          { label: "توان", value: "۲۵۰۰ وات" },
          { label: "ترموستات", value: "قابل تنظیم" },
          { label: "تایمر", value: "۲۴ ساعته" },
          { label: "ایمنی", value: "قطع خودکار در واژگونی" },
        ],
      },
    ],
  }),
  R({
    name: "پنکه ایستاده الکترواستیل ۱۶ اینچ مدل FS-16",
    slug: "electrosteel-standing-fan-16inch",
    sku: "ELS-FN-FS16",
    brand: "الکترواستیل",
    cat: "heating-cooling",
    price: 4950000,
    stock: 33,
    rating: 3.9,
    reviewCount: 41,
    sold: 197,
    warranty: "۱۲ ماه گارانتی",
    color: "مشکی",
    badges: ["اقتصادی"],
    img: IMG.hvac,
    short: "پنکه پایه‌بلند با سه دور و ارتفاع قابل تنظیم",
    desc: "پنکه ایستاده FS-16 با پره‌های شفاف، جریان هوای یکنواخت ایجاد می‌کند و برای فضاهای تا ۲۵ مترمربع مناسب است.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "قطر پره", value: "۱۶ اینچ" },
          { label: "توان", value: "۵۵ وات" },
          { label: "سرعت", value: "۳ دور" },
          { label: "ارتفاع", value: "قابل تنظیم تا ۱۳۰ سانتی‌متر" },
        ],
      },
    ],
  }),

  // ── جاروبرقی و نظافت ──────────────────────────────────
  R({
    name: "جاروبرقی پارس خزر مدل Turbo 2500 توان ۲۵۰۰ وات",
    slug: "pars-khazar-vacuum-turbo-2500",
    sku: "PKH-VC-2500",
    brand: "پارس خزر",
    cat: "cleaning",
    price: 6850000,
    oldPrice: 7600000,
    stock: 28,
    rating: 4.3,
    reviewCount: 134,
    sold: 462,
    energy: "A",
    warranty: "۲۴ ماه گارانتی",
    color: "قرمز/مشکی",
    badges: ["پرفروش"],
    bestSeller: true,
    img: IMG.cleaning,
    short: "جاروبرقی کیسه‌ای پرقدرت با فیلتر HEPA و لوله تلسکوپی",
    desc: "توربو ۲۵۰۰ با مکش ۳۸۰ وات و فیلتر HEPA، ذرات ریز و آلرژن‌ها را جذب می‌کند. نشانگر پر بودن کیسه و سیم‌جمع‌کن اتوماتیک دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "توان موتور", value: "۲۵۰۰ وات" },
          { label: "قدرت مکش", value: "۳۸۰ وات" },
          { label: "فیلتر", value: "HEPA قابل شستشو" },
          { label: "ظرفیت کیسه", value: "۴ لیتر" },
          { label: "شعاع عملکرد", value: "۹ متر" },
        ],
      },
    ],
  }),
  R({
    name: "جارو شارژی شیائومی Dreame V12 بی‌سیم",
    slug: "xiaomi-dreame-v12-cordless-vacuum",
    sku: "XMI-VC-V12",
    brand: "شیائومی",
    cat: "cleaning",
    price: 14900000,
    stock: 18,
    rating: 4.6,
    reviewCount: 89,
    sold: 274,
    warranty: "۱۸ ماه گارانتی",
    color: "طوسی",
    badges: ["پرفروش"],
    bestSeller: true,
    img: IMG.cleaning,
    short: "مکش ۲۷۰۰۰ پاسکال با باتری ۹۰ دقیقه‌ای و نمایشگر دیجیتال",
    desc: "دریم V12 با موتور ۱۲۵ هزار دور در دقیقه و فیلتراسیون پنج‌مرحله‌ای، ۹۹.۹ درصد ذرات را جدا می‌کند. سری‌های متعدد برای فرش، مبل و سطوح بلند همراه دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "قدرت مکش", value: "۲۷۰۰۰ پاسکال" },
          { label: "شارژدهی", value: "تا ۹۰ دقیقه" },
          { label: "مخزن", value: "۰.۵ لیتر قابل شستشو" },
          { label: "وزن", value: "۱.۶ کیلوگرم" },
          { label: "فیلتر", value: "پنج‌مرحله‌ای HEPA" },
        ],
      },
    ],
  }),
  R({
    name: "ربات جاروبرقی شیائومی Robot Vacuum X10 Plus",
    slug: "xiaomi-robot-vacuum-x10-plus",
    sku: "XMI-RB-X10P",
    brand: "شیائومی",
    cat: "cleaning",
    price: 24600000,
    oldPrice: 27900000,
    stock: 8,
    rating: 4.5,
    reviewCount: 42,
    sold: 87,
    warranty: "۱۸ ماه گارانتی",
    color: "سفید",
    badges: ["جدید", "تخفیف ویژه"],
    isNew: true,
    img: IMG.cleaning,
    short: "نقشه‌برداری لیزری LDS با قابلیت تی‌کشی و تخلیه خودکار",
    desc: "ربات X10 Plus با سنسور لیزری، نقشه خانه را ذخیره می‌کند و مسیر بهینه را انتخاب می‌کند. پایه تخلیه خودکار تا ۶۰ روز نیاز به خالی کردن مخزن را از بین می‌برد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "قدرت مکش", value: "۴۰۰۰ پاسکال" },
          { label: "مسیریابی", value: "لیزری LDS" },
          { label: "تی‌کشی", value: "مخزن آب ۲۵۰ میلی‌لیتر" },
          { label: "پایه تخلیه", value: "خودکار ۲.۵ لیتری" },
          { label: "کنترل", value: "اپلیکیشن Mi Home" },
        ],
      },
    ],
  }),
  R({
    name: "بخارشوی کرشر مدل SC 2 EasyFix",
    slug: "karcher-steam-cleaner-sc2-easyfix",
    sku: "KRC-ST-SC2",
    brand: "کرشر",
    cat: "cleaning",
    price: 11300000,
    stock: 14,
    rating: 4.4,
    reviewCount: 37,
    sold: 92,
    warranty: "۲۴ ماه گارانتی",
    color: "زرد/مشکی",
    badges: ["موجود"],
    img: IMG.cleaning,
    short: "نظافت بدون مواد شیمیایی با بخار ۳.۲ بار و گرم شدن ۶ دقیقه‌ای",
    desc: "بخارشوی SC 2 با دمای بخار بالا، تا ۹۹.۹۹ درصد باکتری‌های سطوح سخت را از بین می‌برد. سری EasyFix برای سرامیک، شیشه و پارچه کاربرد دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "فشار بخار", value: "۳.۲ بار" },
          { label: "ظرفیت مخزن", value: "۱ لیتر" },
          { label: "زمان گرم شدن", value: "۶.۵ دقیقه" },
          { label: "توان", value: "۱۵۰۰ وات" },
        ],
      },
    ],
  }),

  // ── لوازم برقی شخصی ───────────────────────────────────
  R({
    name: "سشوار فیلیپس مدل BHD350 توان ۲۱۰۰ وات",
    slug: "philips-hair-dryer-bhd350",
    sku: "PHL-HD-BHD350",
    brand: "فیلیپس",
    cat: "personal-care",
    price: 3450000,
    oldPrice: 3980000,
    stock: 42,
    rating: 4.5,
    reviewCount: 168,
    sold: 612,
    warranty: "۲۴ ماه گارانتی جهانی",
    color: "مشکی",
    badges: ["پرفروش"],
    bestSeller: true,
    img: IMG.care,
    short: "شش حالت حرارت با فناوری یون‌ساز و سری متمرکزکننده",
    desc: "سشوار BHD350 با تولید یون منفی، وز مو را کاهش می‌دهد و درخشش طبیعی آن را حفظ می‌کند. دکمه هوای سرد برای تثبیت حالت مو و قلاب آویز دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "توان", value: "۲۱۰۰ وات" },
          { label: "حالت", value: "۶ ترکیب حرارت/سرعت" },
          { label: "یون‌ساز", value: "دارد" },
          { label: "سری", value: "متمرکزکننده + دیسپانسر" },
          { label: "طول کابل", value: "۱.۸ متر" },
        ],
      },
    ],
  }),
  R({
    name: "ماشین ریش‌تراش براون سری ۵ مدل 50-W1200s",
    slug: "braun-shaver-series-5-50-w1200s",
    sku: "BRN-SH-S5",
    brand: "براون",
    cat: "personal-care",
    price: 8900000,
    stock: 23,
    rating: 4.6,
    reviewCount: 74,
    sold: 183,
    warranty: "۲۴ ماه گارانتی",
    color: "آبی/مشکی",
    badges: ["موجود"],
    img: IMG.care,
    short: "تیغه سه‌گانه AutoSense با شارژ سریع و ضدآب کامل",
    desc: "سری ۵ براون با سنسور تراکم ریش، توان موتور را تنظیم می‌کند. امکان اصلاح خشک و مرطوب و شستشوی کامل زیر آب را دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "نوع تیغه", value: "سه‌گانه متحرک" },
          { label: "باتری", value: "لیتیوم یون ۵۰ دقیقه" },
          { label: "شارژ سریع", value: "۵ دقیقه" },
          { label: "ضدآب", value: "کاملاً ضدآب (Wet & Dry)" },
          { label: "خط‌زن", value: "Precision Trimmer" },
        ],
      },
    ],
  }),
  R({
    name: "اتو مو حرفه‌ای رمینگتون مدل S8590 کراتینه",
    slug: "remington-hair-straightener-s8590",
    sku: "RMG-HS-S8590",
    brand: "رمینگتون",
    cat: "personal-care",
    price: 4250000,
    stock: 30,
    rating: 4.4,
    reviewCount: 56,
    sold: 198,
    warranty: "۳ سال گارانتی",
    color: "مشکی رزگلد",
    badges: ["جدید"],
    isNew: true,
    img: IMG.care,
    short: "صفحات سرامیکی با روکش کراتین و تنظیم دمای دیجیتال",
    desc: "اتو مو S8590 در ۱۵ ثانیه گرم می‌شود و دمای آن بین ۱۶۰ تا ۲۳۰ درجه قابل تنظیم است. صفحات شناور از فشار بیش از حد به مو جلوگیری می‌کند.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "پوشش صفحات", value: "سرامیک کراتینه" },
          { label: "محدوده دما", value: "۱۶۰ تا ۲۳۰ درجه" },
          { label: "زمان گرم شدن", value: "۱۵ ثانیه" },
          { label: "خاموشی خودکار", value: "پس از ۶۰ دقیقه" },
        ],
      },
    ],
  }),
  R({
    name: "مسواک برقی اورال‌بی مدل Vitality Pro",
    slug: "oral-b-electric-toothbrush-vitality-pro",
    sku: "ORB-TB-VITPRO",
    brand: "اورال‌بی",
    cat: "personal-care",
    price: 2650000,
    stock: 48,
    rating: 4.3,
    reviewCount: 92,
    sold: 341,
    warranty: "۲۴ ماه گارانتی",
    color: "سفید/آبی",
    badges: ["پرفروش"],
    img: IMG.care,
    short: "تکنولوژی نوسانی سه‌بعدی با تایمر ۲ دقیقه‌ای",
    desc: "مسواک برقی Vitality Pro تا ۱۰۰ درصد پلاک بیشتری نسبت به مسواک دستی حذف می‌کند. سه حالت شستشو و سنسور فشار دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "حرکت", value: "نوسانی-چرخشی ۷۶۰۰ دور" },
          { label: "حالت", value: "۳ حالت شستشو" },
          { label: "تایمر", value: "۲ دقیقه‌ای حرفه‌ای" },
          { label: "باتری", value: "قابل شارژ NiMH" },
        ],
      },
    ],
  }),
  R({
    name: "دستگاه بخور سرد و گرم شیائومی مدل DEM-ST636",
    slug: "xiaomi-humidifier-dem-st636",
    sku: "XMI-HM-ST636",
    brand: "شیائومی",
    cat: "personal-care",
    price: 3890000,
    stock: 26,
    rating: 4.2,
    reviewCount: 33,
    sold: 121,
    warranty: "۱۲ ماه گارانتی",
    color: "سفید",
    badges: ["موجود"],
    img: IMG.care,
    short: "مخزن ۵ لیتری با نمایشگر رطوبت و خاموشی خودکار",
    desc: "بخور DEM-ST636 با تولید بخار گرم و سرد، رطوبت محیط را تا ۴۵ ساعت حفظ می‌کند و برای فصل سرما و دستگاه تنفسی مفید است.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "ظرفیت مخزن", value: "۵ لیتر" },
          { label: "مدت کارکرد", value: "تا ۴۵ ساعت" },
          { label: "نمایشگر", value: "رطوبت و دما" },
          { label: "ایمنی", value: "خاموشی خودکار بدون آب" },
        ],
      },
    ],
  }),

  // ── خانه هوشمند ───────────────────────────────────────
  R({
    name: "پریز هوشمند وای‌فای تی‌پی‌لینک مدل Tapo P100",
    slug: "tp-link-tapo-p100-smart-plug",
    sku: "TPL-SM-P100",
    brand: "تی‌پی‌لینک",
    cat: "smart-home",
    price: 1290000,
    oldPrice: 1520000,
    stock: 60,
    rating: 4.4,
    reviewCount: 84,
    sold: 412,
    warranty: "۱۸ ماه گارانتی",
    color: "سفید",
    badges: ["پرفروش", "تخفیف ویژه"],
    bestSeller: true,
    img: IMG.smart,
    short: "کنترل لوازم برقی با اپلیکیشن و دستیار صوتی",
    desc: "پریز Tapo P100 امکان زمان‌بندی، شمارش معکوس و کنترل از راه دور را فراهم می‌کند. حالت Away با خاموش و روشن کردن تصادفی، امنیت خانه را افزایش می‌دهد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "اتصال", value: "Wi-Fi 2.4GHz" },
          { label: "حداکثر جریان", value: "۱۶ آمپر" },
          { label: "اپلیکیشن", value: "Tapo (iOS/Android)" },
          { label: "دستیار صوتی", value: "Google Assistant و Alexa" },
          { label: "زمان‌بندی", value: "دارد" },
        ],
      },
    ],
  }),
  R({
    name: "دوربین مداربسته چرخشی شیائومی Mi 360° 2K",
    slug: "xiaomi-smart-camera-360-2k",
    sku: "XMI-CM-3602K",
    brand: "شیائومی",
    cat: "smart-home",
    price: 3150000,
    stock: 38,
    rating: 4.5,
    reviewCount: 117,
    sold: 388,
    warranty: "۱۸ ماه گارانتی",
    color: "سفید",
    badges: ["پرفروش"],
    bestSeller: true,
    img: IMG.smart,
    short: "کیفیت 2K با دید در شب و تشخیص حرکت هوشمند انسان",
    desc: "دوربین Mi 360° با چرخش افقی کامل، تمام محیط را پوشش می‌دهد و هشدارهای تشخیص انسان را به گوشی ارسال می‌کند. پشتیبانی از کارت حافظه و ذخیره ابری دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "رزولوشن", value: "2K (1296p)" },
          { label: "چرخش", value: "۳۶۰ درجه افقی / ۱۰۸ درجه عمودی" },
          { label: "دید در شب", value: "مادون قرمز تا ۹ متر" },
          { label: "تشخیص", value: "هوشمند انسان و حیوان" },
          { label: "ذخیره‌سازی", value: "کارت حافظه تا ۲۵۶ گیگابایت" },
        ],
      },
    ],
  }),
  R({
    name: "قفل دیجیتال درب سامسونگ مدل SHP-DP509",
    slug: "samsung-digital-door-lock-shp-dp509",
    sku: "SMS-DL-DP509",
    brand: "سامسونگ",
    cat: "smart-home",
    price: 21900000,
    stock: 6,
    rating: 4.7,
    reviewCount: 24,
    sold: 41,
    warranty: "۲۴ ماه گارانتی",
    color: "مشکی مات",
    badges: ["ویژه"],
    featured: true,
    img: IMG.smart,
    short: "ورود با اثر انگشت، رمز، کارت و کلید اضطراری",
    desc: "قفل دیجیتال DP509 با حسگر اثر انگشت خازنی و رمز متغیر، امنیت ورودی خانه را بالا می‌برد. هشدار ورود غیرمجاز و حالت شب دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "روش ورود", value: "اثر انگشت، رمز، کارت، کلید" },
          { label: "ظرفیت اثر انگشت", value: "۱۰۰ کاربر" },
          { label: "بدنه", value: "آلیاژ زاماک ضدخش" },
          { label: "هشدار", value: "ورود غیرمجاز و آتش‌سوزی" },
        ],
      },
    ],
  }),
  R({
    name: "اسپیکر هوشمند بلوتوثی جی‌پلاس مدل GSP-300",
    slug: "g-plus-smart-speaker-gsp-300",
    sku: "GP-SP-300",
    brand: "جی‌پلاس",
    cat: "smart-home",
    price: 2890000,
    stock: 25,
    rating: 4.0,
    reviewCount: 29,
    sold: 108,
    warranty: "۱۲ ماه گارانتی",
    color: "طوسی",
    badges: ["جدید"],
    isNew: true,
    img: IMG.smart,
    short: "اسپیکر بلوتوثی با دستیار صوتی فارسی و ۱۲ ساعت پخش",
    desc: "GSP-300 با باتری ۵۲۰۰ میلی‌آمپر، برای استفاده در حیاط و سفر مناسب است. بدنه ضدآب IPX7 و میکروفون حذف نویز دارد.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "توان", value: "۲۰ وات" },
          { label: "باتری", value: "۱۲ ساعت پخش" },
          { label: "ضدآب", value: "IPX7" },
          { label: "اتصال", value: "بلوتوث ۵.۳ + AUX" },
        ],
      },
    ],
  }),
  R({
    name: "ترموستات هوشمند وای‌فای مدل TH-200 فارسی",
    slug: "smart-wifi-thermostat-th-200",
    sku: "SMT-TH-200",
    brand: "شیائومی",
    cat: "smart-home",
    price: 3900000,
    stock: 19,
    rating: 4.1,
    reviewCount: 18,
    sold: 57,
    warranty: "۱۸ ماه گارانتی",
    color: "سفید",
    badges: ["موجود"],
    img: IMG.smart,
    short: "کنترل پکیج و کولر از راه دور با برنامه‌ریزی هفتگی",
    desc: "ترموستات TH-200 دمای خانه را بر اساس برنامه هفتگی و موقعیت گوشی شما تنظیم می‌کند و تا ۲۳ درصد در مصرف گاز صرفه‌جویی می‌کند.",
    specs: [
      {
        group: "مشخصات",
        items: [
          { label: "نمایشگر", value: "لمسی رنگی ۳.۵ اینچ" },
          { label: "برنامه‌ریزی", value: "۷ روز هفته" },
          { label: "سازگاری", value: "پکیج، کولر گازی، هیتر برقی" },
          { label: "سنسور", value: "دما و رطوبت" },
        ],
      },
    ],
  }),
];

const REVIEW_SEEDS = [
  {
    slug: "pakshoma-washing-machine-9kg-tfp-96400",
    author: "مریم رستگاری",
    city: "اصفهان",
    rating: 5,
    title: "بعد از سه ماه استفاده کاملاً راضی‌ام",
    body: "صدا و لرزش خیلی کمه، حتی وقتی دور ۱۴۰۰ کار می‌کنه تکون نمی‌خوره. برنامه بخارشو برای لباس نوزادم عالیه. نصب هم رایگان انجام شد.",
    pros: ["کم‌صدا", "برنامه بخارشو", "نصب رایگان"],
    cons: ["منوی فارسی کمی ریزه"],
    verified: true,
  },
  {
    slug: "pakshoma-washing-machine-9kg-tfp-96400",
    author: "امیر حسینی",
    city: "کرج",
    rating: 4,
    title: "کیفیت ساخت خوب",
    body: "نسبت به قیمت ارزش خرید بالایی داره. فقط کاش سبد مواد شوینده بزرگ‌تر بود. تحویل در تهران دو روزه انجام شد.",
    pros: ["ارزش خرید", "تحویل سریع"],
    cons: ["محفظه شوینده کوچک"],
    verified: true,
  },
  {
    slug: "snowa-twin-fridge-freezer-sf-1200",
    author: "زهرا کاویانی",
    city: "شیراز",
    rating: 5,
    title: "جادار و بی‌صدا",
    body: "برای خانواده پنج نفره‌مون عالیه. فریزر فضای زیادی داره و یخ‌ساز اتوماتیک خیلی راحته. نمایشگر لمسی هم قشنگ کار می‌کنه.",
    pros: ["ظرفیت بالا", "یخ‌ساز اتوماتیک", "بی‌صدا"],
    cons: [],
    verified: true,
  },
  {
    slug: "xiaomi-dreame-v12-cordless-vacuum",
    author: "سینا مرادی",
    city: "تهران",
    rating: 5,
    title: "مکش فوق‌العاده",
    body: "برای آپارتمان ۹۰ متری با یک بار شارژ کامل کافیه. سری‌های مختلفش برای مبل و گوشه‌ها خیلی کاربردیه.",
    pros: ["مکش قوی", "باتری خوب", "سری‌های متعدد"],
    cons: ["مخزن کوچک"],
    verified: true,
  },
  {
    slug: "iran-radiator-split-ac-24000-inverter",
    author: "نگار شریفی",
    city: "اهواز",
    rating: 4,
    title: "برای گرمای جنوب جواب داد",
    body: "در تابستان اهواز واقعاً خوب کار می‌کنه. نصب رو هماهنگ کردن و یک روزه انجام شد. مصرف برق هم نسبت به کولر قبلی‌مون کمتر شده.",
    pros: ["سرمایش قوی", "مصرف بهینه"],
    cons: ["صدای یونیت بیرونی"],
    verified: true,
  },
  {
    slug: "philips-hair-dryer-bhd350",
    author: "الناز تهرانی",
    city: "مشهد",
    rating: 5,
    title: "سبک و پرقدرت",
    body: "دو ساله استفاده می‌کنم و هنوز مثل روز اول کار می‌کنه. یون‌سازش واقعاً وز مو رو می‌گیره.",
    pros: ["سبک", "یون‌ساز", "دوام"],
    cons: [],
    verified: true,
  },
];

const POSTS = [
  {
    title: "راهنمای انتخاب ماشین لباسشویی؛ ظرفیت، موتور و رده انرژی",
    slug: "washing-machine-buying-guide",
    topic: "راهنمای خرید",
    excerpt:
      "قبل از خرید لباسشویی باید سه سؤال را پاسخ دهید: چند نفره‌اید، فضای نصب چقدر است و چقدر مصرف برق برایتان مهم است. در این مقاله هر سه را بررسی می‌کنیم.",
    image: px(IMG.laundry[1], 1200),
    readingMinutes: 7,
    body: [
      {
        heading: "ظرفیت مناسب خانواده شما",
        text: "برای خانواده دو نفره ظرفیت ۶ تا ۷ کیلوگرم کافی است. خانواده‌های چهار نفره بهتر است به سراغ ۸ تا ۹ کیلوگرم بروند و اگر پرده و پتو را هم در خانه می‌شویید، ظرفیت ۱۰ کیلوگرم به بالا توصیه می‌شود. ظرفیت بیشتر همیشه بهتر نیست؛ چون شستشوی بار کم در ماشین بزرگ، آب و برق را هدر می‌دهد.",
      },
      {
        heading: "موتور اینورتر یا تسمه‌ای؟",
        text: "موتورهای اینورتر بدون ذغال و تسمه کار می‌کنند، لرزش و صدای کمتری دارند و معمولاً ۱۰ سال به بالا گارانتی موتور می‌گیرند. موتورهای تسمه‌ای ارزان‌ترند اما در درازمدت هزینه نگهداری بالاتری دارند. اگر لباسشویی در فضای باز یا کنار اتاق خواب نصب می‌شود، حتماً اینورتر انتخاب کنید.",
      },
      {
        heading: "رده انرژی و هزینه سالانه",
        text: "اختلاف قیمت بین رده A+ و A+++ معمولاً دو تا سه میلیون تومان است، اما در قبض برق سالانه بین ۴۰۰ تا ۷۰۰ هزار تومان صرفه‌جویی می‌شود؛ یعنی کمتر از پنج سال اختلاف قیمت جبران می‌گردد.",
      },
      {
        heading: "برنامه‌های کاربردی که واقعاً استفاده می‌شوند",
        text: "شستشوی سریع ۱۵ دقیقه‌ای، برنامه ضد آلرژی، شستشو با بخار و تأخیر در شروع، چهار برنامه‌ای هستند که بیشترین استفاده را دارند. بقیه برنامه‌ها را قبل از خرید جدی نگیرید.",
      },
    ],
  },
  {
    title: "کولر گازی چند هزار BTU بخریم؟ جدول محاسبه بر اساس متراژ",
    slug: "split-ac-capacity-guide",
    topic: "راهنمای خرید",
    excerpt:
      "ظرفیت اشتباه کولر گازی یعنی قبض برق سنگین و خنک نشدن اتاق. با این جدول ساده، ظرفیت درست را برای هر فضا پیدا کنید.",
    image: px(IMG.hvac[0], 1200),
    readingMinutes: 6,
    body: [
      {
        heading: "فرمول ساده محاسبه",
        text: "برای مناطق معتدل، هر مترمربع فضای مسکونی به حدود ۴۰۰ تا ۵۰۰ BTU نیاز دارد. برای مناطق گرمسیر این عدد را تا ۷۰۰ بالا ببرید. سقف بلند، پنجره بزرگ رو به آفتاب و طبقه آخر ساختمان، ظرفیت مورد نیاز را افزایش می‌دهد.",
      },
      {
        heading: "جدول پیشنهادی",
        text: "اتاق ۱۲ تا ۱۸ متری: ۹۰۰۰ BTU — پذیرایی ۲۰ تا ۳۰ متری: ۱۲۰۰۰ تا ۱۸۰۰۰ BTU — پذیرایی ۳۵ تا ۵۰ متری: ۲۴۰۰۰ BTU — فضای بالای ۶۰ متر: دو یونیت مجزا یا ۳۰۰۰۰ BTU.",
      },
      {
        heading: "اینورتر چقدر صرفه‌جویی می‌کند؟",
        text: "کولر اینورتر به‌جای خاموش و روشن شدن کمپرسور، دور آن را تنظیم می‌کند. در عمل بین ۳۰ تا ۵۰ درصد مصرف برق کاهش می‌یابد و نوسان دمای اتاق هم کمتر می‌شود.",
      },
    ],
  },
  {
    title: "نگهداری یخچال فریزر؛ ۹ کار ساده که عمر دستگاه را دو برابر می‌کند",
    slug: "fridge-maintenance-tips",
    topic: "نگهداری و تعمیرات",
    excerpt:
      "بیشتر خرابی‌های یخچال با هزینه‌های چند میلیونی، ناشی از بی‌توجهی به چند نکته ساده است. این ۹ نکته را جدی بگیرید.",
    image: px(IMG.fridge[0], 1200),
    readingMinutes: 5,
    body: [
      {
        heading: "تمیز کردن کندانسور",
        text: "شبکه پشت یا پایین یخچال هر شش ماه یک بار باید گردگیری شود. تجمع گرد و غبار باعث می‌شود کمپرسور بیشتر کار کند و مصرف برق تا ۲۵ درصد بالا برود.",
      },
      {
        heading: "فاصله از دیوار و تهویه",
        text: "حداقل ۵ سانتی‌متر از دیوار پشت و ۲ سانتی‌متر از هر طرف فاصله بگذارید. یخچال در فضاهای بسته و گرم آشپزخانه، زودتر فرسوده می‌شود.",
      },
      {
        heading: "بررسی لاستیک درب",
        text: "یک برگ کاغذ را لای درب بگذارید و درب را ببندید؛ اگر کاغذ به‌راحتی بیرون کشیده شد، لاستیک خاصیت آب‌بندی خود را از دست داده و باید تعویض شود.",
      },
      {
        heading: "دمای استاندارد",
        text: "دمای مناسب یخچال بین ۳ تا ۵ درجه و فریزر ۱۸- درجه سانتی‌گراد است. تنظیم دمای پایین‌تر نه‌تنها مواد غذایی را تازه‌تر نگه نمی‌دارد، بلکه مصرف را بالا می‌برد.",
      },
    ],
  },
  {
    title: "جاروبرقی کیسه‌ای، مخزنی یا شارژی؟ مقایسه کامل سه نوع",
    slug: "vacuum-cleaner-types-comparison",
    topic: "مقایسه محصول",
    excerpt:
      "هر کدام از این سه نوع جاروبرقی برای یک سبک زندگی مناسب است. با مقایسه قدرت مکش، هزینه نگهداری و راحتی استفاده، انتخاب درستی داشته باشید.",
    image: px(IMG.cleaning[3], 1200),
    readingMinutes: 6,
    body: [
      {
        heading: "جاروبرقی کیسه‌ای",
        text: "قدرت مکش پایدار و فیلتراسیون بهتر برای افراد آلرژیک. هزینه کیسه یدک را باید در بودجه سالانه لحاظ کنید. برای خانه‌های بزرگ با فرش زیاد، بهترین گزینه است.",
      },
      {
        heading: "جاروبرقی مخزنی (سیکلون)",
        text: "بدون هزینه کیسه، اما باید مخزن و فیلتر را مرتب بشویید. اگر در خانه حیوان خانگی دارید، مدل‌های سیکلون با موگیر تخصصی را انتخاب کنید.",
      },
      {
        heading: "جارو شارژی",
        text: "برای نظافت سریع روزانه، پله‌ها و داخل خودرو عالی است. قدرت مکش مدل‌های پرچمدار امروز به جاروبرقی سیمی نزدیک شده، اما زمان کارکرد محدود (۳۰ تا ۹۰ دقیقه) دارد و معمولاً مکمل جاروبرقی اصلی است.",
      },
    ],
  },
];

const COUPONS = [
  { code: "BAHAR10", percent: 10, maxDiscount: 5000000, minSubtotal: 10000000 },
  { code: "KHANEH5", percent: 5, maxDiscount: 2000000, minSubtotal: 5000000 },
  { code: "VIP20", percent: 20, maxDiscount: 12000000, minSubtotal: 40000000 },
];

export async function seedDatabase(options: { force?: boolean } = {}) {
  const existing = await db.execute<{ c: string }>(
    sql`select count(*)::int as c from products`,
  );
  const rows = (Array.isArray(existing)
    ? (existing as unknown as { c: string }[])
    : existing.rows) as { c: string }[];
  const count = Number(rows?.[0]?.c ?? 0);

  if (count > 0 && !options.force) {
    return { seeded: false, products: count };
  }

  if (options.force) {
    await db.delete(orderItems);
    await db.delete(orders);
    await db.delete(reviews);
    await db.delete(products);
    await db.delete(categories);
    await db.delete(coupons);
    await db.delete(posts);
    await db.delete(messages);
  }

  const insertedCats = await db
    .insert(categories)
    .values(CATEGORIES)
    .returning({ id: categories.id, slug: categories.slug });
  const catId = new Map(insertedCats.map((c) => [c.slug, c.id]));

  let index = 0;
  const productRows = PRODUCTS.map((p) => {
    index += 1;
    return {
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      brand: p.brand,
      categoryId: catId.get(p.cat)!,
      shortDescription: p.short,
      description: p.desc,
      price: p.price,
      oldPrice: p.oldPrice ?? null,
      stock: p.stock,
      rating: p.rating,
      reviewCount: p.reviewCount,
      soldCount: p.sold,
      views: 120 + ((index * 137) % 4800),
      images: gallery(p.img, index),
      specs: p.specs,
      badges: p.badges ?? [],
      energyLabel: p.energy ?? null,
      warranty: p.warranty ?? null,
      colorName: p.color ?? null,
      featured: p.featured ?? false,
      bestSeller: p.bestSeller ?? false,
      isNew: p.isNew ?? false,
    };
  });

  const insertedProducts = await db
    .insert(products)
    .values(productRows)
    .returning({ id: products.id, slug: products.slug });
  const prodId = new Map(insertedProducts.map((p) => [p.slug, p.id]));

  await db.insert(coupons).values(COUPONS);

  const reviewRows = REVIEW_SEEDS.map((r, i) => ({
    productId: prodId.get(r.slug)!,
    author: r.author,
    city: r.city,
    rating: r.rating,
    title: r.title,
    body: r.body,
    pros: r.pros,
    cons: r.cons,
    verified: r.verified,
    createdAt: new Date(Date.now() - (i + 2) * 86400000 * 4),
  }));
  await db.insert(reviews).values(reviewRows);

  await db.insert(posts).values(
    POSTS.map((p, i) => ({
      ...p,
      publishedAt: new Date(Date.now() - (i + 1) * 86400000 * 6),
    })),
  );

  // یک سفارش نمونه برای نمایش پنل مدیریت
  const demoProduct = PRODUCTS[0];
  const demo = await db
    .insert(orders)
    .values({
      code: "BRQ-100482",
      customerName: "سارا محمدی",
      phone: "09121234567",
      email: "sara@example.com",
      province: "تهران",
      city: "تهران",
      address: "خیابان ولیعصر، کوچه نسترن، پلاک ۱۲، واحد ۳",
      postalCode: "1435867910",
      paymentMethod: "online",
      status: "delivered",
      itemsCount: 1,
      subtotal: 28900000,
      discount: 0,
      shipping: 0,
      installation: 0,
      total: 28900000,
      createdAt: new Date(Date.now() - 86400000 * 5),
    })
    .returning({ id: orders.id });

  await db.insert(orderItems).values({
    orderId: demo[0].id,
    productId: prodId.get(demoProduct.slug)!,
    name: demoProduct.name,
    brand: demoProduct.brand,
    image: px(IMG.tv[0], 400),
    price: 28900000,
    quantity: 1,
  });

  await db
    .insert(orders)
    .values({
      code: "BRQ-100517",
      customerName: "رضا کریمی",
      phone: "09357654321",
      province: "فارس",
      city: "شیراز",
      address: "بلوار زند، خیابان انوری، پلاک ۴۵",
      paymentMethod: "cod",
      status: "processing",
      itemsCount: 1,
      subtotal: 32900000,
      discount: 0,
      shipping: 0,
      installation: 450000,
      total: 33350000,
      createdAt: new Date(Date.now() - 86400000),
    })
    .returning({ id: orders.id })
    .then(async ([o]) => {
      await db.insert(orderItems).values({
        orderId: o.id,
        productId: prodId.get("pakshoma-washing-machine-9kg-tfp-96400")!,
        name: "ماشین لباسشویی پاکشوما ۹ کیلوگرم مدل TFP-96400",
        brand: "پاکشوما",
        image: px(IMG.laundry[0], 400),
        price: 32900000,
        quantity: 1,
      });
    });

  await db.insert(messages).values({
    name: "حسین نوری",
    email: "hossein@example.com",
    phone: "09123334455",
    subject: "مشاوره خرید پکیج دیواری",
    body: "برای واحد ۱۲۰ متری، پکیج ۲۴ هزار کافی است یا ۲۸ هزار بگیرم؟",
  });

  return { seeded: true, products: productRows.length };
}

let seeding: Promise<void> | null = null;

/**
 * Seeds the catalog once per process (no-op when the database already has
 * products). A Postgres advisory lock serialises the parallel build workers of
 * `next build`, so the static export can start from an empty database.
 */
export function ensureSeeded(): Promise<void> {
  if (!seeding) {
    seeding = (async () => {
      const client = await pool.connect();
      try {
        await client.query("select pg_advisory_lock(74200117)");
        await seedDatabase();
      } finally {
        await client.query("select pg_advisory_unlock(74200117)").catch(() => undefined);
        client.release();
      }
    })().catch((error) => {
      seeding = null;
      throw error;
    });
  }
  return seeding;
}
