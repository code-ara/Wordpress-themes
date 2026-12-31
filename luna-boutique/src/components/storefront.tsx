"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { Overlay } from "@/components/overlay";
import { ProductDialog } from "@/components/product-dialog";
import { CartDrawer } from "@/components/cart-drawer";
import { OrderTracking } from "@/components/order-tracking";
import { apiRequest, formatNumber, normalizeText } from "@/lib/utils";
import { IS_STATIC, withBasePath } from "@/lib/paths";
import { addStaticCart, createStaticOrder, loadStaticCart, saveStaticCart, subscribeStatic, updateStaticCart } from "@/lib/local-shop";
import { useFavorites } from "@/lib/use-favorites";
import { CATEGORIES, type CartLine, type CheckoutDetails, type OrderReceipt, type Product } from "@/lib/types";

type Panel = "cart" | "search" | "favorites" | "tracking" | "menu" | null;
type InfoKey = "about" | "shipping" | "returns" | "size" | "privacy" | "faq";

const INFORMATION: Record<InfoKey, { title: string; eyebrow: string; content: ReactNode }> = {
  about: { title: "سادگی، به روایت لونا", eyebrow: "OUR LITTLE STORY", content: <><p>لونا از یک فکر ساده شروع شد: لباس‌هایی که بیشتر دوستشان داشته باشیم و بیشتر بپوشیم. ما به‌جای دنبال‌کردن مدهای زودگذر، به تکه‌های ماندگار، برش‌های راحت و رنگ‌های آرام باور داریم.</p><p>هر محصول با توجه به جنس پارچه، کیفیت دوخت و هماهنگی با یک کمد کاربردی انتخاب می‌شود. می‌خواهیم وقتی لباسی از لونا می‌پوشی، بیشتر از همیشه خودت باشی.</p><blockquote>کمتر، اما بهتر؛ ساده‌تر، اما زیباتر.</blockquote><p>از انتخاب تو تا بسته‌بندی نهایی، جزئیات برایمان مهم‌اند. خوشحالیم که بخشی از داستان روزمره‌ات هستیم.</p></> },
  shipping: { title: "از لونا تا درِ خانه تو", eyebrow: "DELIVERY, WITH LOVE", content: <><h3>ارسال به سراسر ایران</h3><p>سفارش‌ها طی ۱ تا ۲ روز کاری آماده و با پست ارسال می‌شوند. زمان معمول دریافت، ۲ تا ۵ روز کاری پس از ثبت سفارش است. پنجشنبه، جمعه و تعطیلات رسمی جزو روزهای کاری نیستند.</p><h3>هزینه ارسال</h3><p>برای خریدهای ۲ میلیون تومان و بیشتر، ارسال رایگان است. برای سفارش‌های کمتر، هزینه ثابت ارسال ۸۵ هزار تومان محاسبه می‌شود.</p><h3>پرداخت و پیگیری</h3><p>در حال حاضر پرداخت در محل فعال است. پس از ثبت سفارش، کد پیگیری دریافت می‌کنی و می‌توانی از بخش «پیگیری سفارش» وضعیت آن را ببینی.</p></> },
  returns: { title: "با خیال راحت انتخاب کن", eyebrow: "MADE TO FEEL RIGHT", content: <><h3>۷ روز فرصت تعویض</h3><p>اگر سایز یا رنگ انتخابی‌ات مناسب نبود، تا ۷ روز پس از دریافت بسته می‌توانی برای تعویض اقدام کنی. لباس باید استفاده‌نشده، شسته‌نشده و همراه با تگ و بسته‌بندی اصلی باشد.</p><h3>چطور درخواست بدهیم؟</h3><p>کد سفارش و نام محصول را به hello@lunaboutique.ir ایمیل کن. تیم پشتیبانی روش بازگشت و موجودی سایز جایگزین را با تو هماهنگ می‌کند.</p><p>اگر محصول ایراد داشته باشد یا اشتباه ارسال شده باشد، هزینه رفت‌وبرگشت با لوناست. در تعویض سلیقه‌ای، هزینه ارسال بر عهده خریدار است.</p></> },
  size: { title: "سایز مناسبِ تو", eyebrow: "FIND YOUR PERFECT FIT", content: <><p>برای انتخاب دقیق، اندازه‌ها را روی لباس مشابه یا بدن، بدون کشیدن متر بگیر. اندازه‌ها به سانتی‌متر هستند و ممکن است ۱ تا ۲ سانتی‌متر تفاوت داشته باشند.</p><div className="size-guide standalone"><table><thead><tr><th>سایز</th><th>دور سینه</th><th>دور کمر</th><th>دور باسن</th></tr></thead><tbody><tr><td>S / 36</td><td>۸۶–۹۰</td><td>۶۶–۷۰</td><td>۹۲–۹۶</td></tr><tr><td>M / 38</td><td>۹۰–۹۴</td><td>۷۰–۷۴</td><td>۹۶–۱۰۰</td></tr><tr><td>L / 40</td><td>۹۴–۹۸</td><td>۷۴–۷۸</td><td>۱۰۰–۱۰۴</td></tr><tr><td>XL / 42</td><td>۹۸–۱۰۴</td><td>۷۸–۸۴</td><td>۱۰۴–۱۱۰</td></tr></tbody></table></div><p>برای لباس‌های آزاد و لینن، اگر بین دو سایز هستی، سایز بزرگ‌تر را پیشنهاد می‌کنیم. راهنمای سایز در صفحه هر محصول هم در دسترس است.</p></> },
  privacy: { title: "حریم تو، برای ما مهم است", eyebrow: "YOUR PRIVACY MATTERS", content: <><p>اطلاعات نام، شماره تماس و نشانی، فقط برای پردازش، ارسال و پیگیری سفارش دریافت می‌شود. این اطلاعات به‌جز خدمات ضروری ارسال، در اختیار شخص دیگری قرار نمی‌گیرد.</p><p>سبد خرید با یک شناسه ناشناس در مرورگر و سرور ذخیره می‌شود. علاقه‌مندی‌ها فقط در همین مرورگر نگهداری می‌شوند. ایمیل خبرنامه نیز تنها برای اطلاع‌رسانی محصولات و کالکشن‌ها استفاده خواهد شد.</p><p>برای درخواست حذف اطلاعات یا لغو عضویت خبرنامه، به hello@lunaboutique.ir پیام بده.</p></> },
  faq: { title: "شاید سؤال تو هم باشد", eyebrow: "A LITTLE HELP", content: <div className="faq-list">{[
    ["چطور سفارشم را ثبت کنم؟", "محصول، رنگ و سایز را انتخاب و به سبد خرید اضافه کن. سپس نشانی و شماره موبایل را وارد کن تا کد سفارش برایت نمایش داده شود."],
    ["روش پرداخت چیست؟", "در این فروشگاه پرداخت در محل فعال است؛ مبلغ نهایی را هنگام دریافت سفارش پرداخت می‌کنی."],
    ["چطور سفارشم را پیگیری کنم؟", "از آیکون حساب در بالای سایت، وارد «پیگیری سفارش» شو و کد سفارش و شماره موبایل ثبت‌شده را وارد کن."],
    ["اگر سایز مناسب نبود چه کنم؟", "تا ۷ روز پس از تحویل، در صورت استفاده‌نشدن لباس و سالم‌بودن تگ‌ها، امکان تعویض وجود دارد. با ایمیل پشتیبانی هماهنگ کن."],
    ["لباس‌های لینن را چطور بشویم؟", "با آب سرد و شوینده ملایم بشوی، در سایه خشک کن و با دمای پایین اتو بزن. راهنمای جنس هر لباس در جزئیات محصول آمده است."],
  ].map(([question, answer]) => <details key={question}><summary>{question}<Icon name="plus" size={17} /></summary><p>{answer}</p></details>)}</div> },
};

