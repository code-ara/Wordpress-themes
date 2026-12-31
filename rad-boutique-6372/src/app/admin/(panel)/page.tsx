import Link from "next/link";
import { EmptyState, PageHead, StatusBadge } from "@/components/admin/ui";
import { getDashboard } from "@/lib/admin-data";
import { formatDateTime, formatNumber, formatPrice, toFa } from "@/lib/format";

export const dynamic = "force-dynamic";

const weekday = new Intl.DateTimeFormat("fa-IR", { weekday: "short", timeZone: "Asia/Tehran" });

export default async function AdminDashboard() {
  const d = await getDashboard();
  const maxRevenue = Math.max(1, ...d.chart.map((c) => c.revenue));
  const weekTotal = d.chart.reduce((n, c) => n + c.revenue, 0);

  const stats = [
    { label: "فروش امروز", value: formatNumber(d.today), unit: "تومان", href: "/admin/orders" },
    {
      label: "فروش ۳۰ روز اخیر",
      value: formatNumber(d.month),
      unit: `تومان · ${toFa(d.monthCount)} سفارش`,
      href: "/admin/orders",
    },
    {
      label: "سفارش در انتظار تأیید",
      value: toFa(d.pending),
      unit: d.pending > 0 ? "نیاز به بررسی" : "همه بررسی شده‌اند",
      href: "/admin/orders?status=pending",
      alert: d.pending > 0,
    },
    {
      label: "محصول فعال",
      value: toFa(d.activeProducts),
      unit: `از ${toFa(d.totalProducts)} محصول`,
      href: "/admin/products",
    },
  ];

  return (
    <>
      <PageHead title="پیشخوان" sub="نمای کلی فروشگاه در یک نگاه." />

      <div className="mt-7 grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group bg-white p-5 transition-colors hover:bg-chalk">
            <span className="flex items-center gap-2 text-[13px] text-muted">
              {s.alert && <span className="h-2 w-2 rounded-full bg-tape-deep" aria-hidden="true" />}
              {s.label}
            </span>
            <span className="mt-2 block text-[28px] leading-tight font-bold">{s.value}</span>
            <span className="mt-1 block text-[13px] text-muted">{s.unit}</span>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-8 xl:grid-cols-12">
        <section className="border border-line bg-white p-5 xl:col-span-7" aria-labelledby="chart-title">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="chart-title" className="font-semibold">
              فروش ۷ روز اخیر
            </h2>
            <p className="text-sm text-muted">{formatPrice(weekTotal)}</p>
          </div>
          {weekTotal === 0 ? (
            <p className="mt-6 pb-4 text-sm leading-7 text-muted">
              در این هفته هنوز سفارشی ثبت نشده است. با اولین سفارش، نمودار فروش روزانه اینجا دیده می‌شود.
            </p>
          ) : (
            <ol className="mt-6 flex h-48 items-end gap-2 sm:gap-4">
              {d.chart.map((c) => {
                const height = Math.max(c.revenue > 0 ? 6 : 1.5, (c.revenue / maxRevenue) * 100);
                return (
                  <li key={c.day} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
                    <span className="mb-1 truncate text-[11px] text-muted">
                      {c.revenue > 0 ? `${formatNumber(Math.round(c.revenue / 1_000_000))} م` : ""}
                    </span>
                    <span
                      className={c.revenue > 0 ? "block bg-tape" : "block bg-line"}
                      style={{ height: `${height}%` }}
                      title={`${formatPrice(c.revenue)} · ${toFa(c.orders)} سفارش`}
                    />
                    <span className="mt-2 text-xs text-graphite">
                      {weekday.format(new Date(`${c.day}T12:00:00+03:30`))}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
          {weekTotal > 0 && <p className="mt-3 text-xs text-muted">اعداد بالای ستون‌ها به میلیون تومان است.</p>}
        </section>

        <section className="border border-line bg-white p-5 xl:col-span-5" aria-labelledby="stock-title">
          <div className="flex items-baseline justify-between">
            <h2 id="stock-title" className="font-semibold">
              موجودی رو به اتمام
            </h2>
            <Link href="/admin/products" className="text-sm underline underline-offset-4 hover:text-tape-deep">
              همهٔ محصولات
            </Link>
          </div>
          {d.lowStock.length === 0 ? (
            <p className="mt-6 text-sm leading-7 text-muted">از همهٔ محصولات فعال بیشتر از ۳ عدد در انبار هست.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line/70">
              {d.lowStock.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="flex items-center justify-between gap-3 py-2.5 text-[15px] hover:text-tape-deep"
                  >
                    <span className="truncate">{p.name}</span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.stock === 0 ? "bg-wine/10 text-wine" : "bg-tape/35 text-ink"
                      }`}
                    >
                      {p.stock === 0 ? "تمام شده" : `${toFa(p.stock)} عدد`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-8" aria-labelledby="recent-title">
        <div className="flex items-baseline justify-between">
          <h2 id="recent-title" className="display text-3xl">
            تازه‌ترین سفارش‌ها
          </h2>
          <Link href="/admin/orders" className="text-sm underline underline-offset-4 hover:text-tape-deep">
            همهٔ سفارش‌ها
          </Link>
        </div>
        {d.recent.length === 0 ? (
          <EmptyState
            title="هنوز سفارشی نرسیده است"
            text="وقتی مشتری از فروشگاه خرید کند، سفارش او با نام، مبلغ و وضعیت اینجا دیده می‌شود."
            action={
              <Link href="/" className="btn btn-outline">
                دیدن فروشگاه
              </Link>
            }
          />
        ) : (
          <div className="mt-4 overflow-x-auto border border-line bg-white">
            <table className="w-full min-w-[640px] text-right text-[15px]">
              <thead>
                <tr className="border-b border-line text-[13px] text-muted">
                  <th scope="col" className="px-4 py-3 font-medium">
                    کد
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    مشتری
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    زمان
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    مبلغ
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    وضعیت
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {d.recent.map((o) => (
                  <tr key={o.id} className="transition-colors hover:bg-chalk">
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${o.id}`} dir="ltr" className="font-semibold underline-offset-4 hover:underline">
                        {o.code}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      {o.customerName}
                      <span className="block text-xs text-muted">
                        {o.city} · {toFa(o.itemCount)} قلم
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-graphite">{formatDateTime(o.createdAt)}</td>
                    <td className="px-4 py-3 font-medium whitespace-nowrap">{formatPrice(o.total)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
