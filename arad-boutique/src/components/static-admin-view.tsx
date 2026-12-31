"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Banknote,
  Clock,
  Copy,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Package,
  ShoppingCart,
  Store,
  Ticket,
  TriangleAlert,
} from "lucide-react";
import { ORDER_STATUSES, ORDER_STATUS_KEYS, PAID_STATUSES, paymentLabel } from "@/lib/constants";
import { formatDate, formatNumber, formatPrice, orderNumber, toFaDigits } from "@/lib/format";
import { STATIC_COUPONS, STATIC_POSTS, STATIC_PRODUCTS } from "@/lib/static-catalog";
import { loadStaticOrders, updateStaticOrderStatus, type StoredOrder } from "@/lib/static-orders";
import { StatusBadge } from "./ui";
import { useStore } from "./store-context";

type Tab = "dashboard" | "products" | "orders" | "coupons" | "posts";

const DAY = 86_400_000;

export function StaticAdminView() {
  const { notify } = useStore();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [orders, setOrders] = useState<StoredOrder[]>(() => loadStaticOrders());
  const [orderStatusFilter, setOrderStatusFilter] = useState("");

  const changeStatus = (orderNum: string, nextStatus: string) => {
    if (updateStaticOrderStatus(orderNum, nextStatus)) {
      setOrders(loadStaticOrders());
      notify(`وضعیت سفارش #${toFaDigits(orderNum)} به «${ORDER_STATUSES[nextStatus]?.label ?? nextStatus}» تغییر یافت.`);
    }
  };

  const stats = useMemo(() => {
    const paidOrders = orders.filter((o) => PAID_STATUSES.includes(o.order.status));
    const revenue = paidOrders.reduce((s, o) => s + o.order.total, 0);
    const processing = orders.filter((o) => o.order.status === "processing").length;
    const outOfStock = STATIC_PRODUCTS.filter((p) => p.stock === 0).length;
    const lowStock = STATIC_PRODUCTS.filter((p) => p.stock <= 5).sort((a, b) => a.stock - b.stock);
    return {
      revenue,
      totalOrders: orders.length,
      paidCount: paidOrders.length,
      processing,
      productsCount: STATIC_PRODUCTS.length,
      outOfStock,
      lowStock,
    };
  }, [orders]);

  const days = useMemo(() => {
    const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" });
    const dayLabel = new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran", weekday: "short" });
    const arr = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * DAY);
      return { key: dayKey.format(d), label: dayLabel.format(d), total: 0, count: 0 };
    });
    for (const entry of orders) {
      if (!PAID_STATUSES.includes(entry.order.status)) continue;
      const day = arr.find((d) => d.key === dayKey.format(entry.order.createdAt));
      if (day) {
        day.total += entry.order.total;
        day.count += 1;
      }
    }
    return arr;
  }, [orders]);

  const maxDay = Math.max(1, ...days.map((d) => d.total));
  const filteredOrders = orderStatusFilter
    ? orders.filter((o) => o.order.status === orderStatusFilter)
    : orders;

  const navItems: { id: Tab; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: "dashboard", label: "پیشخوان", icon: LayoutDashboard },
    { id: "orders", label: "سفارش‌ها", icon: ShoppingCart, badge: stats.processing },
    { id: "products", label: "محصولات", icon: Package },
    { id: "coupons", label: "کدهای تخفیف", icon: Ticket },
    { id: "posts", label: "نوشته‌ها", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-[#f0f0f1] text-[#3c434a]">
      <div className="sticky top-0 z-40 flex h-9 items-center justify-between bg-[#1d2327] px-4 text-xs text-[#f0f0f1]">
        <div className="flex items-center gap-4">
          <span className="font-serif text-sm font-bold tracking-widest">ARAD WP-ADMIN</span>
          <Link href="/" className="flex items-center gap-1.5 hover:text-[#72aee6]">
            <Store size={14} />
            بازگشت به ویترین فروشگاه
          </Link>
        </div>
        <span className="hidden text-[#c3c4c7] sm:inline">نسخه نمایشی پیشخوان وردپرس (GitHub Pages)</span>
      </div>

      <div className="grid min-h-[calc(100vh-36px)] md:grid-cols-[210px_1fr]">
        <aside className="bg-[#1d2327] p-2 md:p-0">
          <ul className="flex gap-1 overflow-x-auto md:block md:pt-3">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <li key={item.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm transition ${
                      active ? "bg-[#2271b1] font-semibold text-white" : "text-[#f0f0f1] hover:bg-[#2c3338] hover:text-[#72aee6]"
                    }`}
                  >
                    <item.icon size={17} />
                    <span>{item.label}</span>
                    {item.badge ? (
                      <span className="ms-auto rounded-full bg-[#d63638] px-1.5 text-[11px] text-white">
                        {toFaDigits(item.badge)}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <main className="p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="wp-h1">{navItems.find((n) => n.id === tab)?.label}</h1>
            <Link href="/shop/" className="wp-btn">
              <ArrowRight size={14} />
              مشاهده فروشگاه زنده
            </Link>
          </div>

          {tab === "dashboard" && (
            <div className="space-y-5">
              <div className="wp-box border-s-4 border-s-[#2271b1] p-4">
                <h2 className="text-base font-bold text-[#1d2327]">به پیشخوان نمایشی قالب وردپرس بوتیک آراد خوش آمدید!</h2>
                <p className="mt-1.5 text-[13px] leading-6 text-[#50575e]">
                  این صفحه نمای تعاملی پیشخوان وردپرس/ووکامرس روی GitHub Pages است (سفارش‌هایی که در فروشگاه ثبت می‌کنید اینجا هم دیده می‌شوند).
                  فایل‌های واقعی قالب وردپرس (<code>style.css</code>، <code>functions.php</code>، <code>front-page.php</code>، <code>woocommerce.php</code>) در{" "}
                  <a
                    href="https://github.com/code-ara/Wordpress-themes/tree/main/arad-boutique"
                    target="_blank"
                    rel="noreferrer"
                    className="wp-link font-semibold"
                  >
                    پوشه مخزن گیت‌هاب
                  </a>{" "}
                  آماده نصب روی وردپرس هستند.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { label: "فروش کل", value: formatPrice(stats.revenue), icon: Banknote, color: "#2271b1" },
                  { label: "کل سفارش‌ها", value: toFaDigits(stats.totalOrders), icon: ShoppingCart, color: "#00a32a" },
                  { label: "در حال انجام", value: toFaDigits(stats.processing), icon: Clock, color: "#dba617" },
                  { label: "محصولات کاتالوگ", value: toFaDigits(stats.productsCount), icon: Package, color: "#8c5cd6" },
                ].map((c) => (
                  <div key={c.label} className="wp-box flex items-center gap-3 p-4">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: c.color }}
                    >
                      <c.icon size={19} />
                    </span>
                    <span>
                      <span className="block text-xs text-[#646970]">{c.label}</span>
                      <span className="block text-[15px] font-bold text-[#1d2327]">{c.value}</span>
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
                <section className="wp-box">
                  <h2 className="wp-box-title">وضعیت فروش — ۷ روز اخیر</h2>
                  <div className="flex h-56 items-end gap-3 p-5">
                    {days.map((d) => (
                      <div key={d.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                        <span className="text-[11px] text-[#646970]">
                          {d.total ? `${formatNumber(d.total / 1000)} هزار` : "۰"}
                        </span>
                        <div
                          className="w-full max-w-12 rounded-t bg-[#2271b1] transition group-hover:bg-[#135e96]"
                          style={{ height: `${Math.max(4, (d.total / maxDay) * 100)}%` }}
                        />
                        <span className="text-xs text-[#50575e]">{d.label}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="wp-box">
                  <h2 className="wp-box-title flex items-center gap-2">
                    <TriangleAlert size={16} className="text-[#dba617]" />
                    هشدار موجودی انبار
                  </h2>
                  <ul className="divide-y divide-[#f0f0f1]">
                    {stats.lowStock.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-[13px]">
                        <Link href={`/product/${p.slug}/`} className="wp-link truncate">
                          {p.name}
                        </Link>
                        <span className={`shrink-0 text-xs font-semibold ${p.stock === 0 ? "text-[#d63638]" : "text-[#dba617]"}`}>
                          {p.stock === 0 ? "ناموجود" : `${toFaDigits(p.stock)} عدد`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          )}

          {tab === "orders" && (
            <div>
              <div className="mb-3 flex flex-wrap gap-1 text-[13px]">
                <button
                  type="button"
                  onClick={() => setOrderStatusFilter("")}
                  className={`px-2 py-1 ${!orderStatusFilter ? "font-bold text-[#1d2327]" : "wp-link"}`}
                >
                  همه ({toFaDigits(orders.length)})
                </button>
                {ORDER_STATUS_KEYS.map((k) => {
                  const cnt = orders.filter((o) => o.order.status === k).length;
                  if (!cnt) return null;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setOrderStatusFilter(k)}
                      className={`px-2 py-1 ${orderStatusFilter === k ? "font-bold text-[#1d2327]" : "wp-link"}`}
                    >
                      | {ORDER_STATUSES[k].label} ({toFaDigits(cnt)})
                    </button>
                  );
                })}
              </div>
              <div className="overflow-x-auto">
                <table className="wp-table">
                  <thead>
                    <tr>
                      <th>سفارش</th>
                      <th>مشتری</th>
                      <th>تاریخ</th>
                      <th>پرداخت</th>
                      <th>مجموع</th>
                      <th>تغییر وضعیت</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(({ order }) => {
                      const num = orderNumber(order.id);
                      const st = ORDER_STATUSES[order.status];
                      return (
                        <tr key={order.id}>
                          <td className="font-bold">#{toFaDigits(num)}</td>
                          <td>
                            <div className="font-semibold text-[#1d2327]">{order.customerName}</div>
                            <div className="text-xs text-[#646970]">
                              {order.city} — <span dir="ltr">{toFaDigits(order.phone)}</span>
                            </div>
                          </td>
                          <td className="whitespace-nowrap text-[#50575e]">{formatDate(order.createdAt, true)}</td>
                          <td>{paymentLabel(order.paymentMethod)}</td>
                          <td className="whitespace-nowrap font-semibold">{formatPrice(order.total)}</td>
                          <td>
                            <div className="flex items-center gap-2">
                              {st && <StatusBadge label={st.label} className={st.className} />}
                              <select
                                value={order.status}
                                onChange={(e) => changeStatus(num, e.target.value)}
                                className="wp-input w-auto text-xs"
                                aria-label="تغییر وضعیت سفارش"
                              >
                                {ORDER_STATUS_KEYS.map((k) => (
                                  <option key={k} value={k}>
                                    {ORDER_STATUSES[k].label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "products" && (
            <div className="overflow-x-auto">
              <table className="wp-table">
                <thead>
                  <tr>
                    <th className="w-14" />
                    <th>نام محصول</th>
                    <th>شناسه</th>
                    <th>موجودی</th>
                    <th>قیمت (تومان)</th>
                    <th>دسته</th>
                    <th>فروش</th>
                  </tr>
                </thead>
                <tbody>
                  {STATIC_PRODUCTS.map((p) => (
                    <tr key={p.id}>
                      <td>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.images[0]} alt="" className="h-12 w-10 rounded-sm object-cover" />
                      </td>
                      <td>
                        <Link href={`/product/${p.slug}/`} className="wp-link font-semibold">
                          {p.name}
                        </Link>
                      </td>
                      <td dir="ltr" className="text-right text-[#50575e]">{p.sku}</td>
                      <td>
                        {p.stock > 0 ? (
                          <span className="font-semibold text-[#2271b1]">{toFaDigits(p.stock)} عدد</span>
                        ) : (
                          <span className="font-semibold text-[#d63638]">ناموجود</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap">
                        {p.salePrice ? (
                          <>
                            <del className="text-[#a7aaad]">{formatNumber(p.price)}</del>{" "}
                            <b>{formatNumber(p.salePrice)}</b>
                          </>
                        ) : (
                          formatNumber(p.price)
                        )}
                      </td>
                      <td>{p.categoryName}</td>
                      <td>{toFaDigits(p.salesCount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "coupons" && (
            <div className="overflow-x-auto">
              <table className="wp-table">
                <thead>
                  <tr>
                    <th>کد تخفیف</th>
                    <th>مقدار</th>
                    <th>حداقل سفارش</th>
                    <th>توضیحات</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {STATIC_COUPONS.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <span dir="ltr" className="rounded border border-dashed border-[#8c8f94] bg-[#f6f7f7] px-2 py-0.5 font-mono font-bold">
                          {c.code}
                        </span>
                      </td>
                      <td>{c.type === "percent" ? `${toFaDigits(c.amount)}٪` : formatPrice(c.amount)}</td>
                      <td>{c.minTotal ? formatPrice(c.minTotal) : "بدون حداقل"}</td>
                      <td>{c.description}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(c.code);
                            notify(`کد تخفیف ${c.code} کپی شد.`);
                          }}
                          className="wp-btn text-xs"
                        >
                          <Copy size={12} /> کپی کد
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "posts" && (
            <div className="overflow-x-auto">
              <table className="wp-table">
                <thead>
                  <tr>
                    <th>عنوان نوشته</th>
                    <th>نویسنده</th>
                    <th>تاریخ</th>
                    <th>لینک</th>
                  </tr>
                </thead>
                <tbody>
                  {STATIC_POSTS.map((post) => (
                    <tr key={post.id}>
                      <td className="font-semibold text-[#1d2327]">{post.title}</td>
                      <td>{post.author}</td>
                      <td>{formatDate(post.createdAt)}</td>
                      <td>
                        <Link href={`/blog/${post.slug}/`} className="wp-link">
                          مشاهده نوشته ↗
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
