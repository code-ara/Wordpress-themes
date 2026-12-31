import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, desc, gte, inArray, lte, sql } from "drizzle-orm";
import { Banknote, Clock, MessageSquare, Package, ShoppingCart, TriangleAlert, Users } from "lucide-react";
import { db } from "@/db";
import { orders, products, reviews, subscribers } from "@/db/schema";
import { StatusBadge } from "@/components/ui";
import { ORDER_STATUSES, PAID_STATUSES } from "@/lib/constants";
import { formatDate, formatNumber, formatPrice, orderNumber, toFaDigits } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "پیشخوان" };

const DAY = 86_400_000;

export default async function DashboardPage() {
  const weekAgo = new Date(Date.now() - 7 * DAY);
  const [[orderStats], [productStats], [reviewStats], [subStats], recentOrders, lowStock, weekOrders, topProducts] =
    await Promise.all([
      db
        .select({
          revenue: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} in ('processing','on-hold','shipped','completed')), 0)::float8`,
          total: sql<number>`count(*)::int`,
          processing: sql<number>`(count(*) filter (where ${orders.status} = 'processing'))::int`,
          onHold: sql<number>`(count(*) filter (where ${orders.status} = 'on-hold'))::int`,
          paid: sql<number>`(count(*) filter (where ${orders.status} in ('processing','on-hold','shipped','completed')))::int`,
        })
        .from(orders),
      db
        .select({
          total: sql<number>`count(*)::int`,
          outOfStock: sql<number>`(count(*) filter (where ${products.stock} = 0))::int`,
          low: sql<number>`(count(*) filter (where ${products.stock} > 0 and ${products.stock} <= 5))::int`,
        })
        .from(products),
      db
        .select({
          total: sql<number>`count(*)::int`,
          pending: sql<number>`(count(*) filter (where ${reviews.approved} = false))::int`,
        })
        .from(reviews),
      db.select({ n: sql<number>`count(*)::int` }).from(subscribers),
      db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6),
      db
        .select({ id: products.id, name: products.name, stock: products.stock, sku: products.sku })
        .from(products)
        .where(lte(products.stock, 5))
        .orderBy(asc(products.stock))
        .limit(6),
      db
        .select({ total: orders.total, createdAt: orders.createdAt })
        .from(orders)
        .where(and(gte(orders.createdAt, weekAgo), inArray(orders.status, PAID_STATUSES))),
      db
        .select({ id: products.id, name: products.name, salesCount: products.salesCount, images: products.images })
        .from(products)
        .orderBy(desc(products.salesCount))
        .limit(5),
    ]);

  const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" });
  const dayLabel = new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran", weekday: "short" });
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * DAY);
    return { key: dayKey.format(d), label: dayLabel.format(d), total: 0, count: 0 };
  });
  for (const o of weekOrders) {
    const day = days.find((d) => d.key === dayKey.format(o.createdAt));
    if (day) {
      day.total += o.total;
      day.count += 1;
    }
  }
  const max = Math.max(1, ...days.map((d) => d.total));
  const weekTotal = days.reduce((s, d) => s + d.total, 0);

  const cards = [
    { label: "فروش کل", value: formatPrice(orderStats.revenue), icon: Banknote, color: "#2271b1", href: "/admin/orders" },
    { label: "کل سفارش‌ها", value: toFaDigits(orderStats.total), icon: ShoppingCart, color: "#00a32a", href: "/admin/orders" },
    {
      label: "در حال انجام",
      value: toFaDigits(orderStats.processing),
      icon: Clock,
      color: "#dba617",
      href: "/admin/orders?status=processing",
    },
    { label: "محصولات", value: toFaDigits(productStats.total), icon: Package, color: "#8c5cd6", href: "/admin/products" },
    {
      label: "دیدگاه در انتظار",
      value: toFaDigits(reviewStats.pending),
      icon: MessageSquare,
      color: "#d63638",
      href: "/admin/reviews?status=pending",
    },
    { label: "مشترکان خبرنامه", value: toFaDigits(subStats.n), icon: Users, color: "#135e96", href: "/admin/customers" },
  ];

  return (
    <div>
      <h1 className="wp-h1 mb-5">پیشخوان</h1>

      <div className="wp-box mb-5 flex flex-wrap items-center justify-between gap-3 border-s-4 border-s-[#2271b1] p-4">
        <div>
          <h2 className="text-[17px] font-semibold text-[#1d2327]">به پیشخوان فروشگاه آراد خوش آمدید!</h2>
          <p className="mt-1 text-[13px] text-[#50575e]">
            از اینجا می‌توانید محصولات، سفارش‌ها، کدهای تخفیف و دیدگاه‌های مشتریان را مدیریت کنید.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products/new" className="wp-btn wp-btn-primary">
            افزودن محصول جدید
          </Link>
          <Link href="/admin/orders?status=processing" className="wp-btn">
            سفارش‌های در حال انجام
          </Link>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="wp-box flex items-center gap-3 p-4 transition hover:border-[#2271b1]">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: c.color }}
            >
              <c.icon size={19} />
            </span>
            <span className="min-w-0">
              <span className="block text-[12px] text-[#646970]">{c.label}</span>
              <span className="block truncate text-[15px] font-bold text-[#1d2327]">{c.value}</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <section className="wp-box">
            <h2 className="wp-box-title flex items-center justify-between">
              <span>وضعیت فروش — ۷ روز اخیر</span>
              <span className="text-[13px] font-normal text-[#646970]">مجموع: {formatPrice(weekTotal)}</span>
            </h2>
            <div className="flex h-60 items-end gap-3 p-5">
              {days.map((d) => (
                <div key={d.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-[11px] text-[#646970] opacity-0 transition group-hover:opacity-100">
                    {d.total ? formatNumber(d.total / 1000) + " هزار" : "۰"}
                  </span>
                  <div
                    className="w-full max-w-12 rounded-t bg-[#2271b1] transition group-hover:bg-[#135e96]"
                    style={{ height: `${Math.max(2, (d.total / max) * 100)}%` }}
                    title={`${d.label}: ${formatPrice(d.total)} — ${toFaDigits(d.count)} سفارش`}
                  />
                  <span className="text-[12px] text-[#50575e]">{d.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="wp-box">
            <h2 className="wp-box-title flex items-center justify-between">
              <span>آخرین سفارش‌ها</span>
              <Link href="/admin/orders" className="wp-link text-[13px] font-normal">
                مشاهده همه
              </Link>
            </h2>
            <div className="overflow-x-auto">
              <table className="wp-table border-0 shadow-none">
                <thead>
                  <tr>
                    <th>سفارش</th>
                    <th>تاریخ</th>
                    <th>وضعیت</th>
                    <th>مجموع</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((o) => {
                    const st = ORDER_STATUSES[o.status];
                    return (
                      <tr key={o.id}>
                        <td>
                          <Link href={`/admin/orders/${o.id}`} className="wp-link font-semibold">
                            #{toFaDigits(orderNumber(o.id))} {o.customerName}
                          </Link>
                        </td>
                        <td className="text-[#646970]">{formatDate(o.createdAt)}</td>
                        <td>{st && <StatusBadge label={st.label} className={st.className} />}</td>
                        <td>{formatPrice(o.total)}</td>
                      </tr>
                    );
                  })}
                  {recentOrders.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center text-[#646970]">
                        هنوز سفارشی ثبت نشده است.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="wp-box">
            <h2 className="wp-box-title">در یک نگاه</h2>
            <ul className="grid grid-cols-2 gap-3 p-4 text-[13px]">
              <li className="text-[#2271b1]">{toFaDigits(orderStats.paid)} سفارش پرداخت‌شده</li>
              <li className="text-[#2271b1]">{toFaDigits(orderStats.onHold)} سفارش در انتظار بررسی</li>
              <li className="text-[#2271b1]">{toFaDigits(reviewStats.total)} دیدگاه</li>
              <li className="text-[#2271b1]">{toFaDigits(productStats.low)} محصول کم‌موجودی</li>
              <li className="text-[#d63638]">{toFaDigits(productStats.outOfStock)} محصول ناموجود</li>
              <li className="text-[#2271b1]">
                میانگین سبد: {orderStats.paid ? formatPrice(orderStats.revenue / orderStats.paid) : "—"}
              </li>
            </ul>
          </section>

          <section className="wp-box">
            <h2 className="wp-box-title flex items-center gap-2">
              <TriangleAlert size={16} className="text-[#dba617]" />
              هشدار موجودی انبار
            </h2>
            <ul className="divide-y divide-[#f0f0f1]">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <Link href={`/admin/products/${p.id}`} className="wp-link truncate">
                    {p.name}
                  </Link>
                  <span className={`shrink-0 text-[12px] font-semibold ${p.stock === 0 ? "text-[#d63638]" : "text-[#dba617]"}`}>
                    {p.stock === 0 ? "ناموجود" : `${toFaDigits(p.stock)} عدد`}
                  </span>
                </li>
              ))}
              {lowStock.length === 0 && <li className="px-4 py-3 text-[#646970]">موجودی همه محصولات کافی است.</li>}
            </ul>
          </section>

          <section className="wp-box">
            <h2 className="wp-box-title">پرفروش‌ترین محصولات</h2>
            <ul className="divide-y divide-[#f0f0f1]">
              {topProducts.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="w-5 text-center font-bold text-[#646970]">{toFaDigits(i + 1)}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.images[0] ?? "/images/placeholder.svg"} alt="" className="h-10 w-8 rounded-sm object-cover" />
                  <Link href={`/admin/products/${p.id}`} className="wp-link flex-1 truncate">
                    {p.name}
                  </Link>
                  <span className="text-[12px] text-[#646970]">{toFaDigits(p.salesCount)} فروش</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