function Brand({ onClick }: { onClick?: () => void }) {
  return <a href="#home" className="brand" aria-label="لونا بوتیک، صفحه اصلی" onClick={onClick}><span className="brand-name">لونا<Icon name="sparkles" size={15} /></span><span className="brand-latin" dir="ltr">LUNA BOUTIQUE</span></a>;
}

function ProductCard({ product, favorite, onOpen, onFavorite }: { product: Product; favorite: boolean; onOpen: () => void; onFavorite: () => void }) {
  return <article className="product-card"><div className="product-visual"><button className="product-image-button" onClick={onOpen} aria-label={`مشاهده ${product.name}`}><Image src={product.image} alt={product.name} fill sizes="(max-width: 600px) 46vw, (max-width: 1000px) 30vw, 24vw" /></button>{product.badge && <span className={`product-badge ${product.originalPrice ? "sale-badge" : ""}`}>{product.badge}</span>}<button className={`product-favorite ${favorite ? "is-favorite" : ""}`} onClick={onFavorite} aria-label={favorite ? `حذف ${product.name} از علاقه‌مندی‌ها` : `افزودن ${product.name} به علاقه‌مندی‌ها`} aria-pressed={favorite}><Icon name="heart" size={19} /></button><button className="quick-view" onClick={onOpen}>مشاهده و انتخاب سایز<Icon name="arrow-left" size={17} /></button></div><div className="product-meta"><div className="product-name-row"><button className="product-name" onClick={onOpen}>{product.name}</button><div className="color-dots" aria-label="رنگ‌های موجود">{product.colors.map((color) => <span key={color.hex} style={{ backgroundColor: color.hex }} title={color.name} />)}</div></div><p className="product-category">{CATEGORIES.find((category) => category.id === product.category)?.name} · کالکشن بهار</p><div className="product-price-row"><span className="product-price">{formatNumber(product.price)} <small>تومان</small></span>{product.originalPrice && <del>{formatNumber(product.originalPrice)}</del>}</div></div></article>;
}

