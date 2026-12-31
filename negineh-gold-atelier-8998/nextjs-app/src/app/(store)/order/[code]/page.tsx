import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderByCode } from "@/lib/data";
import { formatDateTime, formatToman, formatWeight, toFaDigits } from "@/lib/format";
import { statusColor } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const result = await getOrderByCode(decodeURIComponent(code));
  if (!result) notFound();

  const { order, items } = result;
  const paymentLabel: Record<string, string> = {
    online: "پرداخت آنلاین (درگاه بانکی)",
    transfer: "کارت به کارت / حواله‌ی بانکی",
    cod: "پرداخت در محل",
  };

  return (
    <div className="container-shop py-10">
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-l from-emerald-700 to-ink p-8 text-cream">
          <div className="text-4xl">✅</div>
          <h1 className="mt-3 text-2xl font-black">سفارش شما با موفقیت ثبت شد</h1>
          <p className="mt-2 text-sm text-cream/85">
            کد پیگیری سفارش: <b className="text-gold-200">{order.code}</b> — ثبت‌شده در{" "}
            {formatDateTime(order.createdAt)}
          </p>
          <p className="mt-1 text-[13px] text-cream/75">
            جزئیات سفارش و شماره‌ی پیگیری برای شما پیامک می‌شود. برای پیگیری، همین کد را در صفحه‌ی
            «پیگیری سفارش» وارد کنید.
          </p>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_340px]">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className={`badge border ${statusColor(order.status)}`}>{order.status}</span>
              <span className="text-[12px] text-ink-soft/70">
                روش پرداخت: {paymentLabel[order.paymentMethod] ?? order.paymentMethod}
              </span>
            </div>

            <h2 className="mb-3 text-base font-black text-gold-800">اقلام سفارش</h2>
            <div className="overflow-hidden rounded-xl border border-cream-dark">
              <table className="w-full text-[13px]">
                <thead className="bg-cream text-[12px] text-ink-soft">
                  <tr>
                    <th className="p-3 text-right">محصول</th>
                    <th className="p-3 text-center">عیار / وزن</th>
                    <th className="p-3 text-center">تعداد</th>
                    <th className="p-3 text-center">قیمت واحد</th>
                    <th className="p-3 text-center">جمع</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-dark">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img src={item.image} alt={item.title} className="h-12 w-12 rounded-lg object-cover" />
                          <span className="font-bold">{item.title}</span>
                        </div>
                      </td>
                      <td className="p-3 text-center text-ink-soft">
                        {toFaDigits(item.karat)} عیار
                        <br />
                        {formatWeight(Number(item.weight))}
                      </td>
                      <td className="p-3 text-center font-bold">{toFaDigits(item.qty)}</td>
                      <td className="p-3 text-center">{formatToman(item.unitPrice)}</td>
                      <td className="p-3 text-center font-black text-gold-700">
                        {formatToman(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-cream p-4 text-[13px] leading-7">
                <div className="mb-1 font-black text-ink">اطلاعات گیرنده</div>
                <div>{order.customerName}</div>
                <div dir="ltr" className="text-right">
                  {order.phone}
                </div>
                {order.email ? <div dir="ltr">{order.email}</div> : null}
              </div>
              <div className="rounded-xl bg-cream p-4 text-[13px] leading-7">
                <div className="mb-1 font-black text-ink">نشانی ارسال</div>
                <div>
                  {order.province} {order.city ? `— ${order.city}` : ""}
                </div>
                <div>{order.address}</div>
                {order.postalCode ? <div>کد پستی: {toFaDigits(order.postalCode)}</div> : null}
              </div>
            </div>

            {order.note ? (
              <div className="mt-4 rounded-xl border border-dashed border-gold-300 bg-gold-50 p-4 text-[13px] text-gold-800">
                <b>یادداشت خریدار:</b> {order.note}
              </div>
            ) : null}
          </div>

          <aside className="space-y-5">
            <div className="widget">
              <div className="widget-title">جمع‌بندی مالی</div>
              <ul className="space-y-2.5 text-[13px]">
                <li className="flex items-center justify-between">
                  <span className="text-ink-soft">تعداد اقلام</span>
                  <span className="font-bold">{toFaDigits(order.itemsCount)} عدد</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-ink-soft">وزن کل طلا</span>
                  <span className="font-bold">{formatWeight(Number(order.goldWeight))}</span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-ink-soft">جمع کالاها</span>
                  <span className="font-bold">{formatToman(order.subtotal)} ت</span>
                </li>
                {order.discount > 0 ? (
                  <li className="flex items-center justify-between text-emerald-700">
                    <span>تخفیف {order.couponCode ? `(${order.couponCode})` : ""}</span>
                    <span className="font-bold">− {formatToman(order.discount)} ت</span>
                  </li>
                ) : null}
                <li className="flex items-center justify-between">
                  <span className="text-ink-soft">هزینه‌ی ارسال</span>
                  <span className="font-bold">
                    {order.shipping === 0 ? "رایگان" : `${formatToman(order.shipping)} ت`}
                  </span>
                </li>
                <li className="flex items-center justify-between border-t border-dashed border-cream-dark pt-2 text-[15px] font-black text-gold-700">
                  <span>مبلغ کل</span>
                  <span>{formatToman(order.total)} تومان</span>
                </li>
              </ul>
              <Link href="/shop" className="btn btn-gold mt-5 w-full">
                بازگشت به فروشگاه
              </Link>
              <Link href="/order/lookup" className="btn btn-outline mt-2 w-full">
                پیگیری سفارش دیگر
              </Link>
            </div>

            <div className="widget">
              <div className="widget-title">۲۴ ساعت آینده</div>
              <ol className="space-y-3 text-[12px] leading-6 text-ink-soft/90">
                <li>۱. کارشناس فروش برای تایید وزن نهایی تماس می‌گیرد.</li>
                <li>۲. سفارش در بسته‌بندی بیمه‌شده‌ی ضد ضربه قرار می‌گیرد.</li>
                <li>۳. کد رهگیری پست برای شما پیامک می‌شود.</li>
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
