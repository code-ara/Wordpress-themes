"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import {
  BoxIcon,
  CartIcon,
  ChartIcon,
  CheckIcon,
  MailIcon,
  SparkleIcon,
  TagIcon,
  TruckIcon,
  UserIcon,
} from "@/components/Icons";
import {
  formatNumber,
  formatPrice,
  gregorianToJalali,
  orderStatusLabel,
  orderStatusStyle,
} from "@/lib/utils";

export type AdminOrder = {
  id: number;
  code: string;
  customerName: string;
  phone: string;
  province: string;
  city: string;
  total: number;
  itemCount: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
};

export type AdminProduct = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  categorySlug: string;
  price: number;
  stock: number;
  sold: number;
  views: number;
  image: string;
  isFeatured: boolean;
};

export type AdminMessage = {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  subject: string | null;
  body: string;
  createdAt: string;
};

export type AdminStats = {
  revenue: number;
  orderCount: number;
  productCount: number;
  lowStock: number;
  customerCount: number;
  reviewCount: number;
  subscribers: number;
};

const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"];

export function AdminDashboard({
  stats,
  orders,
  products,
  messages,
}: {
  stats: AdminStats;
  orders: AdminOrder[];
  products: AdminProduct[];
  messages: AdminMessage[];
}) {
  const [tab, setTab] = useState<"overview" | "orders" | "products" | "messages">("overview");
  const [orderRows, setOrderRows] = useState(orders);
  const [productRows, setProductRows] = useState(products);
  const [stockDraft, setStockDraft] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const flash = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(""), 3000);
  };

  const changeStatus = async (id: number, status: string, code: string) => {
    setBusyId(`order-${id}`);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setOrderRows((prev) => prev.map((row) => (row.id === id ? { ...row, status } : row)));
      flash(`وضعیت سفارش ${code} به «${orderStatusLabel(status)}» تغییر کرد.`);
    } catch (error) {
      flash(error instanceof Error ? error.message : "تغییر وضعیت ناموفق بود.");
    } finally {
      setBusyId(null);
    }
  };

  const saveProduct = async (id: number) => {
    const raw = stockDraft[id];
    if (raw === undefined || raw === "") return;
    const stock = Number(raw);
    if (!Number.isFinite(stock) || stock < 0) {
      flash("مقدار موجودی معتبر نیست.");
      return;
    }
    setBusyId(`product-${id}`);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setProductRows((prev) => prev.map((row) => (row.id === id ? { ...row, stock } : row)));
      setStockDraft((prev) => ({ ...prev, [id]: "" }));
      flash("موجودی انبار به‌روزرسانی شد.");
    } catch (error) {
      flash(error instanceof Error ? error.message : "به‌روزرسانی ناموفق بود.");
    } finally {
      setBusyId(null);
    }
  };

  const toggleFeatured = async (product: AdminProduct) => {
    setBusyId(`product-${product.id}`);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: !product.isFeatured }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setProductRows((prev) =>
        prev.map((row) => (row.id === product.id ? { ...row, isFeatured: !product.isFeatured } : row)),
      );
      flash(
        product.isFeatured
          ? `«${product.name}» از محصولات ویژه حذف شد.`
          : `«${product.name}» به محصولات ویژه اضافه شد.`,
      );
    } catch (error) {
      flash(error instanceof Error ? error.message : "تغییر ناموفق بود.");
    } finally {
      setBusyId(null);
    }
  };

  const lowStockProducts = productRows
    .filter((row) => row.stock < 15)
    .sort((a, b) => a.stock - b.stock);

  const chartData = orderRows.slice(0, 7);
  const chartMax = Math.max(...chartData.map((row) => row.total), 1);

  const cards = [
    { label: "درآمد کل", value: `${formatPrice(stats.revenue)} تومان`, icon: ChartIcon, tone: "text-emerald-600 bg-emerald-50" },
    { label: "سفارش‌ها", value: formatNumber(stats.orderCount), icon: CartIcon, tone: "text-brand-600 bg-brand-50" },
    { label: "محصولات فعال", value: formatNumber(stats.productCount), icon: BoxIcon, tone: "text-plum-600 bg-plum-100" },
    { label: "کم‌موجود", value: formatNumber(stats.lowStock), icon: TagIcon, tone: "text-amber-600 bg-amber-50" },
    { label: "مشتریان", value: formatNumber(stats.customerCount), icon: UserIcon, tone: "text-sky-600 bg-sky-50" },
    { label: "نظرات ثبت‌شده", value: formatNumber(stats.reviewCount), icon: SparkleIcon, tone: "text-gold-600 bg-gold-300/25" },
    { label: "عضو خبرنامه", value: formatNumber(stats.subscribers), icon: MailIcon, tone: "text-violet-600 bg-violet-50" },
  ];

  const tabs = [
    { key: "overview" as const, label: "نمای کلی" },
    { key: "orders" as const, label: `سفارش‌ها (${orderRows.length.toLocaleString("fa-IR")})` },
    { key: "products" as const, label: `محصولات (${productRows.length.toLocaleString("fa-IR")})` },
    { key: "messages" as const, label: `پیام‌ها (${messages.length.toLocaleString("fa-IR")})` },
  ];

  return (
    <div className="container-x py-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-plum-100 pb-6">
        <div>
          <p className="kicker">پنل مدیریت فروشگاه</p>
          <h1 className="mt-2 text-[clamp(1.4rem,3vw,2rem)] font-black text-plum-950">
            داشبورد رُژان بیوتی
          </h1>
          <p className="mt-1.5 text-[12.5px] text-plum-500">
            مدیریت سفارش‌ها، موجودی انبار، محصولات ویژه و پیام‌های مشتریان.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/" className="btn btn-ghost h-11 px-5 text-[13px]">
            بازگشت به فروشگاه
          </Link>
          <Link href="/shop" className="btn btn-primary h-11 px-5 text-[13px]">
            افزودن محصول از فروشگاه
          </Link>
        </div>
      </header>

      {notice && (
        <p className="animate-fade-up mt-5 flex items-center gap-2 rounded-2xl bg-plum-900 px-4 py-3 text-[12.5px] font-bold text-white">
          <CheckIcon className="size-4 text-brand-300" />
          {notice}
        </p>
      )}

      <nav className="no-scrollbar mt-6 flex gap-2 overflow-x-auto">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`btn h-11 shrink-0 px-5 text-[13px] transition ${
              tab === item.key
                ? "btn-dark text-white"
                : "border border-plum-200 bg-white text-plum-600 hover:border-brand-300"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === "overview" && (
        <div className="animate-fade-in mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {cards.map((card) => (
              <div key={card.label} className="card p-4">
                <span className={`grid size-10 place-items-center rounded-xl ${card.tone}`}>
                  <card.icon className="size-5" />
                </span>
                <p className="mt-3 text-[16px] font-black leading-tight text-plum-950">{card.value}</p>
                <p className="mt-1 text-[11.5px] font-semibold text-plum-500">{card.label}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div className="card p-5">
              <h2 className="text-[14.5px] font-extrabold text-plum-950">آخرین تراکنش‌ها</h2>
              <div className="mt-6 flex h-52 items-end gap-3">
                {chartData.length === 0 ? (
                  <p className="text-[12.5px] text-plum-500">هنوز سفارشی ثبت نشده است.</p>
                ) : (
                  chartData.map((order) => (
                    <div key={order.id} className="flex flex-1 flex-col items-center gap-2">
                      <span className="text-[10.5px] font-bold text-plum-500">
                        {formatPrice(order.total)}
                      </span>
                      <div
                        className="w-full rounded-t-xl bg-gradient-to-t from-brand-600 to-brand-300 transition-all duration-700"
                        style={{ height: `${Math.max(8, (order.total / chartMax) * 100)}%` }}
                      />
                      <span className="font-mono text-[10px] text-plum-400" dir="ltr">
                        {order.code.replace("RJN-", "")}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="card p-5">
              <h2 className="flex items-center gap-2 text-[14.5px] font-extrabold text-plum-950">
                <TagIcon className="size-4.5 text-amber-500" />
                هشدار کمبود موجودی
              </h2>
              <div className="mt-4 space-y-3">
                {lowStockProducts.length === 0 ? (
                  <p className="text-[12.5px] text-plum-500">همه محصولات موجودی کافی دارند.</p>
                ) : (
                  lowStockProducts.slice(0, 6).map((product) => (
                    <div key={product.id} className="flex items-center gap-3">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={100}
                        height={100}
                        className="size-11 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-bold text-plum-900">{product.name}</p>
                        <p className="text-[11px] text-plum-500">{product.brand}</p>
                      </div>
                      <span
                        className={`chip shrink-0 ${
                          product.stock === 0
                            ? "bg-rose-50 text-rose-600"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {formatNumber(product.stock)} عدد
                      </span>
                    </div>
                  ))
                )}
              </div>
              <button
                type="button"
                onClick={() => setTab("products")}
                className="btn btn-ghost mt-5 h-10 w-full text-[12.5px]"
              >
                مدیریت موجودی انبار
              </button>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="text-[14.5px] font-extrabold text-plum-950">پرفروش‌ترین محصولات</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {products
                .slice()
                .sort((a, b) => b.sold - a.sold)
                .slice(0, 5)
                .map((product, index) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.slug}`}
                    className="flex items-center gap-3 rounded-2xl border border-plum-100 p-3 transition hover:border-brand-300"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-plum-950 text-[11px] font-black text-white">
                      {(index + 1).toLocaleString("fa-IR")}
                    </span>
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={100}
                      height={100}
                      className="size-11 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-bold text-plum-900">{product.name}</p>
                      <p className="text-[11px] text-plum-500">
                        {formatNumber(product.sold)} فروش
                      </p>
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="card animate-fade-in mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-right">
              <thead className="bg-cream-100 text-[11.5px] font-bold text-plum-500">
                <tr>
                  <th className="px-4 py-3">کد سفارش</th>
                  <th className="px-4 py-3">مشتری</th>
                  <th className="px-4 py-3">شهر</th>
                  <th className="px-4 py-3">اقلام</th>
                  <th className="px-4 py-3">مبلغ</th>
                  <th className="px-4 py-3">تاریخ</th>
                  <th className="px-4 py-3">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-plum-100 text-[12.5px]">
                {orderRows.map((order) => (
                  <tr key={order.id} className="transition hover:bg-cream-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/order/${order.code}`}
                        className="font-mono font-bold text-brand-700 hover:underline"
                        dir="ltr"
                      >
                        {order.code}
                      </Link>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-plum-400">
                        <TruckIcon className="size-3.5" />
                        {order.paymentMethod === "cod" ? "پرداخت در محل" : "آنلاین"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-plum-900">{order.customerName}</p>
                      <p className="mt-0.5 text-[11px] text-plum-400" dir="ltr">
                        {order.phone}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-plum-600">
                      {order.city}
                      <p className="text-[11px] text-plum-400">{order.province}</p>
                    </td>
                    <td className="px-4 py-3 font-bold text-plum-700">
                      {order.itemCount.toLocaleString("fa-IR")}
                    </td>
                    <td className="px-4 py-3 font-black text-plum-950">
                      {formatPrice(order.total)}
                      <span className="ms-1 text-[10px] font-semibold text-plum-400">تومان</span>
                    </td>
                    <td className="px-4 py-3 text-[11.5px] text-plum-500">
                      {gregorianToJalali(new Date(order.createdAt))}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={`chip ring-1 ${orderStatusStyle(order.status)}`}>
                          {orderStatusLabel(order.status)}
                        </span>
                        <select
                          value={order.status}
                          disabled={busyId === `order-${order.id}`}
                          onChange={(event) => changeStatus(order.id, event.target.value, order.code)}
                          className="field h-9 w-32 rounded-lg text-[11.5px]"
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {orderStatusLabel(status)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {orderRows.length === 0 && (
            <p className="p-8 text-center text-[13px] text-plum-500">سفارشی ثبت نشده است.</p>
          )}
        </div>
      )}

      {tab === "products" && (
        <div className="card animate-fade-in mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[56rem] text-right">
              <thead className="bg-cream-100 text-[11.5px] font-bold text-plum-500">
                <tr>
                  <th className="px-4 py-3">محصول</th>
                  <th className="px-4 py-3">برند</th>
                  <th className="px-4 py-3">قیمت</th>
                  <th className="px-4 py-3">فروش</th>
                  <th className="px-4 py-3">بازدید</th>
                  <th className="px-4 py-3">موجودی</th>
                  <th className="px-4 py-3">ویژه</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-plum-100 text-[12.5px]">
                {productRows.map((product) => (
                  <tr key={product.id} className="transition hover:bg-cream-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Image
                          src={product.image}
                          alt={product.name}
                          width={100}
                          height={100}
                          className="size-11 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/product/${product.slug}`}
                            className="line-clamp-1 font-bold text-plum-900 hover:text-brand-700"
                          >
                            {product.name}
                          </Link>
                          <p className="text-[11px] text-plum-400">{product.categorySlug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-plum-600">{product.brand}</td>
                    <td className="px-4 py-3 font-bold text-plum-900">
                      {formatPrice(product.price)}
                      <span className="ms-1 text-[10px] font-semibold text-plum-400">تومان</span>
                    </td>
                    <td className="px-4 py-3 text-plum-600">{formatNumber(product.sold)}</td>
                    <td className="px-4 py-3 text-plum-600">{formatNumber(product.views)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <input
                          value={stockDraft[product.id] ?? String(product.stock)}
                          onChange={(event) =>
                            setStockDraft((prev) => ({
                              ...prev,
                              [product.id]: event.target.value.replace(/[^\d]/g, ""),
                            }))
                          }
                          inputMode="numeric"
                          className="field h-9 w-20 rounded-lg text-center text-[12px]"
                        />
                        <button
                          type="button"
                          disabled={busyId === `product-${product.id}`}
                          onClick={() => saveProduct(product.id)}
                          className="btn btn-ghost h-9 px-3 text-[11.5px]"
                        >
                          ذخیره
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(product)}
                        disabled={busyId === `product-${product.id}`}
                        className={`btn h-9 px-3 text-[11.5px] ${
                          product.isFeatured
                            ? "bg-brand-600 text-white"
                            : "border border-plum-200 bg-white text-plum-500"
                        }`}
                      >
                        {product.isFeatured ? (
                          <>
                            <SparkleIcon className="size-3.5" />
                            ویژه
                          </>
                        ) : (
                          "عادی"
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "messages" && (
        <div className="animate-fade-in mt-6 space-y-4">
          {messages.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-[13.5px] font-bold text-plum-700">پیامی دریافت نشده است</p>
              <p className="mt-1 text-[12.5px] text-plum-500">
                پیام‌های فرم تماس با ما در این بخش نمایش داده می‌شوند.
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <article key={message.id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-brand-50 text-[13px] font-black text-brand-700">
                      {message.name.slice(0, 1)}
                    </span>
                    <div>
                      <p className="text-[13px] font-extrabold text-plum-900">{message.name}</p>
                      <p className="text-[11.5px] text-plum-400">
                        {message.phone ?? message.email ?? "بدون اطلاعات تماس"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {message.subject && (
                      <span className="chip bg-plum-100 text-plum-700">{message.subject}</span>
                    )}
                    <span className="text-[11px] text-plum-400">
                      {gregorianToJalali(new Date(message.createdAt))}
                    </span>
                  </div>
                </div>
                <p className="mt-4 text-[12.5px] leading-7 text-plum-600">{message.body}</p>
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}
