import Link from "next/link";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  faDigits,
  formatDateTime,
  formatNumber,
  formatToman,
} from "@/lib/format";
import { getAdminStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();
  const maxCategory = Math.max(1, ...stats.salesByCategory.map((row) => row.total));

  const cards = [
    {
      label: "فروش کل",
      value: formatToman(stats.revenue),
      hint: "مجموع سفارش‌های ثبت‌شده",
      icon: "💰",
      tone: "from-brand-500 to-brand-700",
    },
    {
      label: "سفارش‌ها",
      value: `${faDigits(stats.orderCount)} سفارش`,
      hint: `${faDigits(stats.pending)} سفارش در انتظار اقدام`,
      icon: "🧾",
      tone: "from-sky-500 to-sky-700",
    },
    {
      label: "محصولات",
      value: `${faDigits(stats.productCount)} محصول`,
      hint: `${faDigits(stats.lowStock)} محصول با موجودی کم`,
      icon: "📦",
      tone: "from-emerald-500 to-emerald-700",
    },
    {
      label: "ارزش موجودی انبار",
      value: formatToman(stats.inventoryValue),
      hint: "بر اساس قیمت فروش فعلی",
      icon: "🏷️",
      tone: "from-amber-500 to-amber-600",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-ink-900">نمای کلی فروشگاه</h1>
        <div className="flex gap-2">
          <Link
            href="/admin/products/new"
            className="rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
          >
            ➕ افزودن محصول
          </Link>
          <Link
            href="/admin/orders"
            className="rounded-xl border border-ink-100 bg-white px-4 py-2.5 text-xs font-bold text-ink-700 transition hover:border-brand-400"
          >
            مدیریت سفارش‌ها
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-3xl border border-ink-100 bg-white p-5">
            <div className="flex items-center justify-between">
              <span
                className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${card.tone} text-lg text-white`}
              >
                {card.icon}
              </span>
              <span className="text-[11px] font-semibold text-ink-600/50">{card.label}</span>
            </div>
            <p className="mt-4 text-lg font-extrabold text-ink-900">{card.value}</p>
            <p className="mt-1 text-[11px] text-ink-600/50">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className="overflow-hidden rounded-3xl border border-ink-100 bg-white">
          <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
            <h2 className="text-sm font-extrabold text-ink-900">آخرین سفارش‌ها</h2>
            <Link href="/admin/orders" className="text-[11px] font-semibold text-brand-600">
              همه سفارش‌ها →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-right text-xs">
              <thead className="bg-ink-50 text-[11px] text-ink-600/60">
                <tr>
                  <th className="px-4 py-3 font-semibold">کد</th>
                  <th className="px-4 py-3 font-semibold">مشتری</th>
                  <th className="px-4 py-3 font-semibold">مبلغ</th>
                  <th className="px-4 py-3 font-semibold">وضعیت</th>
                  <th className="px-4 py-3 font-semibold">تاریخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {stats.recentOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-ink-50/60">
                    <td className="px-4 py-3 font-bold text-ink-900">
                      <Link href={`/admin/orders/${order.id}`} className="hover:text-brand-600">
                        {order.code}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-ink-700">{order.customerName}</td>
                    <td className="px-4 py-3 font-semibold text-ink-900">
                      {formatToman(order.total)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                          ORDER_STATUS_STYLES[order.status] ?? "bg-ink-50 text-ink-700"
                        }`}
                      >
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-ink-600/60">
                      {formatDateTime(order.createdAt)}
                    </td>
                  </tr>
                ))}
                {stats.recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-ink-600/50">
                      هنوز سفارشی ثبت نشده است.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-5">
          <section className="rounded-3xl border border-ink-100 bg-white p-5">
            <h2 className="text-sm font-extrabold text-ink-900">فروش به تفکیک دسته‌بندی</h2>
            <ul className="mt-4 space-y-4">
              {stats.salesByCategory.map((row) => (
                <li key={row.name}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-ink-700">{row.name}</span>
                    <span className="text-ink-600/60">{formatNumber(row.total)} تومان</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-brand-500 to-brand-400"
                      style={{ width: `${Math.max(4, (row.total / maxCategory) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl border border-ink-100 bg-white p-5">
            <h2 className="text-sm font-extrabold text-ink-900">پرفروش‌ترین محصولات</h2>
            <ul className="mt-4 space-y-3">
              {stats.topProducts.map((product, index) => (
                <li key={product.slug} className="flex items-center gap-3 text-xs">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-ink-50 text-[11px] font-bold text-ink-700">
                    {faDigits(index + 1)}
                  </span>
                  <Link
                    href={`/products/${product.slug}`}
                    className="line-clamp-1 flex-1 font-semibold text-ink-900 hover:text-brand-600"
                  >
                    {product.name}
                  </Link>
                  <span className="shrink-0 rounded-lg bg-brand-50 px-2 py-1 text-[10px] font-bold text-brand-700">
                    {faDigits(product.sold)} فروش
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
