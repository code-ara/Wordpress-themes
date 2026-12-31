import Link from "next/link";
import { getOrderByCode, getOrders } from "@/lib/data";
import { formatDateTime, formatToman, toFaDigits } from "@/lib/format";
import { statusColor } from "@/lib/pricing";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function OrderLookupPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const code = (Array.isArray(params.code) ? params.code[0] : params.code)?.trim() ?? "";
  const result = code ? await getOrderByCode(code) : null;
  const recent = await getOrders(5);

  return (
    <div className="container-shop py-10">
      <h1 className="section-title">پیگیری سفارش</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="card p-6">
          <p className="mb-4 text-sm text-ink-soft">
            کد پیگیری سفارش خود را که در صفحه‌ی پایان خرید نمایش داده شد (مثلاً NG-XXXX) وارد کنید.
          </p>
          <form action="/order/lookup" method="get" className="flex flex-wrap gap-2">
            <input
              name="code"
              defaultValue={code}
              dir="ltr"
              placeholder="NG-XXXX"
              className="form-input max-w-xs"
            />
            <button type="submit" className="btn btn-gold">
              پیگیری
            </button>
          </form>

          {code && !result ? (
            <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700">
              سفارشی با کد «{code}» پیدا نشد. کد را بررسی کنید یا با پشتیبانی تماس بگیرید.
            </div>
          ) : null}

          {result ? (
            <div className="mt-6 rounded-xl border border-cream-dark p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[12px] text-ink-soft/70">کد سفارش</div>
                  <div className="text-lg font-black text-ink">{result.order.code}</div>
                </div>
                <span className={`badge border ${statusColor(result.order.status)}`}>
                  {result.order.status}
                </span>
              </div>
              <ul className="mt-4 space-y-2 text-[13px]">
                <li className="flex items-center justify-between">
                  <span className="text-ink-soft">ثبت‌شده در</span>
                  <span className="font-bold">{formatDateTime(result.order.createdAt)}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-ink-soft">تعداد اقلام</span>
                  <span className="font-bold">{toFaDigits(result.order.itemsCount)} عدد</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-ink-soft">مبلغ کل</span>
                  <span className="font-black text-gold-700">{formatToman(result.order.total)} تومان</span>
                </li>
              </ul>
              <Link href={`/order/${result.order.code}`} className="btn btn-gold mt-5">
                مشاهده‌ی جزئیات سفارش
              </Link>
            </div>
          ) : null}
        </div>

        <aside className="widget">
          <div className="widget-title">📋 آخرین سفارش‌های فروشگاه</div>
          {recent.length === 0 ? (
            <p className="text-[13px] text-ink-soft/80">هنوز سفارشی ثبت نشده است.</p>
          ) : (
            <ul className="divide-y divide-cream-dark text-[12px]">
              {recent.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-2 py-3">
                  <Link href={`/order/${order.code}`} className="font-bold text-ink hover:text-gold-600">
                    {order.code}
                  </Link>
                  <span className="text-ink-soft/70">{formatToman(order.total)} ت</span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
