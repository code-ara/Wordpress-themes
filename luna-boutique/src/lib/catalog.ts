import type { Product } from "@/lib/types";
import { withBasePath } from "@/lib/paths";

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "ava-linen-blazer", name: "کت لینن آوا", englishName: "AVA LINEN BLAZER", category: "outerwear",
    image: withBasePath("/images/product-blazer.jpg"), price: 1870000, originalPrice: 2200000,
    description: "یک انتخاب ماندگار برای روزهای روشن. کت آوا با برش آزاد، آستر سبک و بافت طبیعی لینن، به‌سادگی با شلوار پارچه‌ای یا جین ست می‌شود. طراحی‌شده برای اینکه در تمام روز، خودِ راحت و زیبایت باشی.",
    material: "۷۰٪ لینن طبیعی، ۳۰٪ ویسکوز", colors: [{ name: "بژ شنی", hex: "#bdab92" }, { name: "استخوانی", hex: "#e8e2d5" }, { name: "ذغالی", hex: "#55534d" }],
    sizes: ["S", "M", "L", "XL"], badge: "۱۵٪", stock: 30, position: 1,
  },
  {
    id: "raha-cotton-shirt", name: "شومیز نخی رها", englishName: "RAHA COTTON SHIRT", category: "shirts",
    image: withBasePath("/images/product-shirt.jpg"), price: 980000, originalPrice: null,
    description: "سبک، خنک و بی‌تکلف؛ درست مثل یک صبح بهاری. شومیز رها با پارچه تنفس‌پذیر و فرم آزاد، همان تکه‌ای است که همیشه در کمدت به آن برمی‌گردی. دکمه‌های صدفی، جزئیات کوچک اما دوست‌داشتنی آن هستند.",
    material: "۱۰۰٪ نخ پنبه طبیعی", colors: [{ name: "سفید", hex: "#f1eee6" }, { name: "کرم", hex: "#d8c8ad" }, { name: "سبز ملایم", hex: "#a2aa94" }],
    sizes: ["S", "M", "L", "XL"], badge: "جدید", stock: 40, position: 2,
  },
  {
    id: "aylin-linen-dress", name: "پیراهن لینن آیلین", englishName: "AYLIN LINEN DRESS", category: "dresses",
    image: withBasePath("/images/product-dress.jpg"), price: 1650000, originalPrice: null,
    description: "آیلین، به رنگ آرامش. یک پیراهن میدی با کمربند هم‌جنس و آستین‌های بلند که هم برای قدم‌زدن‌های عصرانه مناسب است و هم برای دورهمی‌های صمیمی. پارچه طبیعی آن با هر بار پوشیدن، دلنشین‌تر می‌شود.",
    material: "۸۰٪ لینن، ۲۰٪ پنبه", colors: [{ name: "سبز زیتونی", hex: "#9aab91" }, { name: "بژ", hex: "#c1ad91" }],
    sizes: ["S", "M", "L"], badge: "محبوب", stock: 24, position: 3,
  },
  {
    id: "adriana-wide-trousers", name: "شلوار بگ آدرینا", englishName: "ADRIANA WIDE-LEG TROUSERS", category: "trousers",
    image: withBasePath("/images/product-trousers.jpg"), price: 1190000, originalPrice: null,
    description: "فرم آزاد، ایستایی زیبا و راحتی تمام‌روز. آدرینا با فاق بلند و پیلی‌های ظریف، استایل روزمره‌ات را کامل می‌کند. جیب‌های کاربردی و دوخت تمیز، آن را به یک همراه همیشگی تبدیل کرده‌اند.",
    material: "۶۰٪ پنبه، ۴۰٪ ویسکوز", colors: [{ name: "استخوانی", hex: "#e6dfd0" }, { name: "موکا", hex: "#9c8a75" }, { name: "مشکی", hex: "#3d3d39" }],
    sizes: ["36", "38", "40", "42"], badge: "جدید", stock: 36, position: 4,
  },
  {
    id: "soren-shoulder-bag", name: "کیف دوشی سورن", englishName: "SOREN SHOULDER BAG", category: "accessories",
    image: withBasePath("/images/product-bag.jpg"), price: 890000, originalPrice: 1050000,
    description: "جزئیاتی کوچک برای کامل‌کردن یک استایل بزرگ. کیف سورن با طراحی مینیمال، بند راحت و فضای کافی برای ضروریات روزانه، همراه خوش‌رنگ روزهای توست. دارای آستر پارچه‌ای و جیب داخلی زیپ‌دار.",
    material: "چرم مصنوعی باکیفیت با آستر نخی", colors: [{ name: "عسلی", hex: "#ae7547" }, { name: "مشکی", hex: "#3a3935" }],
    sizes: ["تک‌سایز"], badge: "انتخاب لونا", stock: 20, position: 5,
  },
  {
    id: "sara-maxi-dress", name: "پیراهن ماکسی سارا", englishName: "SARA MAXI DRESS", category: "dresses",
    image: withBasePath("/images/product-black.jpg"), price: 1590000, originalPrice: null,
    description: "وقتی سادگی، تمام چیزی است که نیاز داری. سارا یک پیراهن مشکی ماندگار با برش تمیز و پارچه‌ای خوش‌ریزش است؛ برای لحظه‌هایی که می‌خواهی بی‌هیاهو بدرخشی.",
    material: "ویسکوز تنفس‌پذیر با آستر سبک", colors: [{ name: "مشکی", hex: "#343530" }, { name: "کرم روشن", hex: "#dfd5c2" }],
    sizes: ["S", "M", "L", "XL"], badge: null, stock: 25, position: 6,
  },
];
