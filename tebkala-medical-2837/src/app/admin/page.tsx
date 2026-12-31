"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  formatDateFa,
  formatToman,
  ORDER_STATUS_MAP,
  toPersianDigits,
} from "@/lib/format";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  FileText,
  Tag,
  LogOut,
  ExternalLink,
  Plus,
  Trash2,
  Loader2,
  AlertTriangle,
  Lock,
  CheckCircle2,
  TrendingUp,
  Edit3,
  X,
} from "lucide-react";

type AdminTab = "overview" | "products" | "orders" | "posts" | "coupons";

type StatsData = {
  stats: {
    productCount: number;
    categoryCount: number;
    orderCount: number;
    postCount: number;
    couponCount: number;
    totalRevenue: number;
  };
  lowStockProducts: {
    id: number;
    title: string;
    sku: string;
    stock: number;
    price: number;
  }[];
  recentOrders: {
    id: number;
    trackingCode: string;
    customerName: string;
    totalAmount: number;
    status: string;
    createdAt: string;
  }[];
};

type AdminProduct = {
  id: number;
  title: string;
  slug: string;
  sku: string;
  categoryId: number;
  categoryName: string;
  brand: string;
  price: number;
  salePrice: number | null;
  stock: number;
  imageUrl: string;
  warranty: string;
  isFeatured: boolean;
  isFlashSale: boolean;
};

type AdminOrder = {
  id: number;
  trackingCode: string;
  customerName: string;
  customerPhone: string;
  province: string;
  city: string;
  address: string;
  companyName: string | null;
  nationalId: string | null;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: {
    id: number;
    productTitle: string;
    quantity: number;
    lineTotal: number;
  }[];
};

type AdminPost = {
  id: number;
  title: string;
  slug: string;
  category: string;
  authorName: string;
  readTimeMinutes: number;
  publishedAt: string;
};

type AdminCoupon = {
  id: number;
  code: string;
  title: string;
  discountType: string;
  discountValue: number;
  minOrderAmount: number;
  isActive: boolean;
  usageCount: number;
};

type CategoryOption = {
  id: number;
  name: string;
};

const STUDIO_IMAGES = [
  { label: "فشارسنج دیجیتال", url: "/images/prod-bp-monitor.jpg" },
  { label: "پالس اکسیمتر", url: "/images/prod-oximeter.jpg" },
  { label: "اکسیژن‌ساز", url: "/images/prod-oxygen.jpg" },
  { label: "گوشی پزشکی", url: "/images/prod-stethoscope.jpg" },
  { label: "دستگاه قند خون", url: "/images/prod-glucometer.jpg" },
  { label: "تب‌سنج لیزری", url: "/images/prod-thermometer.jpg" },
  { label: "نبولایزر", url: "/images/prod-nebulizer.jpg" },
  { label: "ویلچر آلومینیومی", url: "/images/prod-wheelchair.jpg" },
  { label: "ست پانسمان و مصرفی", url: "/images/prod-firstaid.jpg" },
];