export default function Storefront({ products }: { products: Product[] }) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(null);
  const [selected, setSelected] = useState<Product | null>(null);
  const [info, setInfo] = useState<InfoKey | null>(null);
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const [expanded, setExpanded] = useState(false);
  const [activeNav, setActiveNav] = useState("home");
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useFavorites();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ message: string; error: boolean; id: number } | null>(null);
  const [email, setEmail] = useState("");
  const [newsletterBusy, setNewsletterBusy] = useState(false);
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [newsletterError, setNewsletterError] = useState(false);
  const [showTop, setShowTop] = useState(false);

  const notify = useCallback((message: string, error = false) => setToast({ message, error, id: Date.now() }), []);

  useEffect(() => {
    if (IS_STATIC) {
      const timer = window.setTimeout(() => { setCart(loadStaticCart()); setCartLoading(false); }, 0);
      return () => window.clearTimeout(timer);
    }
    apiRequest<{ items: CartLine[] }>("/api/cart").then((result) => setCart(result.items)).catch(() => notify("سبد خرید بارگذاری نشد. لطفاً صفحه را تازه کن.", true)).finally(() => setCartLoading(false));
  }, [notify]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(null), 3800); return () => window.clearTimeout(timer); }, [toast]);
  useEffect(() => { const onScroll = () => setShowTop(window.scrollY > 650); window.addEventListener("scroll", onScroll, { passive: true }); return () => window.removeEventListener("scroll", onScroll); }, []);

  const filtered = useMemo(() => {
    const list = products.filter((product) => category === "all" || product.category === category);
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "popular") list.sort((a, b) => Number(b.badge === "محبوب") - Number(a.badge === "محبوب") || a.position - b.position);
    else list.sort((a, b) => a.position - b.position);
    return list;
  }, [products, category, sort]);
  const visibleProducts = expanded || category !== "all" ? filtered : filtered.slice(0, 4);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const searchResults = products.filter((product) => !search.trim() || normalizeText(`${product.name} ${product.englishName} ${CATEGORIES.find((item) => item.id === product.category)?.name}`).includes(normalizeText(search)));
  const favoriteProducts = products.filter((product) => favorites.includes(product.id));

  function browse(nextCategory = "all", showAll = true) {
    setCategory(nextCategory); setExpanded(showAll); setActiveNav("shop"); setPanel(null); setInfo(null);
    window.setTimeout(() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  }

  function openInfo(key: InfoKey) { setPanel(null); setSelected(null); setInfo(key); }
  function openProduct(product: Product) { setPanel(null); setSelected(product); }
  function toggleFavorite(id: string) {
    const exists = favorites.includes(id);
    setFavorites((previous) => exists ? previous.filter((item) => item !== id) : [...previous, id]);
    notify(exists ? "از علاقه‌مندی‌ها حذف شد." : "به لیست دوست‌داشتنی‌های تو اضافه شد.");
  }

  async function addToCart(product: Product, size: string, color: string, quantity: number) {
    setBusy(true);
    try {
      if (IS_STATIC) {
        const next = addStaticCart(cart, product, size, color, quantity);
        setCart(next); saveStaticCart(next);
      } else {
        const result = await apiRequest<{ items: CartLine[] }>("/api/cart", { method: "POST", body: JSON.stringify({ productId: product.id, size, color, quantity }) });
        setCart(result.items);
      }
      setSelected(null); setPanel("cart"); notify("یک انتخاب زیبا به سبدت اضافه شد."); return true;
    } catch (error) { notify(error instanceof Error ? error.message : "افزودن محصول انجام نشد.", true); return false; } finally { setBusy(false); }
  }

  async function updateCart(id: number, quantity: number) {
    setBusy(true);
    try {
      if (IS_STATIC) {
        const next = updateStaticCart(cart, id, quantity);
        setCart(next); saveStaticCart(next);
      } else {
        const result = await apiRequest<{ items: CartLine[] }>("/api/cart", { method: "PATCH", body: JSON.stringify({ id, quantity }) });
        setCart(result.items);
      }
    } catch (error) { notify(error instanceof Error ? error.message : "تغییر سبد انجام نشد.", true); } finally { setBusy(false); }
  }

  async function checkout(details: CheckoutDetails) {
    setBusy(true);
    try {
      if (IS_STATIC) {
        const order = createStaticOrder(cart, details);
        setCart([]); return order;
      }
      const result = await apiRequest<{ order: OrderReceipt }>("/api/orders", { method: "POST", body: JSON.stringify(details) });
      setCart([]); router.refresh(); return result.order;
    } finally { setBusy(false); }
  }

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNewsletterBusy(true); setNewsletterMessage(""); setNewsletterError(false);
    try {
      const message = IS_STATIC ? subscribeStatic(email) : (await apiRequest<{ message: string }>("/api/newsletter", { method: "POST", body: JSON.stringify({ email }) })).message;
      setNewsletterMessage(message); setEmail("");
    } catch (error) { setNewsletterMessage(error instanceof Error ? error.message : "عضویت انجام نشد."); setNewsletterError(true); } finally { setNewsletterBusy(false); }
  }

  const benefits: { icon: IconName; title: string; text: string; info: InfoKey }[] = [
    { icon: "truck", title: "ارسال به سراسر ایران", text: "رایگان برای خرید بالای ۲ میلیون", info: "shipping" },
    { icon: "rotate", title: "۷ روز فرصت تعویض", text: "با خیال راحت انتخاب کن", info: "returns" },
    { icon: "leaf", title: "کیفیت در هر تار و پود", text: "پارچه‌های لطیف، دوختِ ماندگار", info: "about" },
    { icon: "shield", title: "خرید امن و آسوده", text: "پشتیبانی در تمام مسیر خرید", info: "faq" },
  ];

  return <>
    <div id="home" className="announcement"><div className="container announcement-inner"><span className="announcement-side"><Icon name="sparkles" size={13} />با عشق انتخاب شده، برای تو</span><button onClick={() => openInfo("shipping")}>ارسال رایگان برای سفارش‌های بالای ۲ میلیون تومان<Icon name="arrow-left" size={14} /></button><a className="announcement-side" href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="اینستاگرام"><span dir="ltr">Follow our story</span><Icon name="instagram" size={13} /></a></div></div>
    <header className="site-header"><div className="container header-inner"><button className="icon-button mobile-menu-toggle" onClick={() => setPanel("menu")} aria-label="باز کردن فهرست"><Icon name="menu" /></button><Brand onClick={() => setActiveNav("home")} /><nav className="main-nav" aria-label="فهرست اصلی"><a href="#home" className={activeNav === "home" ? "active" : ""} onClick={() => setActiveNav("home")}>خانه</a><button className={activeNav === "shop" ? "active" : ""} onClick={() => browse()}>فروشگاه<Icon name="chevron-down" size={13} /></button><button onClick={() => { setSort("newest"); browse(); }}>کالکشن بهار<span className="nav-new-dot" /></button><a href="#story" onClick={() => setActiveNav("story")} className={activeNav === "story" ? "active" : ""}>درباره لونا</a><a href="#contact" onClick={() => setActiveNav("contact")}>تماس با ما</a></nav><div className="header-tools"><button className="header-search" onClick={() => setPanel("search")} aria-label="جستجوی محصولات"><Icon name="search" size={20} /><span>جستجو...</span></button><span className="tools-divider" /><button className="icon-button account-button" onClick={() => setPanel("tracking")} aria-label="حساب و پیگیری سفارش"><Icon name="user" size={21} /></button><button className="icon-button header-favorite" onClick={() => setPanel("favorites")} aria-label={`علاقه‌مندی‌ها، ${favorites.length} محصول`}><Icon name="heart" size={21} />{favorites.length > 0 && <span className="small-count">{formatNumber(favorites.length)}</span>}</button><button className="icon-button header-bag" onClick={() => setPanel("cart")} aria-label={`سبد خرید، ${cartCount} محصول`}><Icon name="bag" size={22} /><span className="bag-count">{formatNumber(cartCount)}</span></button></div></div></header>

    <main>
      <section className="hero" aria-labelledby="hero-title"><div className="container hero-inner"><div className="hero-content"><div className="hero-eyebrow"><span />کالکشن بهار و تابستان ۱۴۰۵</div><h1 id="hero-title">سادگی،<br /><span className="hero-accent">همیشه زیباست.<svg viewBox="0 0 360 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 9C96 2 222 1 357 7M31 13C132 7 242 5 323 11" /></svg></span></h1><p className="hero-description">پوشیدنی‌هایی برای حس خوبِ خودت؛<br />ساده، باکیفیت و فراتر از فصل‌ها.</p><div className="hero-actions"><button className="button button-primary" onClick={() => browse()}>کشف کالکشن جدید<Icon name="arrow-left" size={20} /></button><button className="hero-secondary" onClick={() => browse()}>گشت‌وگذار در فروشگاه<Icon name="arrow-up-left" size={17} /></button></div><div className="hero-footnote"><div className="mini-fabrics"><span style={{ backgroundColor: "#a7ae99" }} /><span style={{ backgroundColor: "#c5b49c" }} /><span style={{ backgroundColor: "#e7e0d3" }} /></div><span>با الهام از طبیعت، برای روزمرهٔ تو</span></div></div><div className="hero-media"><div className="hero-arch-outline" /><div className="hero-main-image"><Image src={withBasePath("/images/hero-editorial.jpg")} alt="استایل بهاری لونا با کت لینن بژ و شلوار روشن" fill priority sizes="(max-width: 700px) 75vw, 400px" /></div><div className="hero-image-label"><span className="label-dot" />A NEW KIND OF EVERYDAY</div><div className="hero-small-image"><Image src={withBasePath("/images/linen-detail.jpg")} alt="جزئیات پارچه‌های طبیعی کالکشن لینن لونا" fill sizes="(max-width: 700px) 40vw, 220px" /><div className="small-image-note">لطافت، در تمام جزئیات<Icon name="leaf" size={16} /></div></div><span className="hero-vertical" dir="ltr">SPRING / SUMMER — 2026</span><Icon name="sparkles" className="hero-sparkle" size={38} /><div className="hero-seal" aria-hidden="true"><svg viewBox="0 0 100 100"><defs><path id="seal-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" /></defs><circle cx="50" cy="50" r="48" /><text><textPath href="#seal-circle" startOffset="0%">LUNA BOUTIQUE · LESS, BUT BETTER · </textPath></text><text className="seal-letter" x="50" y="62" textAnchor="middle">L</text></svg></div></div></div><span className="hero-edition" dir="ltr">THE EVERYDAY EDIT — VOL. 01</span></section>

      <section className="benefits" aria-label="مزایای خرید از لونا"><div className="container benefits-inner">{benefits.map((benefit) => <button className="benefit" key={benefit.title} onClick={() => openInfo(benefit.info)}><div className="benefit-icon"><Icon name={benefit.icon} size={29} /></div><div><h3>{benefit.title}</h3><p>{benefit.text}</p></div></button>)}</div></section>

      <section id="products" className="products-section container" aria-labelledby="products-title"><div className="section-heading"><div><span className="eyebrow">FRESH FINDS, TIMELESS STYLE</span><h2 id="products-title">تازه‌های لونا<span className="heading-dot">.</span></h2><p>انتخاب‌های تازه، برای روزهای پیشِ رو</p></div><button className="view-all-link" onClick={() => { setExpanded(!expanded); setCategory("all"); }}>{expanded ? "نمایش منتخب لونا" : "مشاهده همه محصولات"}<Icon name="arrow-left" size={19} /></button></div><div className="product-toolbar"><div className="category-tabs" role="group" aria-label="دسته‌بندی محصولات">{CATEGORIES.map((item) => <button key={item.id} onClick={() => { setCategory(item.id); setExpanded(item.id !== "all"); }} className={category === item.id ? "selected" : ""} aria-pressed={category === item.id}>{item.name}</button>)}</div><label className="sort-control"><Icon name="filter" size={17} /><select aria-label="مرتب‌سازی محصولات" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">جدیدترین‌ها</option><option value="popular">محبوب‌ترین‌ها</option><option value="price-asc">کمترین قیمت</option><option value="price-desc">بیشترین قیمت</option></select><Icon name="chevron-down" size={12} /></label></div><div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} favorite={favorites.includes(product.id)} onOpen={() => openProduct(product)} onFavorite={() => toggleFavorite(product.id)} />)}</div>{!filtered.length && <div className="empty-state"><Icon name="search" size={34} /><h3>این بخش به‌زودی پر از انتخاب‌های تازه می‌شود.</h3><button className="text-button" onClick={() => setCategory("all")}>نمایش همه محصولات</button></div>}{!expanded && category === "all" && <div className="products-bottom-note"><span /><p>هر تکه، شروع یک استایل تازه‌ست.</p><span /></div>}</section>

      <section className="collections-section container" aria-labelledby="collections-title"><div className="collections-heading"><div><span className="eyebrow">FIND YOUR EVERYDAY</span><h2 id="collections-title">برای هر حال‌وهوای تو</h2></div><p>کمدی که شبیه خودت باشد.</p></div><div className="collection-grid"><button className="collection-card collection-light" onClick={() => browse("shirts")}><Image src={withBasePath("/images/product-shirt.jpg")} alt="شومیزهای روشن و خنک لونا" fill sizes="(max-width: 700px) 90vw, 32vw" /><div><span>راحت، از صبح تا شب</span><h3>سادگیِ روزمره</h3><span className="collection-link">شومیزهای لونا<Icon name="arrow-left" size={17} /></span></div></button><button className="collection-card collection-sage" onClick={() => browse("dresses")}><Image src={withBasePath("/images/product-dress.jpg")} alt="پیراهن‌های لینن بهاری" fill sizes="(max-width: 700px) 90vw, 32vw" /><div><span>به لطافت یک نسیم</span><h3>روزهای روشن</h3><span className="collection-link">پیراهن‌های بهاری<Icon name="arrow-left" size={17} /></span></div></button><button className="collection-card collection-tan" onClick={() => browse("accessories")}><Image src={withBasePath("/images/product-bag.jpg")} alt="کیف و اکسسوری‌های مینیمال لونا" fill sizes="(max-width: 700px) 90vw, 32vw" /><div><span>کوچک، اما تأثیرگذار</span><h3>جزئیاتِ دوست‌داشتنی</h3><span className="collection-link">اکسسوری‌ها<Icon name="arrow-left" size={17} /></span></div></button></div></section>

      <section id="story" className="story-section container" aria-labelledby="story-title"><div className="story-copy"><span className="eyebrow">LESS, BUT BETTER</span><h2 id="story-title">لباس‌هایی که می‌مانند،<br />حسی که تکرار می‌شود.</h2><p>ما در لونا به زیباییِ بی‌هیاهو باور داریم؛ به پارچه‌هایی که روی پوستت خوش می‌نشینند، رنگ‌هایی که آرامت می‌کنند و لباس‌هایی که فقط برای یک فصل نیستند.</p><p className="story-emphasis">کمتر انتخاب کن، بهتر بپوش، بیشتر خودت باش.</p><button className="view-all-link" onClick={() => openInfo("about")}>کمی بیشتر از داستان لونا<Icon name="arrow-left" size={19} /></button></div><div className="story-image"><Image src={withBasePath("/images/linen-detail.jpg")} alt="پارچه‌های طبیعی و رنگ‌های آرام در لونا بوتیک" fill sizes="(max-width: 700px) 90vw, 48vw" /><span className="story-image-tag" dir="ltr">NATURAL FABRICS. REAL FEELINGS.</span><div className="story-image-mark" dir="ltr">Luna<span>thoughtfully chosen</span></div></div></section>

      <section className="brand-quote"><Icon name="sparkles" size={25} /><p>زیباترین چیزی که می‌پوشی، حس خوبِ خودت است.</p><span>با عشق، لونا</span></section>

      <section className="newsletter" aria-labelledby="newsletter-title"><div className="container newsletter-inner"><div><span className="eyebrow">LET’S STAY CLOSE</span><h2 id="newsletter-title">از تازه‌های لونا، زودتر باخبر شو.</h2><p>کالکشن‌های جدید، پیشنهادهای ویژه و کمی الهام برای استایل تو.</p></div><div className="newsletter-form-wrap"><form className="newsletter-form" onSubmit={subscribe}><label className="sr-only" htmlFor="newsletter-email">نشانی ایمیل</label><Icon name="mail" size={20} /><input id="newsletter-email" type="email" autoComplete="email" placeholder="آدرس ایمیل تو" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /><button type="submit" disabled={newsletterBusy}>{newsletterBusy ? <Icon name="loader" className="spin" size={18} /> : <>همراه لونا شو<Icon name="arrow-left" size={17} /></>}</button></form><p className={`newsletter-feedback ${newsletterError ? "is-error" : ""}`} aria-live="polite">{newsletterMessage || "فقط خبرهای خوب؛ بدون پیام‌های اضافه."}</p></div></div></section>
    </main>

    <footer id="contact" className="site-footer"><div className="container footer-grid"><div className="footer-about"><Brand /><p>زیبایی در سادگی‌ست.<br />انتخاب‌هایی ماندگار برای زنی که خودش است.</p><a className="footer-instagram" href="https://www.instagram.com/" target="_blank" rel="noreferrer"><Icon name="instagram" size={18} /><span>قصهٔ لونا را دنبال کن</span><Icon name="arrow-up-left" size={14} /></a></div><div className="footer-column"><h3>دنیای لونا</h3><button onClick={() => browse()}>همه محصولات</button><button onClick={() => { setSort("newest"); browse(); }}>کالکشن بهار و تابستان</button><button onClick={() => setPanel("favorites")}>علاقه‌مندی‌های من</button><button onClick={() => openInfo("about")}>داستان لونا</button></div><div className="footer-column"><h3>کنار تو هستیم</h3><button onClick={() => setPanel("tracking")}>پیگیری سفارش</button><button onClick={() => openInfo("shipping")}>روش‌های ارسال</button><button onClick={() => openInfo("returns")}>شرایط تعویض و بازگشت</button><button onClick={() => openInfo("size")}>راهنمای سایز</button><button onClick={() => openInfo("faq")}>سؤال‌های متداول</button></div><div className="footer-column footer-contact"><h3>با ما در تماس باش</h3><a href="mailto:hello@lunaboutique.ir"><Icon name="mail" size={17} /><span dir="ltr">hello@lunaboutique.ir</span></a><span><Icon name="location" size={17} />تهران، با ارسال به تمام ایران</span><span className="support-hours">پاسخ‌گویی شنبه تا چهارشنبه، ۹ تا ۱۸</span><div className="footer-trust"><Icon name="shield" size={24} /><span>با اطمینان خرید کن.<small>پرداخت در محل · ضمانت تعویض</small></span></div></div></div><div className="container footer-bottom"><p>© ۱۴۰۵ لونا بوتیک. تمام حقوق محفوظ است.</p><span className="footer-signature" dir="ltr">Thoughtfully chosen. Beautifully you.</span><button onClick={() => openInfo("privacy")}>حریم خصوصی و قوانین</button></div></footer>

    {selected && <ProductDialog key={selected.id} product={selected} favorite={favorites.includes(selected.id)} onClose={() => setSelected(null)} onFavorite={() => toggleFavorite(selected.id)} onAdd={addToCart} />}
    {panel === "cart" && <CartDrawer items={cart} busy={busy} loading={cartLoading} onClose={() => setPanel(null)} onContinue={() => browse()} onUpdate={updateCart} onCheckout={checkout} />}
    {panel === "search" && <Overlay title="جستجو در لونا" onClose={() => setPanel(null)} className="search-dialog"><span className="eyebrow">YOUR NEXT FAVORITE IS HERE</span><h2>دنبال چی می‌گردی؟</h2><div className="search-input"><Icon name="search" size={24} /><input placeholder="نام لباس، دسته‌بندی یا استایل..." value={search} onChange={(event) => setSearch(event.target.value)} aria-label="جستجوی محصولات" data-autofocus type="search" />{search && <button className="icon-button" onClick={() => setSearch("")} aria-label="پاک کردن جستجو"><Icon name="x" size={18} /></button>}</div><div className="search-results-heading"><span>{search ? `${formatNumber(searchResults.length)} انتخاب برای «${search}»` : "شاید دوست داشته باشی"}</span>{!search && <span>منتخب لونا</span>}</div><div className="search-results">{searchResults.map((product) => <button className="search-result" key={product.id} onClick={() => openProduct(product)}><span className="search-result-image"><Image src={product.image} alt="" fill sizes="66px" /></span><span><strong>{product.name}</strong><small>{CATEGORIES.find((item) => item.id === product.category)?.name}</small></span><b>{formatNumber(product.price)} <small>تومان</small></b><Icon name="arrow-left" size={18} /></button>)}{!searchResults.length && <div className="empty-state"><Icon name="search" size={36} /><h3>هنوز پیداش نکردیم.</h3><p>یک کلمه کوتاه‌تر یا نام دسته‌بندی را امتحان کن.</p><button className="text-button" onClick={() => setSearch("")}>نمایش همه محصولات</button></div>}</div></Overlay>}
    {panel === "favorites" && <Overlay title="علاقه‌مندی‌های تو" onClose={() => setPanel(null)} className="favorites-dialog"><span className="eyebrow">SAVED WITH LOVE</span><h2>دوست‌داشتنی‌های تو<span className="count-pill">{formatNumber(favoriteProducts.length)}</span></h2><p className="muted">انتخاب‌هایی که دلت می‌خواهد دوباره به آن‌ها برگردی.</p>{favoriteProducts.length > 0 ? <div className="favorites-grid">{favoriteProducts.map((product) => <ProductCard key={product.id} product={product} favorite onOpen={() => openProduct(product)} onFavorite={() => toggleFavorite(product.id)} />)}</div> : <div className="empty-state"><div className="empty-icon"><Icon name="heart" size={40} /></div><h3>هنوز دلت پیش لباسی نرفته؟</h3><p>روی قلب کنار محصولات بزن تا اینجا برایت نگهشان داریم.</p><button className="button button-primary" onClick={() => browse()}>دیدن تازه‌های لونا<Icon name="arrow-left" size={18} /></button></div>}</Overlay>}
    {panel === "tracking" && <Overlay title="پیگیری سفارش" onClose={() => setPanel(null)} className="tracking-dialog"><OrderTracking /></Overlay>}
    {panel === "menu" && <Overlay title="فهرست لونا" onClose={() => setPanel(null)} drawer className="mobile-nav-drawer"><Brand onClick={() => { setPanel(null); setActiveNav("home"); }} /><nav><a href="#home" onClick={() => setPanel(null)}>خانه<Icon name="arrow-left" size={17} /></a><button onClick={() => browse()}>فروشگاه<Icon name="arrow-left" size={17} /></button><button onClick={() => browse()}>کالکشن بهار<Icon name="sparkles" size={17} /></button><button onClick={() => openInfo("about")}>داستان لونا</button><button onClick={() => setPanel("tracking")}>پیگیری سفارش</button><button onClick={() => setPanel("favorites")}>علاقه‌مندی‌های من</button></nav><div className="mobile-categories"><span className="eyebrow">به سبک خودت انتخاب کن</span>{CATEGORIES.filter((item) => item.id !== "all").map((item) => <button key={item.id} onClick={() => browse(item.id)}>{item.name}</button>)}</div></Overlay>}
    {info && <Overlay title={INFORMATION[info].title} onClose={() => setInfo(null)} className="info-dialog"><span className="eyebrow">{INFORMATION[info].eyebrow}</span><h2>{INFORMATION[info].title}</h2><div className="info-content">{INFORMATION[info].content}</div></Overlay>}
    {toast && <div className={`toast ${toast.error ? "toast-error" : ""}`} role="status"><Icon name={toast.error ? "x" : "check"} size={19} /><span>{toast.message}</span><button onClick={() => setToast(null)} aria-label="بستن پیام"><Icon name="x" size={16} /></button></div>}
    {showTop && !panel && !selected && !info && <button className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="بازگشت به بالای صفحه"><Icon name="arrow-right" size={19} /></button>}
  </>;
}
