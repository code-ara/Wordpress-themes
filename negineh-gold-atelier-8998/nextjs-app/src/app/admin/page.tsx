import Link from "next/link";
import { RateForm } from "@/components/admin-forms";
import { getDashboardStats, getOrders, getProducts, getRate } from "@/lib/data";
import { formatDateTime, formatToman, formatWeight, toFaDigits } from "@/lib/format";
import { statusColor } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [stats, orders, rate, products] = await Promise.all([
    getDashboardStats(),
    getOrders(6),
    getRate(),
    getProducts({ perPage: 100 }),
  ]);

  const lowStock = products.items.filter((item) => item.stock < 5).slice(0, 6);

  const cards = [
    { label: "سفارش‌های ثبت‌شده", value: toFaDigits(stats.orderCount), icon: "🧾", href: "/admin/orders" },
    { label: "درآمد کل (تومان)", value: formatToman(stats.revenue), icon: "💰", href: "/admin/orders" },
    { label: "وزن طلای فروخته‌شده", value: formatWeight(stats.goldWeight), icon: "⚖️", href: "/admin/orders" },
    { label: "تعداد محصولات", value: toFaDigits(stats.productCount), icon: "💎", href: "/admin/products" },
    { label: "موجودی کم", value: toFaDigits(stats.lowStock), icon: "⚠️", href: "/admin/products" },
    { label: "پیام‌های دریافتی", value: toFaDigits(stats.messageCount), icon: "✉️", href: "/admin/messages" },
    { label: "مقالات مجله", value: toFaDigits(stats.postCount), icon: "📚", href: "/blog" },
    { label: "اعضای خبرنامه", value: toFaDigits(stats.subscriberCount), icon: "📬", href: "/admin/messages" },
  ];

  return (
    <>
      <div className="card p-6">
        <h1 className="text-xl font-black text-ink">پیشخوان مدیریت</h1>
        <p className="mt-1 text-[13px] text-ink-soft/80">
          وضعیت فروشگاه در یک نگاه — آخرین به‌روزرسانی نرخ طلا: {formatDateTime(rate.updatedAt)}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="card p-4 transition hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-2xl">{card.icon}</span>
              <span className="text-[11px] text-ink-soft/60">مشاهده ↗</span>
            </div>
            <div className="mt-3 text-lg font-black text-gold-700">{card.value}</div>
            <div className="mt-1 text-[12px] font-bold text-ink-soft">{card.label}</div>
          </Link>
        ))}
      </div>

      <RateForm
        gram18={rate.gram18}
        coin={rate.coin}
        changePercent={rate.changePercent}
        source={rate.source}
      />

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-cream-dark bg-cream px-5 py-3">
          <h2 className="text-base font-black text-gold-800">آخرین سفارش‌ها</h2>
          <Link href="/admin/orders" className="text-[12px] font-bold link-gold">
            همه سفارش‌ها
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="p-6 text-[13px] text-ink-soft/80">هنوز سفارشی ثبت نشده است.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead className="bg-white text-ink-soft">
                <tr>
                  <th className="p-3 text-right">کد</th>
                  <th className="p-3 text-right">خریدار</th>
                  <th className="p-3 text-center">اقلام</th>
                  <th className="p-3 text-center">وزن</th>
                  <th className="p-3 text-center">مبلغ</th>
                  <th className="p-3 text-center">وضعیت</th>
                  <th className="p-3 text-center">تاریخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-dark">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream/60">
                    <td className="p-3">
                      <Link href={`/order/${order.code}`} className="font-black text-gold-700">
                        {order.code}
                      </Link>
                    </td>
                    <td className="p-3 font-bold">{order.customerName}</td>
                    <td className="p-3 text-center">{toFaDigits(order.itemsCount)}</td>
                    <td className="p-3 text-center">{formatWeight(Number(order.goldWeight))}</td>
                    <td className="p-3 text-center font-bold">{formatToman(order.total)}</td>
                    <td className="p-3 text-center">
                      <span className={`badge border ${statusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-3 text-center text-ink-soft/70">
                      {formatDateTime(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-cream-dark bg-cream px-5 py-3">
          <h2 className="text-base font-black text-gold-800">محصولات با موجودی کم</h2>
        </div>
        <ul className="divide-y divide-cream-dark">
          {lowStock.length === 0 ? (
            <li className="p-6 text-[13px] text-ink-soft/80">موجودی همه محصولات مناسب است.</li>
          ) : (
            lowStock.map((product) => (
              <li key={product.id} className="flex items-center gap-3 p-3">
                <img
                  src={product.images[0] ?? ""}
                  alt={product.title}
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <div className="text-[13px] font-bold">{product.title}</div>
                  <div className="text-[11px] text-ink-soft/70">
                    {toFaDigits(product.karat)} عیار · {formatWeight(Number(product.weight))} ·{" "}
                    {formatToman(product.price)} تومان
                  </div>
                </div>
                <span
                  className={`badge ${
                    product.stock === 0
                      ? "border border-rose-200 bg-rose-100 text-rose-700"
                      : "badge-gold"
                  }`}
                >
                  {product.stock === 0 ? "ناموجود" : `${toFaDigits(product.stock)} عدد`}
                </span>
              </li>
            ))
          )}
        </ul>
      </div>
    </>
  );
}
