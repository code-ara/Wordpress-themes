import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/ui";
import { ORDER_STATUSES, ORDER_STATUS_KEYS, paymentLabel, shippingLabel } from "@/lib/constants";
import { formatDate, formatPrice, orderNumber, toFaDigits } from "@/lib/format";
import { getOrderWithItems } from "@/lib/orders";
import { updateOrderStatusAction } from "../../../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ویرایش سفارش" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminOrderPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) notFound();
  const data = await getOrderWithItems(orderId);
  if (!data) notFound();
  const { order, items } = data;
  const num = orderNumber(order.id);
  const st = ORDER_STATUSES[order.status];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="wp-h1">ویرایش سفارش</h1>
        <Link href="/admin/orders" className="wp-btn">
          بازگشت به سفارش‌ها
        </Link>
      </div>

      {sp.updated && <div className="wp-notice wp-notice-success mb-4">سفارش به‌روزرسانی شد.</div>}
      {typeof sp.error === "string" && <div className="wp-notice wp-notice-error mb-4">{sp.error}</div>}

      <div className="grid gap-5 xl:grid-cols-[1fr_280px]">
        <div className="space-y-5">
          <section className="wp-box p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-[21px] font-normal text-[#1d2327]">جزئیات سفارش #{toFaDigits(num)}</h2>
                <p className="mt-1 text-[13px] text-[#646970]">
                  پرداخت از طریق {paymentLabel(order.paymentMethod)}
                  {order.paidAt ? ` — پرداخت شده در ${formatDate(order.paidAt, true)}` : ""}. ثبت شده در{" "}
                  {formatDate(order.createdAt, true)}
                </p>
              </div>
              {st && <StatusBadge label={st.label} className={st.className} />}
            </div>

            <div className="mt-5 grid gap-6 md:grid-cols-3">
              <div>
                <h3 className="mb-2 font-semibold text-[#1d2327]">همگانی</h3>
                <p className="text-[13px] leading-7 text-[#50575e]">
                  تاریخ ایجاد: {formatDate(order.createdAt)}
                  <br />
                  روش ارسال: {shippingLabel(order.shippingMethod)}
                  {order.couponCode && (
                    <>
                      <br />
                      کد تخفیف: <b dir="ltr">{order.couponCode}</b>
                    </>
                  )}
                </p>
              </div>
              <div>
                <h3 className="mb-2 font-semibold text-[#1d2327]">صورتحساب</h3>
                <p className="text-[13px] leading-7 text-[#50575e]">
                  {order.customerName}
                  <br />
                  <span className="font-semibold">موبایل:</span> <span dir="ltr">{toFaDigits(order.phone)}</span>
                  {order.email && (
                    <>
                      <br />
                      <span className="font-semibold">ایمیل:</span> <span dir="ltr">{order.email}</span>
                    </>
                  )}
                </p>
              </div>
              <div>
                <h3 className="mb-2 font-semibold text-[#1d2327]">حمل و نقل</h3>
                <p className="text-[13px] leading-7 text-[#50575e]">
                  {order.province}، {order.city}
                  <br />
                  {order.address}
                  <br />
                  کد پستی: {toFaDigits(order.postalCode)}
                </p>
              </div>
            </div>
            {order.notes && (
              <p className="mt-4 rounded bg-[#fcf9e8] p-3 text-[13px] text-[#50575e]">
                <b>یادداشت مشتری:</b> {order.notes}
              </p>
            )}
          </section>

          <section className="wp-box overflow-x-auto">
            <table className="wp-table border-0 shadow-none">
              <thead>
                <tr>
                  <th>محصول</th>
                  <th>هزینه</th>
                  <th>تعداد</th>
                  <th>جمع</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={it.image || "/images/placeholder.svg"} alt="" className="h-12 w-10 rounded-sm object-cover" />
                        <div>
                          {it.productId ? (
                            <Link href={`/admin/products/${it.productId}`} className="wp-link font-semibold">
                              {it.productName}
                            </Link>
                          ) : (
                            <span className="font-semibold">{it.productName}</span>
                          )}
                          <div className="text-[12px] text-[#646970]">
                            {[it.size && `سایز: ${toFaDigits(it.size)}`, it.color && `رنگ: ${it.color}`]
                              .filter(Boolean)
                              .join(" | ")}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap">{formatPrice(it.price)}</td>
                    <td>× {toFaDigits(it.quantity)}</td>
                    <td className="whitespace-nowrap">{formatPrice(it.price * it.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-end border-t border-[#dcdcde] p-4">
              <dl className="w-full max-w-xs space-y-1.5 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-[#646970]">جمع جزء اقلام:</dt>
                  <dd>{formatPrice(order.subtotal)}</dd>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-[#646970]">تخفیف:</dt>
                    <dd className="text-[#00a32a]">− {formatPrice(order.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-[#646970]">حمل و نقل:</dt>
                  <dd>{order.shippingCost ? formatPrice(order.shippingCost) : "رایگان"}</dd>
                </div>
                <div className="flex justify-between border-t border-[#dcdcde] pt-1.5 font-bold">
                  <dt>مجموع سفارش:</dt>
                  <dd>{formatPrice(order.total)}</dd>
                </div>
              </dl>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="wp-box">
            <h2 className="wp-box-title">اقدامات سفارش</h2>
            <form action={updateOrderStatusAction}>
              <input type="hidden" name="id" value={order.id} />
              <div className="space-y-2 p-3">
                <label htmlFor="order-status" className="block text-[13px]">
                  وضعیت:
                </label>
                <select id="order-status" name="status" defaultValue={order.status} className="wp-input">
                  {ORDER_STATUS_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {ORDER_STATUSES[k].label}
                    </option>
                  ))}
                </select>
                <p className="text-[12px] leading-5 text-[#646970]">
                  با لغو سفارش، موجودی محصولات به انبار برمی‌گردد.
                </p>
              </div>
              <div className="flex justify-end border-t border-[#dcdcde] bg-[#f6f7f7] p-3">
                <button className="wp-btn wp-btn-primary">به‌روزرسانی</button>
              </div>
            </form>
          </section>
          <section className="wp-box p-3 text-[13px]">
            <Link href={`/order-received/${num}?key=${order.orderKey}`} target="_blank" className="wp-link">
              مشاهده صفحه سفارش مشتری ↗
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
