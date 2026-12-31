import { db } from "./index";
import {
  categories,
  products,
  reviews,
  coupons,
  posts,
  orders,
  orderItems,
} from "./schema";
import { count } from "drizzle-orm";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed() {
  const [{ value: catCount }] = await db
    .select({ value: count() })
    .from(categories);

  if (catCount > 0) {
    return;
  }

  const insertedCategories = await db
    .insert(categories)
    .values([
      {
        name: "تجهیزات تشخیصی و فشارسنج",
        slug: "diagnostic-devices",
        description: "فشارسنج‌های بازویی و مچی، گوشی پزشکی و تب‌سنج‌های دقیق بالینی",
        icon: "Activity",
        sortOrder: 1,
      },
      {
        name: "تنفسی و اکسیژن‌تراپی",
        slug: "respiratory-care",
        description: "دستگاه اکسیژن‌ساز، نبولایزر اولتراسونیک و پالس اکسیمتر انگشتی",
        icon: "Wind",
        sortOrder: 2,
      },
      {
        name: "قند خون و آزمایشگاهی",
        slug: "glucometer-lab",
        description: "دستگاه تست قند خون، نوار تست و ملزومات پایش دیابت",
        icon: "Droplet",
        sortOrder: 3,
      },
      {
        name: "ارتوپدی و توانبخشی",
        slug: "orthopedic-rehab",
        description: "ویلچرهای سبک آلومینیومی، واکر، عصا و ساپورت‌های ارتوپدی",
        icon: "Accessibility",
        sortOrder: 4,
      },
      {
        name: "تجهیزات مطب و معاینه",
        slug: "clinic-equipment",
        description: "گوشی‌های کاردیولوژی، چراغ قوه معاینه و ابزار تخصصی پزشکان",
        icon: "Stethoscope",
        sortOrder: 5,
      },
      {
        name: "ملزومات مصرفی و پانسمان",
        slug: "medical-consumables",
        description: "دستکش نیتریل و لاتکس، گاز استریل، چسب ضدحساسیت و ست پانسمان",
        icon: "ShieldPlus",
        sortOrder: 6,
      },
    ])
    .returning();

  const catBySlug = Object.fromEntries(
    insertedCategories.map((c) => [c.slug, c.id])
  );

  const insertedProducts = await db
    .insert(products)
    .values([
      {
        title: "فشارسنج دیجیتال بازویی امرن مدل M3 Comfort",
        slug: "omron-m3-comfort-bp-monitor",
        sku: "TK-BP-1001",
        categoryId: catBySlug["diagnostic-devices"],
        brand: "امرن (Omron)",
        shortDescription:
          "دارای کاف هوشمند ۳۶۰ درجه Intelli Wrap، تشخیص آریتمی قلبی و حافظه ذخیره برای ۲ کاربر.",
        description:
          "فشارسنج بازویی امرن مدل M3 Comfort یکی از دقیق‌ترین و پرطرفدارترین فشارسنج‌های خانگی و کلینیکی در جهان است. فناوری انحصاری Intelli Wrap Cuff این امکان را فراهم می‌کند که بدون نگرانی از نحوه دقیق بستن کاف دور بازو، اندازه‌گیری کاملاً دقیقی انجام دهید. این دستگاه دارای تاییدیه بالینی انجمن فشار خون اروپا (ESH) بوده و مناسب استفاده برای بیماران دیابتی و زنان باردار است.",
        price: 4850000,
        salePrice: 4190000,
        stock: 28,
        imageUrl: "/images/prod-bp-monitor.jpg",
        gallery: ["/images/prod-bp-monitor.jpg", "/images/hero-medical.jpg"],
        specs: [
          { label: "نوع دستگاه", value: "دیجیتال تمام اتوماتیک بازویی" },
          { label: "سایز کاف هوشمند", value: "۲۲ تا ۴۲ سانتی‌متر (Intelli Wrap)" },
          { label: "حافظه داخلی", value: "۶۰ عدد برای هر کاربر (۲ کاربر)" },
          { label: "تشخیص آریتمی", value: "بله (نشانگر ضربان نامنظم قلب)" },
          { label: "منبع تغذیه", value: "۴ عدد باتری قلمی + آداپتور برق" },
          { label: "کشور سازنده", value: "ژاپن (مونتاژ ویتنام)" },
        ],
        warranty: "۳۶ ماه گارانتی رسمی و خدمات پس از فروش",
        licenseCode: "IMED-1404-2190",
        isFeatured: true,
        isFlashSale: true,
        rating: 4.9,
        reviewCount: 2,
        salesCount: 184,
      },
      {
        title: "پالس اکسیمتر انگشتی بیورر مدل PO30",
        slug: "beurer-po30-pulse-oximeter",
        sku: "TK-OX-2004",
        categoryId: catBySlug["respiratory-care"],
        brand: "بیورر (Beurer)",
        shortDescription:
          "سنجش دقیق درصد اشباع اکسیژن خون (SpO2) و ضربان قلب با نمایشگر رنگی OLED چرخشی.",
        description:
          "پالس اکسیمتر انگشتی بیورر PO30 یک ابزار تشخیصی سریع، غیرتهاجمی و فوق‌العاده دقیق برای اندازه‌گیری سطح اکسیژن شریانی و نبض است. این دستگاه با ۴ جهت نمایش قابل تنظیم و نمایشگر گرافیکی موج پالس، برای بیماران تنفسی، آسم، کوهنوردان و استفاده روزمره در مطب‌ها و منازل ایده‌آل است.",
        price: 1680000,
        salePrice: 1390000,
        stock: 45,
        imageUrl: "/images/prod-oximeter.jpg",
        gallery: ["/images/prod-oximeter.jpg"],
        specs: [
          { label: "دامنه سنجش SpO2", value: "۷۰٪ تا ۱۰۰٪ با دقت ±۲٪" },
          { label: "دامنه ضربان قلب", value: "۳۰ تا ۲۵۰ ضربه در دقیقه" },
          { label: "صفحه نمایش", value: "رنگی OLED با ۶ حالت نمایش" },
          { label: "خاموشی خودکار", value: "پس از ۸ ثانیه عدم استفاده" },
          { label: "وزن دستگاه", value: "۵۷ گرم همراه با بند و کیف" },
          { label: "کشور برند", value: "آلمان" },
        ],
        warranty: "۲۴ ماه گارانتی تعویض",
        licenseCode: "IMED-1404-3341",
        isFeatured: true,
        isFlashSale: true,
        rating: 4.8,
        reviewCount: 2,
        salesCount: 312,
      },
      {
        title: "دستگاه اکسیژن‌ساز ۵ لیتری زنیت مد مدل ZY-5AW",
        slug: "zenithmed-5l-oxygen-concentrator",
        sku: "TK-OC-3010",
        categoryId: catBySlug["respiratory-care"],
        brand: "زنیت مد (ZenithMed)",
        shortDescription:
          "خلوص اکسیژن ۹۳±۳ درصد مداوم ۲۴ ساعته، صدای فوق‌العاده کم زیر ۴۳ دسی‌بل و خروجی نبولایزر.",
        description:
          "دستگاه اکسیژن‌ساز ۵ لیتری زنیت مد مجهز به کمپرسور بدون روغن با طول عمر بالا و سیستم فیلتراسیون چندمرحله‌ای است. این دستگاه با نمایشگر دیجیتال بزرگ، تایمر برنامه‌ریزی و سیستم هشدار هوشمند افت خلوص اکسیژن، گزینه‌ای مطمئن برای اکسیژن‌تراپی خانگی بیماران COPD، ریوی و سالمندان است.",
        price: 29500000,
        salePrice: 26800000,
        stock: 9,
        imageUrl: "/images/prod-oxygen.jpg",
        gallery: ["/images/prod-oxygen.jpg"],
        specs: [
          { label: "ظرفیت خروجی", value: "۰.۵ تا ۵ لیتر در دقیقه" },
          { label: "درصد خلوص اکسیژن", value: "۹۳٪ ± ۳٪ در تمام سطوح" },
          { label: "میزان صدا", value: "کمتر از ۴۳ دسی‌بل (فوق‌العاده کم‌صدا)" },
          { label: "خروجی نبولایزر", value: "دارد (مستقل)" },
          { label: "آلارم ایمنی", value: "افت خلوص، قطع برق، افت فشار" },
          { label: "وزن خالص", value: "۱۵.۵ کیلوگرم با چرخ‌های قفل‌دار" },
        ],
        warranty: "۲۴ ماه گارانتی + ۱۰ سال خدمات پس از فروش",
        licenseCode: "IMED-1404-5508",
        isFeatured: true,
        isFlashSale: true,
        rating: 4.9,
        reviewCount: 1,
        salesCount: 64,
      },
      {
        title: "گوشی پزشکی کاردیولوژی لیتمن مدل Classic III",
        slug: "littmann-classic-iii-stethoscope",
        sku: "TK-ST-4002",
        categoryId: catBySlug["clinic-equipment"],
        brand: "لیتمن (3M Littmann)",
        shortDescription:
          "دیافراگم دوتایی قابل تنظیم برای بزرگسال و کودک، آکوستیک فوق‌العاده شفاف و شلنگ مقاوم در برابر چربی.",
        description:
          "گوشی پزشکی 3M Littmann Classic III استاندارد طلایی معاینه برای پزشکان، متخصصین داخلی، پرستاران و دانشجویان پزشکی است. دیافراگم یکپارچه آن تمیز کردن و ضدعفونی را بسیار آسان می‌کند و سری دوطرفه آن با برداشتن غشا به راحتی به بل باز (Open Bell) تبدیل می‌شود.",
        price: 7900000,
        salePrice: 7250000,
        stock: 16,
        imageUrl: "/images/prod-stethoscope.jpg",
        gallery: ["/images/prod-stethoscope.jpg"],
        specs: [
          { label: "جنس چست‌پیس", value: "استیل ضدزنگ ماشین‌کاری شده" },
          { label: "طول کلی", value: "۶۹ سانتی‌متر" },
          { label: "نوع دیافراگم", value: "تنظیم‌شونده (بزرگسال و اطفال)" },
          { label: "جنس شلنگ", value: "نسل جدید بدون لاتکس و فتالات" },
          { label: "ساخت کشور", value: "ایالات متحده آمریکا (USA)" },
        ],
        warranty: "۶۰ ماه گارانتی اصالت 3M",
        licenseCode: "IMED-1404-1120",
        isFeatured: true,
        isFlashSale: false,
        rating: 5.0,
        reviewCount: 2,
        salesCount: 142,
      },
      {
        title: "دستگاه تست قند خون آکیوچک مدل Instant همراه ۵۰ عدد نوار",
        slug: "accu-chek-instant-glucometer-kit",
        sku: "TK-GL-5001",
        categoryId: catBySlug["glucometer-lab"],
        brand: "آکیوچک (Accu-Chek)",
        shortDescription:
          "پاسخ‌دهی در کمتر از ۴ ثانیه، نشانگر رنگی محدوده هدف و اتصال بلوتوث به اپلیکیشن موبایل.",
        description:
          "گلوکومتر آکیوچک اینستنت ساخت کمپانی روش آلمان، بدون نیاز به کدگذاری دستی و با نوارهای دارای لبه جذب عریض، آزمایش قند خون را ساده و بی‌دردسر می‌کند. در این پکیج، قلم لنست Softclix، ۱۰ عدد سوزن و بسته ۵۰ عددی نوار تست اصلی قرار دارد.",
        price: 2150000,
        salePrice: 1890000,
        stock: 37,
        imageUrl: "/images/prod-glucometer.jpg",
        gallery: ["/images/prod-glucometer.jpg"],
        specs: [
          { label: "زمان اندازه‌گیری", value: "کمتر از ۴ ثانیه" },
          { label: "حجم نمونه خون", value: "۰.۶ میکرولیتر" },
          { label: "حافظه ذخیره", value: "۷۲۰ تست با تاریخ و ساعت" },
          { label: "اتصال هوشمند", value: "بلوتوث (اپلیکیشن mySugr)" },
          { label: "اقلام همراه", value: "۵۰ عدد نوار تست + قلم لنست + کیف" },
        ],
        warranty: "گارانتی مادام‌العمر دستگاه",
        licenseCode: "IMED-1404-4099",
        isFeatured: true,
        isFlashSale: true,
        rating: 4.9,
        reviewCount: 1,
        salesCount: 265,
      },
      {
        title: "تب‌سنج دیجیتال لیزری غیرتماسی بیورر مدل FT85",
        slug: "beurer-ft85-infrared-thermometer",
        sku: "TK-TH-1009",
        categoryId: catBySlug["diagnostic-devices"],
        brand: "بیورر (Beurer)",
        shortDescription:
          "اندازه‌گیری دمای بدن، محیط و اشیا از فاصله ۲ تا ۳ سانتی‌متری در ۱ ثانیه با آلارم تب.",
        description:
          "تب‌سنج مادون قرمز غیرتماسی بیورر FT85 با دقت بالینی بالا بدون نیاز به تماس با پوست، دمای پیشانی نوزادان، کودکان و بزرگسالان را در یک ثانیه نمایش می‌دهد. صفحه نمایش دارای نور پس‌زمینه و شکلک وضعیت نرمال یا تب است.",
        price: 2350000,
        salePrice: null,
        stock: 22,
        imageUrl: "/images/prod-thermometer.jpg",
        gallery: ["/images/prod-thermometer.jpg"],
        specs: [
          { label: "فاصله سنجش", value: "۲ تا ۳ سانتی‌متر بدون تماس" },
          { label: "سرعت اندازه‌گیری", value: "۱ ثانیه" },
          { label: "حافظه", value: "۶۰ جایگاه ثبت دما" },
          { label: "آلارم تب", value: "هشدار صوتی و تصویری بالای ۳۸ درجه" },
          { label: "کاربرد سه‌گانه", value: "دمای بدن، محیط و شیشه شیر" },
        ],
        warranty: "۲۴ ماه گارانتی رسمی",
        licenseCode: "IMED-1404-6120",
        isFeatured: true,
        isFlashSale: false,
        rating: 4.7,
        reviewCount: 1,
        salesCount: 118,
      },
      {
        title: "دستگاه نبولایزر کمپرسوری امرن مدل NE-C28P",
        slug: "omron-ne-c28p-compressor-nebulizer",
        sku: "TK-NB-2011",
        categoryId: catBySlug["respiratory-care"],
        brand: "امرن (Omron)",
        shortDescription:
          "تبدیل سریع دارو به ذرات ۳ میکرومتری برای جذب عمیق ریوی؛ مناسب استفاده مداوم بزرگسال و کودک.",
        description:
          "نبولایزر کمپرسوری امرن C28P با فناوری سوپاپ مجازی (V.V.T) هدررفت دارو هنگام بازدم را به حداقل رسانده و با موتور قدرتمند خود مناسب درمان آسم، برونشیت مزمن و آلرژی‌های تنفسی در منزل و کلینیک است.",
        price: 3850000,
        salePrice: 3490000,
        stock: 19,
        imageUrl: "/images/prod-nebulizer.jpg",
        gallery: ["/images/prod-nebulizer.jpg"],
        specs: [
          { label: "اندازه ذرات (MMAD)", value: "۳.۰ میکرومتر" },
          { label: "نرخ نبولیزاسیون", value: "۰.۵ میلی‌لیتر در دقیقه" },
          { label: "ظرفیت مخزن دارو", value: "۲ تا ۷ میلی‌لیتر" },
          { label: "اقلام همراه", value: "ماسک بزرگسال، ماسک کودک، دهانی، ۵ فیلتر" },
        ],
        warranty: "۳۶ ماه گارانتی رسمی",
        licenseCode: "IMED-1404-7731",
        isFeatured: true,
        isFlashSale: false,
        rating: 4.8,
        reviewCount: 0,
        salesCount: 93,
      },
      {
        title: "ویلچر آلومینیومی فوق سبک تاشو کایانگ مدل KY863LAJ",
        slug: "kaiyang-lightweight-aluminum-wheelchair",
        sku: "TK-WC-6001",
        categoryId: catBySlug["orthopedic-rehab"],
        brand: "کایانگ (Kaiyang)",
        shortDescription:
          "بدنه آلیاژ آلومینیوم ضدزنگ، وزن تنها ۱۱.۵ کیلوگرم، ترمز دستی همراه و قابلیت جمع‌شدن در صندوق خودرو.",
        description:
          "ویلچر مسافرتی و خانگی کایانگ با طراحی ارگونومیک، نشیمنگاه تنفسی ضدتعریق، زیرپایی‌های متحرک و چرخ‌های توپر بدون نیاز به پنچرگیری، راحتی و ایمنی بالایی را برای سالمندان و توان‌یابان فراهم می‌آورد.",
        price: 11800000,
        salePrice: 10650000,
        stock: 7,
        imageUrl: "/images/prod-wheelchair.jpg",
        gallery: ["/images/prod-wheelchair.jpg"],
        specs: [
          { label: "جنس بدنه", value: "آلومینیوم هوافضایی ضدزنگ" },
          { label: "وزن خالص ویلچر", value: "۱۱.۵ کیلوگرم" },
          { label: "تحمل وزن کاربر", value: "تا ۱۱۰ کیلوگرم" },
          { label: "عرض نشیمنگاه", value: "۴۶ سانتی‌متر" },
          { label: "ترمز", value: "ترمز قفل‌شو کاربر + ترمز دستی همراه" },
        ],
        warranty: "۱۸ ماه گارانتی بدنه و چرخ‌ها",
        licenseCode: "IMED-1404-8812",
        isFeatured: true,
        isFlashSale: false,
        rating: 4.9,
        reviewCount: 1,
        salesCount: 51,
      },
      {
        title: "پکیج کامل ملزومات مصرفی و پانسمان استریل کلینیکی",
        slug: "clinical-sterile-dressing-consumables-kit",
        sku: "TK-CM-7001",
        categoryId: catBySlug["medical-consumables"],
        brand: "طب‌کالا پلاس",
        shortDescription:
          "شامل ۱۰۰ عدد دستکش نیتریل بدون پودر، ۵۰ عدد گاز استریل ۱۶ لایه، باند کشی و چسب ضدحساسیت.",
        description:
          "پکیج اقتصادی و استاندارد ملزومات پانسمان استریل ویژه کلینیک‌ها، مطب‌ها و جعبه کمک‌های اولیه خانگی. تمامی اقلام دارای مجوز سازمان غذا و دارو و تاریخ انقضای بلندمدت می‌باشند.",
        price: 890000,
        salePrice: 745000,
        stock: 85,
        imageUrl: "/images/prod-firstaid.jpg",
        gallery: ["/images/prod-firstaid.jpg"],
        specs: [
          { label: "دستکش معاینه", value: "۱۰۰ عددی نیتریل آبی بدون پودر (سایز M/L)" },
          { label: "گاز استریل", value: "۵۰ عدد ۱۰×۱۰ سانتی‌متر ۱۶ لایه" },
          { label: "باند و چسب", value: "۴ رول باند کشی + ۲ رول چسب میکروپور" },
          { label: "استاندارد استریل", value: "ISO 13485 و تاییدیه وزارت بهداشت" },
        ],
        warranty: "تضمین اصالت و تاریخ انقضای معتبر",
        licenseCode: "IMED-1404-9045",
        isFeatured: false,
        isFlashSale: true,
        rating: 4.7,
        reviewCount: 0,
        salesCount: 410,
      },
      {
        title: "فشارسنج دیجیتال سخنگو فارسی بیورر مدل BM44",
        slug: "beurer-bm44-bp-monitor",
        sku: "TK-BP-1014",
        categoryId: catBySlug["diagnostic-devices"],
        brand: "بیورر (Beurer)",
        shortDescription:
          "کاربری تک‌دکمه‌ای فوق‌العاده ساده ویژه سالمندان، نمایشگر XXL با نور آبی و نشانگر رنگی WHO.",
        description:
          "فشارسنج بازویی بیورر BM44 با طراحی بسیار ساده و تک‌دکمه‌ای، بدون پیچیدگی تنظیمات، انتخاب اول خانواده‌ها برای سالمندان است. اعداد درشت روی نمایشگر خوانایی بسیار بالایی حتی در نور کم ایجاد می‌کند.",
        price: 3450000,
        salePrice: null,
        stock: 14,
        imageUrl: "/images/prod-bp-monitor.jpg",
        gallery: ["/images/prod-bp-monitor.jpg"],
        specs: [
          { label: "کاربری", value: "تک‌دکمه‌ای تمام اتوماتیک" },
          { label: "نمایشگر", value: "LCD فوق‌العاده بزرگ با نور پس‌زمینه" },
          { label: "تشخیص آریتمی", value: "دارد" },
          { label: "سایز بازوبند", value: "۲۲ تا ۳۰ سانتی‌متر" },
        ],
        warranty: "۲۴ ماه گارانتی رسمی",
        licenseCode: "IMED-1404-2244",
        isFeatured: false,
        isFlashSale: false,
        rating: 4.6,
        reviewCount: 0,
        salesCount: 77,
      },
      {
        title: "بسته ۱۰۰ عددی نوار تست قند خون آکیوچک اینستنت",
        slug: "accu-chek-instant-100-test-strips",
        sku: "TK-GL-5008",
        categoryId: catBySlug["glucometer-lab"],
        brand: "آکیوچک (Accu-Chek)",
        shortDescription:
          "نوار تست اصلی آلمانی با تاریخ انقضای بلندمدت، لبه جذب عریض و بدون نیاز به کدگذاری.",
        description:
          "نوارهای تست قند خون آکیوچک Instant با دقت استاندارد ISO 15197:2013 تولید شده و تنها با مقدار بسیار ناچیز خون، نتیجه را ظرف چند ثانیه منتقل می‌کنند. مناسب خرید اقتصادی ماهانه بیماران دیابتی.",
        price: 1320000,
        salePrice: 1190000,
        stock: 60,
        imageUrl: "/images/prod-glucometer.jpg",
        gallery: ["/images/prod-glucometer.jpg"],
        specs: [
          { label: "تعداد در بسته", value: "۱۰۰ عدد (۲ قوطی ۵۰ عددی)" },
          { label: "سازگاری", value: "تمامی مدل‌های Accu-Chek Instant" },
          { label: "کدگذاری", value: "بدون نیاز به چیپ کد" },
          { label: "تاریخ انقضا", value: "حداقل ۱۸ ماه اعتبار" },
        ],
        warranty: "ضمانت اصالت هولوگرام واردکننده",
        licenseCode: "IMED-1404-4115",
        isFeatured: false,
        isFlashSale: false,
        rating: 4.9,
        reviewCount: 0,
        salesCount: 380,
      },
      {
        title: "گوشی معاینه پزشکی دوطرفه مدل اسپریت کلینیکال",
        slug: "spirit-clinical-dual-stethoscope",
        sku: "TK-ST-4012",
        categoryId: catBySlug["clinic-equipment"],
        brand: "اسپریت (Spirit)",
        shortDescription:
          "گزینه اقتصادی و دقیق برای دانشجویان پزشکی، پرستاری و معاینه عمومی در درمانگاه‌ها.",
        description:
          "گوشی پزشکی اسپریت با وزن سبک، سرگوشی‌های نرم سیلیکونی و دیافراگم با حساسیت بالا برای شنیدن صداهای قلب و ریه طراحی شده است.",
        price: 1450000,
        salePrice: null,
        stock: 32,
        imageUrl: "/images/prod-stethoscope.jpg",
        gallery: ["/images/prod-stethoscope.jpg"],
        specs: [
          { label: "نوع سری", value: "دوطرفه بزرگسال" },
          { label: "جنس سرگوشی", value: "سیلیکون نرم ضدحساسیت" },
          { label: "رنگ شلنگ", value: "سبز پزشکی (تیل)" },
          { label: "وزن", value: "۱۲۵ گرم" },
        ],
        warranty: "۱۲ ماه گارانتی تعویض",
        licenseCode: "IMED-1404-1198",
        isFeatured: false,
        isFlashSale: false,
        rating: 4.6,
        reviewCount: 0,
        salesCount: 95,
      },
    ])
    .returning();

  const prodBySlug = Object.fromEntries(
    insertedProducts.map((p) => [p.slug, p])
  );

  // Seed Verified Customer Reviews
  await db.insert(reviews).values([
    {
      productId: prodBySlug["omron-m3-comfort-bp-monitor"].id,
      authorName: "دکتر مریم شریفی",
      authorRole: "پزشک داخلی • خریدار تایید شده",
      rating: 5,
      comment:
        "کاف هوشمند ۳۶۰ درجه این مدل خطای بستن بازوبند را به صفر می‌رساند. دقت آن را با فشارسنج جیوه‌ای مطب مقایسه کردم، کاملاً منطبق بود. ارسال طب‌کالا هم بسیار سریع و با بسته‌بندی ایمن انجام شد.",
    },
    {
      productId: prodBySlug["omron-m3-comfort-bp-monitor"].id,
      authorName: "حمیدرضا کاظمی",
      authorRole: "خریدار تایید شده",
      rating: 5,
      comment:
        "برای پدرم تهیه کردم. خوانایی اعداد عالیه و آداپتور همراهش خیال ما رو از بابت تمام شدن باتری راحت کرد.",
    },
    {
      productId: prodBySlug["beurer-po30-pulse-oximeter"].id,
      authorName: "سارا محمدیان",
      authorRole: "پرستار ICU • خریدار تایید شده",
      rating: 5,
      comment:
        "سرعت قرائت SpO2 فوق‌العاده بالاست و صفحه نمایش رنگی در شب هم کاملاً واضح دیده می‌شود. اصالت کالا با هولوگرام گارانتی تایید شد.",
    },
    {
      productId: prodBySlug["beurer-po30-pulse-oximeter"].id,
      authorName: "امیرحسین رضایی",
      authorRole: "خریدار تایید شده",
      rating: 4,
      comment:
        "کیفیت ساخت بسیار خوبی دارد و کیف کمری همراه آن برای کوهنوردی خیلی کاربردی است.",
    },
    {
      productId: prodBySlug["zenithmed-5l-oxygen-concentrator"].id,
      authorName: "مهندس فرهاد نجفی",
      authorRole: "خریدار تایید شده",
      rating: 5,
      comment:
        "صدای دستگاه نسبت به مدل‌های قدیمی خیلی کمتر است و شب‌ها مزاحم خواب بیمار نمی‌شود. مشاوران طب‌کالا پیش از خرید راهنمایی کاملی ارائه دادند.",
    },
    {
      productId: prodBySlug["littmann-classic-iii-stethoscope"].id,
      authorName: "دکتر علیرضا بهرامی",
      authorRole: "رزیدنت قلب • خریدار تایید شده",
      rating: 5,
      comment:
        "صدای سوفل‌های قلبی با وضوح فوق‌العاده‌ای شنیده می‌شود. شماره سریال روی سایت 3M چک شد و کاملاً اورجینال بود.",
    },
    {
      productId: prodBySlug["littmann-classic-iii-stethoscope"].id,
      authorName: "نگین صادقی",
      authorRole: "دانشجوی پزشکی • خریدار تایید شده",
      rating: 5,
      comment:
        "رنگ سبز تیل فوق‌العاده شیک و حرفه‌ای است. ممنون از ارسال سریع به شیراز.",
    },
    {
      productId: prodBySlug["accu-chek-instant-glucometer-kit"].id,
      authorName: "زهرا حسینی",
      authorRole: "خریدار تایید شده",
      rating: 5,
      comment:
        "اتصال بلوتوث به گوشی کمک می‌کند نمودار قند خون ماهانه را راحت به پزشک نشان دهم. سوزن قلمش هم واقعاً بدون درد است.",
    },
    {
      productId: prodBySlug["beurer-ft85-infrared-thermometer"].id,
      authorName: "پریسا احمدی",
      authorRole: "خریدار تایید شده",
      rating: 5,
      comment:
        "برای نوزادم گرفتم؛ موقع خواب بدون اینکه بیدارش کنم در یک ثانیه تبش را می‌سنجم. خیلی دقیق و کاربردی است.",
    },
    {
      productId: prodBySlug["kaiyang-lightweight-aluminum-wheelchair"].id,
      authorName: "مهدی قاسمی",
      authorRole: "خریدار تایید شده",
      rating: 5,
      comment:
        "وزنش واقعاً سبکه و راحت داخل صندوق ماشین جا می‌شه. ترمز دستی همراه برای سرازیری‌ها فوق‌العاده ایمن است.",
    },
  ]);

  // Seed Active WooCommerce Coupons
  await db.insert(coupons).values([
    {
      code: "TEB10",
      title: "۱۰ درصد تخفیف اولین خرید از طب‌کالا",
      discountType: "percent",
      discountValue: 10,
      minOrderAmount: 1000000,
      isActive: true,
      usageCount: 24,
    },
    {
      code: "MED200",
      title: "۲۰۰ هزار تومان تخفیف سفارش‌های بالای ۲ میلیون",
      discountType: "fixed",
      discountValue: 200000,
      minOrderAmount: 2000000,
      isActive: true,
      usageCount: 15,
    },
    {
      code: "CLINIC15",
      title: "۱۵ درصد تخفیف ویژه تجهیز مطب و کلینیک‌ها",
      discountType: "percent",
      discountValue: 15,
      minOrderAmount: 10000000,
      isActive: true,
      usageCount: 7,
    },
  ]);

  // Seed WordPress Medical Magazine Blog Posts
  await db.insert(posts).values([
    {
      title: "راهنمای جامع خرید فشارسنج دیجیتال دقیق؛ بازویی بهتر است یا مچی؟",
      slug: "guide-choosing-digital-blood-pressure-monitor",
      excerpt:
        "در این مقاله تخصصی تفاوت فشارسنج‌های بازویی و مچی، اهمیت فناوری کاف هوشمند و نکات طلایی برای سنجش بدون خطای فشار خون در منزل را بررسی می‌کنیم.",
      content: `اندازه‌گیری منظم فشار خون در منزل یکی از مؤثرترین روش‌ها برای پیشگیری از عوارض قلبی-عروقی است. اما انتخاب دستگاه نامناسب یا استفاده نادرست می‌تواند منجر به ثبت اعداد خطا و نگرانی بی‌مورد یا عدم تشخیص به‌موقع شود.

### ۱. فشارسنج بازویی در برابر مچی
انجمن قلب آمریکا (AHA) و انجمن فشار خون اروپا به طور قاطع فشارسنج‌های **بازویی تمام اتوماتیک** را برای استفاده خانگی توصیه می‌کنند. شریان بازویی (براکیال) به قلب نزدیک‌تر است و قطر بزرگ‌تری دارد؛ در نتیجه دقت اندازه‌گیری در بازو بسیار بالاتر از مچ دست است. فشارسنج‌های مچی تنها برای افرادی توصیه می‌شوند که به دلیل سایز بسیار بزرگ بازو یا دردهای شدید مفصلی امکان استفاده از کاف بازویی را ندارند.

### ۲. اهمیت سایز و طراحی کاف (بازوبند)
بیش از ۳۰ درصد خطاهای اندازه‌گیری فشار خون ناشی از بستن نادرست کاف است. فشارسنج‌های نسل جدید مانند امرن M3 Comfort از فناوری کاف ۳۶۰ درجه (Intelli Wrap) بهره می‌برند که در هر زاویه‌ای دور بازو بسته شوند، فشار را به شکل یکنواخت اندازه‌گیری می‌کنند.

### ۳. پنج نکته طلایی پیش از فشارگیری
- حداقل ۳۰ دقیقه قبل از اندازه‌گیری کافئین و دخانیات مصرف نکنید.
- ۵ دقیقه روی صندلی با تکیه‌گاه بنشینید و پاها را روی هم نیندازید.
- بازو را روی میز و هم‌سطح قلب قرار دهید.
- حین اندازه‌گیری صحبت نکنید و حرکت نداشته باشید.
- برای اطمینان، دو بار به فاصله ۲ دقیقه اندازه‌گیری کرده و میانگین بگیرید.`,
      category: "راهنمای خرید تجهیزات",
      authorName: "دکتر سارا کریمی (متخصص تجهیزات پزشکی)",
      imageUrl: "/images/prod-bp-monitor.jpg",
      readTimeMinutes: 5,
    },
    {
      title: "اکسیژن‌ساز ۵ لیتری یا ۱۰ لیتری؟ هر آنچه درباره اکسیژن‌تراپی خانگی باید بدانید",
      slug: "home-oxygen-concentrator-5l-vs-10l-guide",
      excerpt:
        "انتخاب دستگاه اکسیژن‌ساز متناسب با نیاز بیمار نقش حیاتی در کیفیت تنفس و ایمنی دارد. نکات کلیدی نگهداری، تعویض فیلتر و بررسی خلوص اکسیژن را بخوانید.",
      content: `بیماران مبتلا به نارسایی تنفسی مزمن (COPD)، فیبروز ریوی یا بیمارانی که دوره نقاهت پس از جراحی‌های ریوی را می‌گذرانند، اغلب به اکسیژن‌تراپی خانگی نیاز دارند. دستگاه‌های اکسیژن‌ساز با جذب نیتروژن هوای محیط، اکسیژن با خلوص بیش از ۹۰ درصد را به صورت پیوسته تولید می‌کنند.

### چه زمانی اکسیژن‌ساز ۵ لیتری کافی است؟
برای اکثریت بیماران خانگی که پزشک میزان جریان اکسیژن بین ۱ تا ۴ لیتر در دقیقه را تجویز کرده است، دستگاه‌های ۵ لیتری گزینه‌ای کاملاً استاندارد، کم‌صدا و با مصرف برق بهینه هستند.

### چه زمانی به مدل‌های ۸ یا ۱۰ لیتری نیاز است؟
اگر پزشک دبی بالای ۵ لیتر در دقیقه تجویز کرده یا بیمار نیاز به استفاده همزمان از دستگاه بای‌پپ (BiPAP) به همراه تزریق اکسیژن دارد، دستگاه ۱۰ لیتری انتخاب ایمن‌تری است تا خلوص اکسیژن در جریان بالا افت نکند.

### اصول نگهداری برای افزایش عمر دستگاه
- فیلتر هوای ورودی را هر هفته شستشو داده و پس از خشک شدن کامل جایگذاری کنید.
- در لیوان مرطوب‌کننده همیشه از **آب مقطر** استفاده نمایید تا رسوب مانع خروج اکسیژن نشود.
- دستگاه را حداقل ۲۰ سانتی‌متر از دیوار و پرده فاصله دهید تا تهویه کمپرسور به درستی انجام شود.`,
      category: "مراقبت‌های تنفسی",
      authorName: "مهندس پویا رضایی (کارشناس مهندسی پزشکی)",
      imageUrl: "/images/prod-oxygen.jpg",
      readTimeMinutes: 6,
    },
    {
      title: "پایش دقیق قند خون در منزل؛ اشتباهات رایج هنگام استفاده از گلوکومتر",
      slug: "common-mistakes-blood-glucose-monitoring",
      excerpt:
        "فشردن بیش از حد نوک انگشت، نگهداری نادرست نوارهای تست و شستشو با الکل چگونه می‌توانند عدد قند خون شما را تغییر دهند؟",
      content: `دستگاه تست قند خون (گلوکومتر) همراه همیشگی افراد مبتلا به دیابت است. با این حال، چند خطای ساده در نحوه نمونه‌گیری می‌تواند باعث شود نتیجه نمایش داده شده تا ۱۵ درصد با مقدار واقعی تفاوت داشته باشد.

### ۱. شستشوی دست با آب گرم و صابون به جای الکل
باقیمانده قند میوه یا مواد غذایی روی پوست، عدد قند خون را به شکل کاذب بالا نشان می‌دهد. شستشوی دست‌ها با آب گرم علاوه بر تمیزی، جریان خون مویرگی انگشت را افزایش می‌دهد. در صورت استفاده از پد الکلی، حتماً صبر کنید تا پوست کاملاً خشک شود.

### ۲. از کنار انگشت نمونه‌گیری کنید
مرکز نوک انگشت بیشترین پایانه عصبی را دارد و دردناک‌تر است. نمونه‌گیری از کناره‌های بند اول انگشت درد بسیار کمتری ایجاد می‌کند و بافت سریع‌تر ترمیم می‌شود.

### ۳. نگهداری صحیح قوطی نوار تست
رطوبت و گرما دشمن اصلی آنزیم‌های روی نوار تست قند خون هستند. بلافاصله پس از برداشتن نوار، درب قوطی را محکم ببندید و از نگهداری آن در حمام یا کنار اجاق گاز خودداری کنید.`,
      category: "کنترل دیابت و سلامت",
      authorName: "دکتر امیرمهدی نوروزی",
      imageUrl: "/images/prod-glucometer.jpg",
      readTimeMinutes: 4,
    },
  ]);

  // Seed 2 realistic demo orders so Admin & Order Tracking work out of the box
  const bpProd = prodBySlug["omron-m3-comfort-bp-monitor"];
  const oxProd = prodBySlug["beurer-po30-pulse-oximeter"];
  const stProd = prodBySlug["littmann-classic-iii-stethoscope"];

  const [order1] = await db
    .insert(orders)
    .values({
      trackingCode: "TK-1404-8821",
      sessionId: "demo-seed-session",
      customerName: "دکتر محمدرضا طاهری",
      customerPhone: "09123456789",
      customerEmail: "dr.taheri@example.com",
      province: "تهران",
      city: "تهران",
      address: "خیابان ولیعصر، بالاتر از پارک ساعی، ساختمان پزشکان پارس، واحد ۱۲",
      postalCode: "1511943211",
      companyName: "کلینیک تخصصی قلب پارس",
      nationalId: "10102837465",
      notes: "لطفاً فاکتور رسمی به نام کلینیک صادر شود.",
      shippingMethod: "express",
      shippingCost: 0,
      paymentMethod: "online",
      couponCode: "TEB10",
      discountAmount: 558000,
      subtotal: 5580000,
      totalAmount: 5022000,
      status: "shipped",
    })
    .returning();

  await db.insert(orderItems).values([
    {
      orderId: order1.id,
      productId: bpProd.id,
      productTitle: bpProd.title,
      productImage: bpProd.imageUrl,
      unitPrice: bpProd.salePrice ?? bpProd.price,
      quantity: 1,
      lineTotal: bpProd.salePrice ?? bpProd.price,
    },
    {
      orderId: order1.id,
      productId: oxProd.id,
      productTitle: oxProd.title,
      productImage: oxProd.imageUrl,
      unitPrice: oxProd.salePrice ?? oxProd.price,
      quantity: 1,
      lineTotal: oxProd.salePrice ?? oxProd.price,
    },
  ]);

  const [order2] = await db
    .insert(orders)
    .values({
      trackingCode: "TK-1404-8822",
      sessionId: "demo-seed-session",
      customerName: "الهام موسوی",
      customerPhone: "09131122334",
      customerEmail: "elham.m@example.com",
      province: "اصفهان",
      city: "اصفهان",
      address: "خیابان چهارباغ بالا، مجتمع پزشکی شفا، طبقه سوم",
      postalCode: "8163954120",
      notes: "ارسال با پست پیشتاز بیمه شده",
      shippingMethod: "pishtaz",
      shippingCost: 0,
      paymentMethod: "online",
      couponCode: null,
      discountAmount: 0,
      subtotal: 7250000,
      totalAmount: 7250000,
      status: "processing",
    })
    .returning();

  await db.insert(orderItems).values([
    {
      orderId: order2.id,
      productId: stProd.id,
      productTitle: stProd.title,
      productImage: stProd.imageUrl,
      unitPrice: stProd.salePrice ?? stProd.price,
      quantity: 1,
      lineTotal: stProd.salePrice ?? stProd.price,
    },
  ]);
}