export default function WpAdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("tebkala1404");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [notice, setNotice] = useState<string | null>(null);

  // Data states
  const [statsData, setStatsData] = useState<StatsData | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [loadingTab, setLoadingTab] = useState(false);

  // Add/Edit Product Modal
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(
    null
  );
  const [pTitle, setPTitle] = useState("");
  const [pSku, setPSku] = useState("");
  const [pCategoryId, setPCategoryId] = useState<number>(1);
  const [pBrand, setPBrand] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pSalePrice, setPSalePrice] = useState("");
  const [pStock, setPStock] = useState("20");
  const [pWarranty, setPWarranty] = useState("۲۴ ماه گارانتی رسمی");
  const [pImageUrl, setPImageUrl] = useState("/images/prod-bp-monitor.jpg");
  const [pShortDesc, setPShortDesc] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pFlashSale, setPFlashSale] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Add Blog Post form
  const [showPostForm, setShowPostForm] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postCategory, setPostCategory] = useState("راهنمای خرید تجهیزات");
  const [postAuthor, setPostAuthor] = useState("تیم تحریریه طب‌کالا");
  const [postExcerpt, setPostExcerpt] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postImage, setPostImage] = useState("/images/prod-bp-monitor.jpg");
  const [savingPost, setSavingPost] = useState(false);

  // Add Coupon form
  const [couponCode, setCouponCode] = useState("");
  const [couponTitle, setCouponTitle] = useState("");
  const [couponType, setCouponType] = useState<"percent" | "fixed">("percent");
  const [couponValue, setCouponValue] = useState("10");
  const [couponMin, setCouponMin] = useState("1000000");
  const [savingCoupon, setSavingCoupon] = useState(false);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  useEffect(() => {
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
      })
      .finally(() => setAuthChecked(true));
  }, []);

  const loadAllAdminData = useCallback(async () => {
    setLoadingTab(true);
    try {
      const [statsRes, prodRes, catRes, ordRes, postRes, coupRes] =
        await Promise.all([
          fetch("/api/admin/stats", { cache: "no-store" }),
          fetch("/api/products?limit=100", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
          fetch("/api/orders", { cache: "no-store" }),
          fetch("/api/posts", { cache: "no-store" }),
          fetch("/api/coupons", { cache: "no-store" }),
        ]);

      if (statsRes.ok) setStatsData(await statsRes.json());
      if (prodRes.ok) {
        const d = await prodRes.json();
        setProducts(d.products ?? []);
      }
      if (catRes.ok) {
        const d = await catRes.json();
        setCategories(d.categories ?? []);
        if (d.categories?.length > 0) {
          setPCategoryId((prev) => prev || d.categories[0].id);
        }
      }
      if (ordRes.ok) {
        const d = await ordRes.json();
        setOrders(d.orders ?? []);
      }
      if (postRes.ok) {
        const d = await postRes.json();
        setPosts(d.posts ?? []);
      }
      if (coupRes.ok) {
        const d = await coupRes.json();
        setCoupons(d.coupons ?? []);
      }
    } finally {
      setLoadingTab(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadAllAdminData();
    }
  }, [authenticated, loadAllAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "ورود ناموفق بود");
        return;
      }
      setAuthenticated(true);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const openNewProductModal = () => {
    setEditingProduct(null);
    setPTitle("");
    setPSku(`TK-${Math.floor(1000 + Math.random() * 9000)}`);
    setPCategoryId(categories[0]?.id ?? 1);
    setPBrand("");
    setPPrice("");
    setPSalePrice("");
    setPStock("15");
    setPWarranty("۲۴ ماه گارانتی رسمی");
    setPImageUrl("/images/prod-bp-monitor.jpg");
    setPShortDesc("");
    setPDesc("");
    setPFlashSale(false);
    setShowProductForm(true);
  };

  const openEditProductModal = (prod: AdminProduct) => {
    setEditingProduct(prod);
    setPTitle(prod.title);
    setPSku(prod.sku);
    setPCategoryId(prod.categoryId);
    setPBrand(prod.brand);
    setPPrice(String(prod.price));
    setPSalePrice(prod.salePrice ? String(prod.salePrice) : "");
    setPStock(String(prod.stock));
    setPWarranty(prod.warranty);
    setPImageUrl(prod.imageUrl);
    setPFlashSale(prod.isFlashSale);
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      if (editingProduct) {
        const res = await fetch(`/api/products/${editingProduct.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: pTitle,
            brand: pBrand,
            categoryId: Number(pCategoryId),
            price: Number(pPrice),
            salePrice: pSalePrice ? Number(pSalePrice) : null,
            stock: Number(pStock),
            warranty: pWarranty,
            imageUrl: pImageUrl,
            isFlashSale: pFlashSale,
          }),
        });
        if (res.ok) {
          flashNotice("محصول با موفقیت ویرایش شد");
          setShowProductForm(false);
          await loadAllAdminData();
        }
      } else {
        const res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: pTitle,
            sku: pSku,
            categoryId: Number(pCategoryId),
            brand: pBrand,
            price: Number(pPrice),
            salePrice: pSalePrice ? Number(pSalePrice) : null,
            stock: Number(pStock),
            warranty: pWarranty,
            imageUrl: pImageUrl,
            shortDescription:
              pShortDesc || "تجهیز پزشکی استاندارد با تاییدیه وزارت بهداشت.",
            description:
              pDesc ||
              "تجهیز پزشکی استاندارد عرضه شده در فروشگاه تخصصی طب‌کالا با ضمانت اصالت و گارانتی شرکتی.",
            isFeatured: true,
            isFlashSale: pFlashSale,
            specs: [
              { label: "برند", value: pBrand },
              { label: "گارانتی", value: pWarranty },
            ],
          }),
        });
        const d = await res.json();
        if (res.ok) {
          flashNotice("محصول جدید با موفقیت در فروشگاه منتشر شد");
          setShowProductForm(false);
          await loadAllAdminData();
        } else {
          flashNotice(d.error || "خطا در ثبت محصول");
        }
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("آیا از حذف این کالا از فروشگاه مطمئن هستید؟")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      flashNotice("محصول حذف شد");
      await loadAllAdminData();
    }
  };

  const handleOrderStatusChange = async (orderId: number, status: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      flashNotice("وضعیت سفارش به‌روزرسانی شد");
      await loadAllAdminData();
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPost(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: postTitle,
          category: postCategory,
          authorName: postAuthor,
          excerpt: postExcerpt,
          content: postContent,
          imageUrl: postImage,
          readTimeMinutes: 5,
        }),
      });
      if (res.ok) {
        flashNotice("نوشته جدید در مجله سلامت منتشر شد");
        setShowPostForm(false);
        setPostTitle("");
        setPostExcerpt("");
        setPostContent("");
        await loadAllAdminData();
      }
    } finally {
      setSavingPost(false);
    }
  };

  const handleDeletePost = async (id: number) => {
    if (!confirm("این مقاله حذف شود؟")) return;
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) {
      flashNotice("نوشته حذف شد");
      await loadAllAdminData();
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCoupon(true);
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          code: couponCode,
          title: couponTitle,
          discountType: couponType,
          discountValue: Number(couponValue),
          minOrderAmount: Number(couponMin),
        }),
      });
      if (res.ok) {
        flashNotice("کد تخفیف جدید فعال شد");
        setCouponCode("");
        setCouponTitle("");
        await loadAllAdminData();
      }
    } finally {
      setSavingCoupon(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-300">
        <Loader2 className="w-7 h-7 animate-spin text-teal-400" />
      </div>
    );
  }

  // WordPress-style Login Screen
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#1E293B] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-teal-600/30">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-white">
              پیشخوان مدیریت وردپرس طب‌کالا
            </h1>
            <p className="text-xs text-slate-400">
              مدیریت محصولات ووکامرس، سفارش‌ها، انبار و مجله سلامت
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            className="bg-white rounded-3xl p-7 shadow-2xl space-y-4"
          >
            <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900">
              اطلاعات دمو جهت تست سریع از پیش پر شده است (
              <span dir="ltr" className="font-mono font-bold">
                admin / tebkala1404
              </span>
              )
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-bold">
                {authError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                نام کاربری مدیریت
              </label>
              <input
                type="text"
                dir="ltr"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-left outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                رمز عبور
              </label>
              <input
                type="password"
                dir="ltr"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-left outline-none focus:border-teal-600"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full h-11 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {loggingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <span>ورود به پیشخوان مدیریت</span>
              )}
            </button>

            <div className="text-center pt-2">
              <Link
                href="/"
                className="text-xs font-semibold text-slate-500 hover:text-teal-700"
              >
                ← بازگشت به فروشگاه طب‌کالا
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Authenticated WordPress / WooCommerce Admin Shell
  return (
    <div className="min-h-screen bg-[#F1F5F9] flex flex-col lg:flex-row">
      {/* Classic WordPress Dark Sidebar */}
      <aside className="lg:w-64 bg-[#1E293B] text-slate-300 shrink-0 flex flex-col">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-700/70">
          <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center font-black">
            ط
          </div>
          <div>
            <div className="text-sm font-black text-white">پیشخوان طب‌کالا</div>
            <div className="text-[10px] text-teal-400">
              WordPress + WooCommerce
            </div>
          </div>
        </div>

        <nav className="p-3 space-y-1 flex-1">
          {[
            { id: "overview", label: "پیشخوان آمار", icon: LayoutDashboard },
            { id: "products", label: "محصولات (ووکامرس)", icon: Package },
            { id: "orders", label: "سفارش‌های مشتریان", icon: ShoppingBag },
            { id: "posts", label: "نوشته‌های وبلاگ", icon: FileText },
            { id: "coupons", label: "کدهای تخفیف", icon: Tag },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as AdminTab)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                  active
                    ? "bg-teal-600 text-white shadow-md shadow-teal-900/30"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-700/70 space-y-1.5">
          <Link
            href="/"
            className="w-full px-3.5 py-2.5 rounded-xl text-xs font-bold text-teal-300 hover:bg-slate-800 flex items-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            <span>مشاهده فروشگاه</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج از مدیریت</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* WP Top Admin Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4">
          <div className="font-extrabold text-slate-900 text-base">
            {activeTab === "overview" && "نمای کلی فروشگاه و آمار فروش"}
            {activeTab === "products" && "مدیریت محصولات و موجودی انبار"}
            {activeTab === "orders" && "مدیریت سفارش‌ها و وضعیت ارسال"}
            {activeTab === "posts" && "مدیریت مقالات مجله سلامت"}
            {activeTab === "coupons" && "مدیریت کدهای تخفیف ووکامرس"}
          </div>

          <div className="flex items-center gap-3">
            {notice && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                {notice}
              </span>
            )}
            <span className="text-xs text-slate-500 hidden sm:inline">
              مدیر کل (admin)
            </span>
          </div>
        </header>

        <main className="p-5 sm:p-8 flex-1 space-y-6">
          {loadingTab && !statsData ? (
            <div className="py-20 text-center text-slate-500">
              <Loader2 className="w-7 h-7 animate-spin mx-auto text-teal-700" />
            </div>
          ) : null}

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && statsData && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span>درآمد کل فروش</span>
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-xl font-black text-slate-900">
                    {formatToman(statsData.stats.totalRevenue)}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span>سفارش‌های ثبت شده</span>
                    <ShoppingBag className="w-4 h-4 text-sky-600" />
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    {toPersianDigits(statsData.stats.orderCount)} سفارش
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span>کالاهای پزشکی فعال</span>
                    <Package className="w-4 h-4 text-teal-600" />
                  </div>
                  <div className="text-2xl font-black text-slate-900">
                    {toPersianDigits(statsData.stats.productCount)} کالا
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span>مقالات و کدهای تخفیف</span>
                    <FileText className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="text-xl font-black text-slate-900">
                    {toPersianDigits(statsData.stats.postCount)} مقاله •{" "}
                    {toPersianDigits(statsData.stats.couponCount)} کوپن
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Recent Orders */}
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-extrabold text-slate-900 text-sm">
                      آخرین سفارش‌های مشتریان
                    </h3>
                    <button
                      onClick={() => setActiveTab("orders")}
                      className="text-xs font-bold text-teal-700 cursor-pointer"
                    >
                      مشاهده همه ←
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {statsData.recentOrders.map((o) => {
                      const st =
                        ORDER_STATUS_MAP[o.status] ?? ORDER_STATUS_MAP.processing;
                      return (
                        <div
                          key={o.id}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 text-xs"
                        >
                          <div>
                            <div className="font-bold text-slate-900">
                              {o.customerName}
                            </div>
                            <div
                              dir="ltr"
                              className="font-mono text-[11px] text-slate-500 text-right"
                            >
                              {o.trackingCode}
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full border font-bold text-[11px] ${st.bg} ${st.color}`}
                          >
                            {st.label}
                          </span>
                          <div className="font-extrabold text-slate-900">
                            {formatToman(o.totalAmount)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Low Stock Alerts */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <h3 className="font-extrabold text-slate-900 text-sm">
                      هشدار کمبود موجودی انبار (زیر ۱۰ عدد)
                    </h3>
                  </div>
                  {statsData.lowStockProducts.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      موجودی تمام کالاهای پزشکی در وضعیت مطلوب است.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {statsData.lowStockProducts.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between p-3 rounded-xl bg-amber-50/60 border border-amber-200/70 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800 truncate">
                              {p.title}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {p.sku}
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-amber-200/80 text-amber-900 font-black shrink-0">
                            {toPersianDigits(p.stock)} عدد
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS */}
          {activeTab === "products" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600">
                  تعداد کل محصولات ثبت شده:{" "}
                  <strong>{toPersianDigits(products.length)}</strong>
                </p>
                <button
                  onClick={openNewProductModal}
                  className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>افزودن محصول پزشکی جدید</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-xs text-right">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="p-3.5 font-bold">محصول</th>
                      <th className="p-3.5 font-bold">کد (SKU)</th>
                      <th className="p-3.5 font-bold">دسته</th>
                      <th className="p-3.5 font-bold">قیمت (تومان)</th>
                      <th className="p-3.5 font-bold">موجودی</th>
                      <th className="p-3.5 font-bold">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-50/70">
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={prod.imageUrl}
                              alt=""
                              className="w-10 h-10 rounded-lg border border-slate-100 object-contain p-1 shrink-0"
                            />
                            <div>
                              <div className="font-bold text-slate-900">
                                {prod.title}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {prod.brand}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 font-mono text-slate-600">
                          {prod.sku}
                        </td>
                        <td className="p-3.5 text-slate-600">
                          {prod.categoryName}
                        </td>
                        <td className="p-3.5">
                          {prod.salePrice ? (
                            <div>
                              <span className="line-through text-slate-400 block text-[11px]">
                                {formatToman(prod.price)}
                              </span>
                              <span className="font-extrabold text-teal-800">
                                {formatToman(prod.salePrice)}
                              </span>
                            </div>
                          ) : (
                            <span className="font-bold text-slate-900">
                              {formatToman(prod.price)}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold ${
                              prod.stock <= 10
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {toPersianDigits(prod.stock)}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditProductModal(prod)}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-teal-100 text-slate-700 hover:text-teal-800 cursor-pointer"
                              title="ویرایش"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                              title="حذف"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS */}
          {activeTab === "orders" && (
            <div className="space-y-4">
              {orders.map((ord) => {
                const st =
                  ORDER_STATUS_MAP[ord.status] ?? ORDER_STATUS_MAP.processing;
                return (
                  <div
                    key={ord.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-4">
                        <span
                          dir="ltr"
                          className="font-mono font-black text-teal-800 bg-teal-50 px-3 py-1 rounded-lg text-sm"
                        >
                          {ord.trackingCode}
                        </span>
                        <div className="text-xs">
                          <div className="font-bold text-slate-900">
                            {ord.customerName} ({ord.customerPhone})
                          </div>
                          <div className="text-slate-500">
                            {formatDateFa(ord.createdAt)} • {ord.province}،{" "}
                            {ord.city}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <select
                          value={ord.status}
                          onChange={(e) =>
                            handleOrderStatusChange(ord.id, e.target.value)
                          }
                          className={`h-9 px-3 rounded-xl border text-xs font-bold outline-none cursor-pointer ${st.bg} ${st.color}`}
                        >
                          <option value="pending">در انتظار تایید</option>
                          <option value="processing">در حال آماده‌سازی</option>
                          <option value="shipped">تحویل به پست / پیک</option>
                          <option value="delivered">تحویل شده به مشتری</option>
                          <option value="cancelled">لغو شده</option>
                        </select>
                        <div className="text-sm font-black text-slate-900">
                          {formatToman(ord.totalAmount)}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600">
                      <strong>نشانی:</strong> {ord.address}
                      {ord.companyName && (
                        <span className="mr-3 px-2 py-0.5 rounded bg-sky-50 text-sky-800 font-bold">
                          فاکتور رسمی: {ord.companyName} (شناسه:{" "}
                          {ord.nationalId})
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ord.items.map((it) => (
                        <div
                          key={it.id}
                          className="flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2 text-xs"
                        >
                          <span className="font-semibold text-slate-800 truncate">
                            {it.productTitle} × {toPersianDigits(it.quantity)}
                          </span>
                          <span className="font-bold text-slate-900 shrink-0 mr-2">
                            {formatToman(it.lineTotal)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: BLOG POSTS */}
          {activeTab === "posts" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-xs text-slate-600">
                  مقالات منتشر شده در مجله سلامت وردپرس:{" "}
                  <strong>{toPersianDigits(posts.length)}</strong>
                </p>
                <button
                  onClick={() => setShowPostForm((v) => !v)}
                  className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>نوشتن مقاله جدید</span>
                </button>
              </div>

              {showPostForm && (
                <form
                  onSubmit={handleCreatePost}
                  className="bg-white rounded-2xl border border-teal-200 p-5 space-y-4"
                >
                  <h3 className="text-sm font-extrabold text-slate-900">
                    انتشار نوشته جدید در مجله سلامت
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      required
                      value={postTitle}
                      onChange={(e) => setPostTitle(e.target.value)}
                      placeholder="عنوان مقاله پزشکی..."
                      className="sm:col-span-2 h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-teal-600"
                    />
                    <input
                      required
                      value={postCategory}
                      onChange={(e) => setPostCategory(e.target.value)}
                      placeholder="دسته‌بندی"
                      className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-teal-600"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required
                      value={postAuthor}
                      onChange={(e) => setPostAuthor(e.target.value)}
                      placeholder="نویسنده"
                      className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-teal-600"
                    />
                    <select
                      value={postImage}
                      onChange={(e) => setPostImage(e.target.value)}
                      className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-teal-600"
                    >
                      {STUDIO_IMAGES.map((img) => (
                        <option key={img.url} value={img.url}>
                          تصویر شاخص: {img.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    required
                    value={postExcerpt}
                    onChange={(e) => setPostExcerpt(e.target.value)}
                    placeholder="چکیده کوتاه مقاله (۲ خط)..."
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-teal-600"
                  />
                  <textarea
                    required
                    rows={5}
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    placeholder="متن کامل مقاله..."
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-teal-600"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={savingPost}
                      className="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-bold cursor-pointer"
                    >
                      {savingPost ? "در حال انتشار..." : "انتشار در سایت"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPostForm(false)}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      انصراف
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {posts.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <Link
                        href={`/blog/${p.slug}`}
                        target="_blank"
                        className="text-sm font-bold text-slate-900 hover:text-teal-700"
                      >
                        {p.title}
                      </Link>
                      <div className="text-xs text-slate-500 mt-1">
                        {p.category} • {p.authorName} •{" "}
                        {formatDateFa(p.publishedAt)}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeletePost(p.id)}
                      className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: COUPONS */}
          {activeTab === "coupons" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {coupons.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-lg text-xs">
                          {c.code}
                        </span>
                        <span className="text-xs font-bold text-slate-800">
                          {c.title}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        حداقل سبد خرید: {formatToman(c.minOrderAmount)} • تعداد
                        استفاده: {toPersianDigits(c.usageCount)}
                      </div>
                    </div>
                    <div className="text-xs font-extrabold text-emerald-700 shrink-0">
                      {c.discountType === "percent"
                        ? `${toPersianDigits(c.discountValue)}٪`
                        : formatToman(c.discountValue)}
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleCreateCoupon}
                className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5"
              >
                <h3 className="text-sm font-extrabold text-slate-900">
                  ساخت کد تخفیف جدید
                </h3>
                <input
                  required
                  dir="ltr"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="کد تخفیف (مثلاً: HEALTH20)"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono uppercase text-left outline-none focus:border-teal-600"
                />
                <input
                  required
                  value={couponTitle}
                  onChange={(e) => setCouponTitle(e.target.value)}
                  placeholder="توضیح کد تخفیف"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-teal-600"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={couponType}
                    onChange={(e) =>
                      setCouponType(e.target.value as "percent" | "fixed")
                    }
                    className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none"
                  >
                    <option value="percent">درصدی (%)</option>
                    <option value="fixed">مبلغ ثابت (تومان)</option>
                  </select>
                  <input
                    required
                    type="number"
                    value={couponValue}
                    onChange={(e) => setCouponValue(e.target.value)}
                    placeholder="مقدار تخفیف"
                    className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none"
                  />
                </div>
                <input
                  required
                  type="number"
                  value={couponMin}
                  onChange={(e) => setCouponMin(e.target.value)}
                  placeholder="حداقل مبلغ سبد خرید (تومان)"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none"
                />
                <button
                  type="submit"
                  disabled={savingCoupon}
                  className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer"
                >
                  {savingCoupon ? "در حال ثبت..." : "ایجاد کد تخفیف"}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Product Modal */}
      {showProductForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-3xl w-full max-w-2xl p-6 space-y-4 shadow-2xl my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">
                {editingProduct
                  ? "ویرایش مشخصات کالا"
                  : "افزودن محصول پزشکی جدید"}
              </h3>
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">
                  نام محصول *
                </label>
                <input
                  required
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  placeholder="مثلاً: فشارسنج دیجیتال بازویی بیورر مدل BM28"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  کد کالا (SKU) *
                </label>
                <input
                  required
                  dir="ltr"
                  disabled={Boolean(editingProduct)}
                  value={pSku}
                  onChange={(e) => setPSku(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-left outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  برند *
                </label>
                <input
                  required
                  value={pBrand}
                  onChange={(e) => setPBrand(e.target.value)}
                  placeholder="امرن / بیورر / لیتمن..."
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  دسته‌بندی *
                </label>
                <select
                  value={pCategoryId}
                  onChange={(e) => setPCategoryId(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  تصویر استودیویی کالا
                </label>
                <select
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 outline-none"
                >
                  {STUDIO_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  قیمت اصلی (تومان) *
                </label>
                <input
                  required
                  type="number"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  قیمت فروش ویژه (اختیاری)
                </label>
                <input
                  type="number"
                  value={pSalePrice}
                  onChange={(e) => setPSalePrice(e.target.value)}
                  placeholder="خالی = بدون تخفیف"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  موجودی انبار *
                </label>
                <input
                  required
                  type="number"
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-teal-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  گارانتی رسمی
                </label>
                <input
                  value={pWarranty}
                  onChange={(e) => setPWarranty(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-teal-600"
                />
              </div>

              {!editingProduct && (
                <>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">
                      معرفی کوتاه *
                    </label>
                    <input
                      required
                      value={pShortDesc}
                      onChange={(e) => setPShortDesc(e.target.value)}
                      placeholder="ویژگی‌های اصلی محصول در یک خط..."
                      className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-teal-600"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">
                      توضیحات کامل تخصصی *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={pDesc}
                      onChange={(e) => setPDesc(e.target.value)}
                      className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-teal-600"
                    />
                  </div>
                </>
              )}

              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pFlashSale}
                    onChange={(e) => setPFlashSale(e.target.checked)}
                    className="w-4 h-4 accent-teal-700"
                  />
                  <span className="font-bold text-slate-700">
                    نمایش در بخش «پیشنهادهای شگفت‌انگیز» صفحه اول
                  </span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer"
              >
                {savingProduct ? "در حال ذخیره..." : "ذخیره و انتشار محصول"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
