export type SeedCategory = {
  slug: string;
  name: string;
  tagline: string;
  image: string;
  sort: number;
};

export type SeedProduct = {
  slug: string;
  name: string;
  categorySlug: string;
  price: number;
  salePrice: number | null;
  description: string;
  details: string;
  features: string[];
  image: string;
  stock: number;
  rating: number;
  reviews: number;
  featured: boolean;
  isNew: boolean;
};

export const seedCategories: SeedCategory[] = [
  { slug: "manto-coat", name: "مانتو و پالتو", tagline: "برش‌های کلاسیک و معاصر", image: "/images/p-manto.jpg", sort: 1 },
  { slug: "blouse-knit", name: "شومیز و بافت", tagline: "لطافت حریر و گرمای بافت", image: "/images/p-blouse.jpg", sort: 2 },
  { slug: "dress", name: "پیراهن مجلسی", tagline: "برای شب‌های به‌یادماندنی", image: "/images/p-dress.jpg", sort: 3 },
  { slug: "skirt-pants", name: "دامن و شلوار", tagline: "پایهٔ هر استایل خوب", image: "/images/p-skirt.jpg", sort: 4 },
  { slug: "scarf", name: "شال و روسری", tagline: "ابریشم با نقش ایرانی", image: "/images/p-scarf.jpg", sort: 5 },
  { slug: "bag-accessory", name: "کیف و اکسسوری", tagline: "چرم دست‌دوز و جزئیات", image: "/images/p-bag.jpg", sort: 6 },
];

