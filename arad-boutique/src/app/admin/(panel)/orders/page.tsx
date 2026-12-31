import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { StatusBadge } from "@/components/ui";
import { ORDER_STATUSES, ORDER_STATUS_KEYS, paymentLabel } from "@/lib/constants";
import { formatDate, formatPrice, normalizePhone, orderNumber, parseOrderNumber, toFaDigits } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "سفارش‌ها" };

const PER_PAGE = 20;
type SP = Record<string, string | string[] | undefined>;

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).trim() : "");
  const status = ORDER_STATUS_KEYS.includes(one("status")) ? one("status") : "";
  const q = one("s");
  const page = Math.max(1, Number(one("paged")) || 1);

  const conds: SQL[] = [];
  if (status) conds.push(eq(orders.status, status));
  if (q) {
    const asId = parseOrderNumber(q);
    const c = or(
      ilike(orders.customerName, `%${q}%`),
      ilike(orders.phone, `%${normalizePhone(q)}%`),
      ilike(orders.city, `%${q}%`),
      asId ? eq(orders.id, asId) : undefined,
    );
    if (c) conds.push(c);
  }
  const where = conds.length ? and(...conds) : undefined;

  const [statusCounts, [{ total }], rows] = await Promise.all([
    db
      .select({ status: orders.status, n: sql<number>`count(*)::int` })
      .from(orders)
      .groupBy(orders.status),
    db.select({ total: sql<number>`count(*)::int` }).from(orders).where(where),
    db
      .select({
        id: orders.id,
        customerName: orders.customerName,
        phone: orders.phone,
        city: orders.city,
        status: orders.status,
        total: orders.total,
        paymentMethod: orders.paymentMethod,
        createdAt: orders.createdAt,
        itemCount: sql<number>`(select coalesce(sum(${orderItems.quantity}), 0)::int from ${orderItems} where ${orderItems.orderId} = ${orders.id})`,
      })
      .from(orders)
      .where(where)
      .orderBy(desc(orders.createdAt))
      .limit(PER_PAGE)
      .offset((page - 1) * PER_PAGE),
  ]);
  const countMap = new Map(statusCounts.map((s) => [s.status, s.n]));
  const all = statusCounts.reduce((s, x) => s + x.n, 0);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const href = (overrides: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ status, s: q, ...overrides })) if (v) params.set(k, String(v));
    const s = params.toString();
    return s ? `/admin/orders?${s}` : "/admin/orders";
  };

  return (
    <div>
      <h1 className="wp-h1 mb-3">سفارش‌ها</h1>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <ul className="wp-subsubsub flex flex-wrap gap-1 text-[13px] text-[#646970]">
          <li>
            <Link href="/admin/orders" className={!status ? "current" : ""}>
              همه ({toFaDigits(all)})
            </Link>
          </li>
          {ORDER_STATUS_KEYS.filter((k) => countMap.get(k)).map((k) => (
            <li key={k}>
              |{" "}
              <Link href={`/admin/orders?status=${k}`} className={status === k ? "current" : ""}>
                {ORDER_STATUSES[k].label} ({toFaDigits(countMap.get(k) ?? 0)})
              </Link>
            </li>
          ))}
        </ul>
        <form method="get" className="flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="s" defaultValue={q} placeholder="شماره سفارش، نام یا موبایل" className="wp-input w-56" />
          <button className="wp-btn">جستجوی سفارش‌ها</button>
        </form>
      </div>

      <div className="overflow-x-auto">
        <table className="wp-table">
          <thead>
            <tr>
              <th>سفارش</th>
              <th>تاریخ</th>
              <th>وضعیت</th>
              <th>اقلام</th>
              <th>روش پرداخت</th>
              <th>مجموع</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => {
              const st = ORDER_STATUSES[o.status];
              return (
                <tr key={o.id}>
                  <td>
                    <Link href={`/admin/orders/${o.id}`} className="wp-link text-[14px] font-semibold">
                      #{toFaDigits(orderNumber(o.id))} {o.customerName}
                    </Link>
                    <div className="mt-0.5 text-[12px] text-[#646970]">
                      {o.city} — <span dir="ltr">{toFaDigits(o.phone)}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap text-[#50575e]">{formatDate(o.createdAt, true)}</td>
                  <td>{st && <StatusBadge label={st.label} className={st.className} />}</td>
                  <td>{toFaDigits(o.itemCount)} کالا</td>
                  <td className="text-[#50575e]">{paymentLabel(o.paymentMethod)}</td>
                  <td className="whitespace-nowrap font-semibold">{formatPrice(o.total)}</td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[#646970]">
                  سفارشی یافت نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between text-[13px] text-[#646970]">
        <span>{toFaDigits(total)} مورد</span>
        {pages > 1 && (
          <div className="flex gap-1">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={href({ paged: n > 1 ? n : undefined })} className={`wp-btn ${n === page ? "wp-btn-primary" : ""}`}>
                {toFaDigits(n)}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
