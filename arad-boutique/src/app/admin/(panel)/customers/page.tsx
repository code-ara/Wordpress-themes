import type { Metadata } from "next";
import Link from "next/link";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { orders, subscribers } from "@/db/schema";
import { formatDate, formatPrice, toFaDigits } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "مشتریان" };

export default async function AdminCustomersPage() {
  const lastOrder = sql<Date>`max(${orders.createdAt})`;
  const [customers, subs] = await Promise.all([
    db
      .select({
        phone: orders.phone,
        name: sql<string>`max(${orders.customerName})`,
        email: sql<string>`max(${orders.email})`,
        city: sql<string>`max(${orders.city})`,
        ordersCount: sql<number>`count(*)::int`,
        spent: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} in ('processing','on-hold','shipped','completed')), 0)::float8`,
        lastOrder,
      })
      .from(orders)
      .groupBy(orders.phone)
      .orderBy(desc(lastOrder)),
    db.select().from(subscribers).orderBy(desc(subscribers.createdAt)).limit(50),
  ]);

  return (
    <div>
      <h1 className="wp-h1 mb-4">مشتریان</h1>
      <div className="overflow-x-auto">
        <table className="wp-table">
          <thead>
            <tr>
              <th>نام</th>
              <th>موبایل</th>
              <th>ایمیل</th>
              <th>شهر</th>
              <th>سفارش‌ها</th>
              <th>مجموع خرید</th>
              <th>آخرین سفارش</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.phone}>
                <td className="font-semibold text-[#1d2327]">{c.name}</td>
                <td dir="ltr" className="text-right">
                  {toFaDigits(c.phone)}
                </td>
                <td dir="ltr" className="text-right text-[#50575e]">
                  {c.email || "—"}
                </td>
                <td>{c.city}</td>
                <td>
                  <Link href={`/admin/orders?s=${c.phone}`} className="wp-link">
                    {toFaDigits(c.ordersCount)}
                  </Link>
                </td>
                <td className="whitespace-nowrap">{formatPrice(c.spent)}</td>
                <td className="whitespace-nowrap text-[#50575e]">{formatDate(new Date(c.lastOrder))}</td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={7} className="py-6 text-center text-[#646970]">
                  هنوز مشتری‌ای ثبت نشده است.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h2 className="mb-3 mt-8 text-[17px] font-semibold text-[#1d2327]">مشترکان خبرنامه ({toFaDigits(subs.length)})</h2>
      <div className="wp-box divide-y divide-[#f0f0f1]">
        {subs.map((s) => (
          <div key={s.id} className="flex items-center justify-between px-4 py-2.5 text-[13px]">
            <span dir="ltr">{s.email}</span>
            <span className="text-[#646970]">{formatDate(s.createdAt)}</span>
          </div>
        ))}
        {subs.length === 0 && <p className="px-4 py-3 text-[13px] text-[#646970]">هنوز کسی در خبرنامه عضو نشده است.</p>}
      </div>
    </div>
  );
}