export const seedProducts: SeedProduct[] = [
  {
    slug: "classic-beige-manto",
    name: "مانتو کتی کلاسیک بژ",
    categorySlug: "manto-coat",
    price: 3_400_000,
    salePrice: 2_890_000,
    description:
      "مانتوی کتی کلاسیک با برش راسته و یقه انگلیسی، دوخته‌شده از کرپ مازراتی درجه‌یک. انتخابی مطمئن برای استایل رسمی و روزمره که با هر شال و کیفی به‌راحتی ست می‌شود.",
    details:
      "جنس: کرپ مازراتی (ترکیب ویسکوز و پلی‌استر) • آستر: ساتن نرم • نگهداری: خشک‌شویی یا شست‌وشوی ملایم با آب سرد • اتوکشی با حرارت کم از پشت پارچه • قد لباس ۹۵ سانتی‌متر.",
    features: [
      "کرپ مازراتی درجه‌یک با ایستایی عالی",
      "یقه انگلیسی و دکمه‌های صدفی دست‌دوز",
      "جیب‌های کاربردی در دو طرف",
      "کمربند پارچه‌ای هم‌رنگ",
    ],
    image: "/images/p-manto.jpg",
    stock: 8,
    rating: 4.8,
    reviews: 124,
    featured: true,
    isNew: true,
  },
  {
    slug: "silk-pearl-blouse",
    name: "شومیز حریر صدفی",
    categorySlug: "blouse-knit",
    price: 1_280_000,
    salePrice: null,
    description:
      "شومیز حریر با درخشش ملایم صدفی و دکمه‌های مرواریدی؛ سبک، خنک و خوش‌دوخت برای مهمانی‌ها و روزهای گرم سال. آن را با دامن پلیسه شامپاینی یا شلوار کرم ست کنید.",
    details:
      "جنس: حریر صدفی • دکمه‌ها: مروارید پرورشی • نگهداری: شست‌وشوی دستی با آب سرد و شویندهٔ ملایم • بدون چروک‌شدگی محسوس • فری‌سایز، مناسب سایز ۳۶ تا ۴۲.",
    features: [
      "حریر نرم با درخشش صدفی",
      "دکمه‌های مرواریدی دست‌دوز",
      "آستین پفی با مچ دکمه‌دار",
      "فری‌سایز تا سایز ۴۲",
    ],
    image: "/images/p-blouse.jpg",
    stock: 15,
    rating: 4.6,
    reviews: 58,
    featured: true,
    isNew: true,
  },
  {
    slug: "rose-satin-dress",
    name: "پیراهن مجلسی ساتن رز",
    categorySlug: "dress",
    price: 3_950_000,
    salePrice: 2_960_000,
    description:
      "پیراهن ساتن به رنگ رزِ چرک با دراپه‌های ظریف روی کمر؛ برای مجالس خاص طراحی شده و با شال ابریشم بته‌جقه ست می‌شود. دوخت تمیز و آستر کامل، حس یک لباس سفارشی‌دوز را می‌دهد.",
    details:
      "جنس: ساتن ابریشم‌گونه • آستر: کامل تا زیر زانو • نگهداری: فقط خشک‌شویی • زیپ مخفی در پشت • قد لباس ۱۲۵ سانتی‌متر، مناسب قد ۱۶۰ تا ۱۷۵.",
    features: [
      "ساتن سنگین با درخشش مجلسی",
      "دراپهٔ دست‌دوز روی کمر",
      "آستر کامل و زیپ مخفی",
      "آستین بلند با مچ ظریف",
    ],
    image: "/images/p-dress.jpg",
    stock: 5,
    rating: 4.9,
    reviews: 87,
    featured: true,
    isNew: true,
  },
  {
    slug: "pleated-champagne-skirt",
    name: "دامن پلیسه شامپاینی",
    categorySlug: "skirt-pants",
    price: 1_650_000,
    salePrice: null,
    description:
      "دامن میدی با پلیسه‌های ریز آکاردئونی و رنگ شامپاینی که در حرکت، نور را زیبا منعکس می‌کند. کمر کش‌دارِ پنهان، پوشیدن آن را راحت کرده و با شومیز صدفی یک ست کامل می‌سازد.",
    details:
      "جنس: ساتن پلیسهٔ تثبیت‌شده با حرارت • کمر: کش پهنِ پوشیده • نگهداری: آویزان نگه دارید؛ اتو نکنید • قد ۸۵ سانتی‌متر • فری‌سایز تا سایز ۴۴.",
    features: [
      "پلیسهٔ آکاردئونی دائمی",
      "کمر کش‌دارِ پنهان و راحت",
      "درخشش ملایم شامپاینی",
      "بدون نیاز به اتوکشی",
    ],
    image: "/images/p-skirt.jpg",
    stock: 12,
    rating: 4.7,
    reviews: 41,
    featured: false,
    isNew: false,
  },
  {
    slug: "paisley-silk-scarf",
    name: "شال ابریشم طرح بته‌جقه",
    categorySlug: "scarf",
    price: 890_000,
    salePrice: 712_000,
    description:
      "شال ابریشم طبیعی با نقش بته‌جقهٔ ایرانی در ترکیب آجری، کرم و رز؛ سبک، خوش‌گره و مناسب چهارفصل. حاشیه‌ها با دست دوزش و هر شال پیش از ارسال کنترل کیفیت می‌شود.",
    details:
      "جنس: ۱۰۰٪ ابریشم طبیعی • ابعاد: ۷۵ × ۲۰۰ سانتی‌متر • چاپ: دیجیتال با ثبات رنگ بالا • نگهداری: شست‌وشوی دستی با آب سرد، خشک‌کردن در سایه.",
    features: [
      "ابریشم طبیعیِ صددرصد",
      "نقش اصیل بته‌جقهٔ ایرانی",
      "لبه‌دوزی با دست",
      "ابعاد ۷۵ × ۲۰۰ سانتی‌متر",
    ],
    image: "/images/p-scarf.jpg",
    stock: 20,
    rating: 4.8,
    reviews: 96,
    featured: true,
    isNew: false,
  },
  {
    slug: "tan-leather-handbag",
    name: "کیف چرم دست‌دوز عسلی",
    categorySlug: "bag-accessory",
    price: 2_980_000,
    salePrice: null,
    description:
      "کیف چرم گاوی دست‌دوز به رنگ عسلی با یراق طلایی و بند دوشی جداشونده؛ جادار، سبک و بادوام برای استفادهٔ روزانه. هر کیف توسط یک استادکار و در ۹ ساعت دوخته می‌شود.",
    details:
      "جنس: چرم گاوی فول‌گرین • یراق: برنج با روکش طلایی • آستر: جیر • ابعاد: ۲۸ × ۲۰ × ۱۲ سانتی‌متر • همراه با کیسهٔ نگهداری و کارت اصالت چرم.",
    features: [
      "چرم گاوی فول‌گرین طبیعی",
      "دوخت دستی با نخ موم‌اندود",
      "بند دوشی جداشونده",
      "کارت اصالت و کیسهٔ نگهداری",
    ],
    image: "/images/p-bag.jpg",
    stock: 6,
    rating: 4.9,
    reviews: 73,
    featured: true,
    isNew: true,
  },
  {
    slug: "cream-wide-trousers",
    name: "شلوار دمپا گشاد کرم",
    categorySlug: "skirt-pants",
    price: 1_690_000,
    salePrice: null,
    description:
      "شلوار فاق‌بلند با دمپای گشاد و خط اتوی دائمی؛ پارچهٔ کرپِ خوش‌ریزش آن، قد را کشیده‌تر نشان می‌دهد. گزینه‌ای عالی برای استایل مینیمال با کت لینن یا شومیز صدفی.",
    details:
      "جنس: کرپ اسکاچی • فاق: بلند با کمر قلاب‌دار • نگهداری: شست‌وشوی ملایم ۳۰ درجه • قد شلوار ۱۰۵ سانتی‌متر • سایزبندی ۳۶ تا ۴۴.",
    features: [
      "کرپ خوش‌ریزش و ضدچروک",
      "فاق بلند و دمپای گشاد",
      "خط اتوی تثبیت‌شده",
      "کمر قلاب‌دار با زیپ مخفی",
    ],
    image: "/images/p-pants.jpg",
    stock: 14,
    rating: 4.5,
    reviews: 33,
    featured: false,
    isNew: false,
  },
  {
    slug: "camel-turtleneck-knit",
    name: "بافت یقه‌اسکی شتری",
    categorySlug: "blouse-knit",
    price: 1_350_000,
    salePrice: 1_080_000,
    description:
      "بافت یقه‌اسکی به رنگ شتری با نخ نرمِ بدون خارش؛ گرم، سبک و خوش‌فرم برای پاییز و زمستان. زیر کت لینن یا مانتوی کتی، لایه‌ای شیک به استایل شما اضافه می‌کند.",
    details:
      "جنس: ۶۰٪ پشم مرینوس، ۴۰٪ اکریلیک نرم • بدون پرزدهی و خارش • نگهداری: شست‌وشوی دستی با شامپوی لباس • فری‌سایز تا سایز ۴۲.",
    features: [
      "پشم مرینوسِ بدون خارش",
      "بافت ریز و متراکم",
      "یقهٔ اسکیِ خوش‌فرم",
      "مناسب لایه‌لایه پوشیدن",
    ],
    image: "/images/p-knit.jpg",
    stock: 9,
    rating: 4.6,
    reviews: 64,
    featured: false,
    isNew: false,
  },
  {
    slug: "oat-linen-blazer",
    name: "کت تک لینن بژ روشن",
    categorySlug: "manto-coat",
    price: 2_450_000,
    salePrice: null,
    description:
      "کت تک لینن با برش ریلکس و رنگ بژ روشن؛ خنک و نفس‌گیر برای بهار و تابستان. با شلوار دمپا گشاد کرم، یک ست مینیمال و بی‌زمان می‌سازد.",
    details:
      "جنس: ۷۰٪ لینن، ۳۰٪ ویسکوز • بدون آستر برای خنکی بیشتر • نگهداری: شست‌وشوی ملایم و اتوی بخار • تک‌دکمه با جیب‌های فیلتابی.",
    features: [
      "لینن طبیعی و نفس‌گیر",
      "برش ریلکس و امروزی",
      "تک‌دکمهٔ صدفی",
      "مناسب چهارفصلِ معتدل",
    ],
    image: "/images/p-blazer.jpg",
    stock: 7,
    rating: 4.7,
    reviews: 29,
    featured: false,
    isNew: true,
  },
];