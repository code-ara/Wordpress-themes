import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateOrderStatusAction } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/controls";
import { Notice, StatusBadge } from "@/components/admin/ui";
import { getOrderById } from "@/lib/admin-data";
import { formatDateTime, formatPrice, toFa } from "@/lib/format";
import { sized } from "@/lib/images";
import { ORDER_STATUSES, paymentName, shippingName } from "@/lib/shop-config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "جزئیات سفارش" };

export default async function AdminOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) notFound();
  const data = await getOrderById(orderId);
  if (!data) notFound();
  const { order, items } = data;

  return (
    <>
      <Link href="/admin/orders" className="text-sm text-muted underline underline-offset-4 hover:text-ink">
        بازگشت به سفارش‌ها
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="display text-4xl sm:text-[44px]">
          سفارش <span dir="ltr">{order.code}</span>
        </h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-[15px] text-muted">{formatDateTime(order.createdAt)}</p>
      {sp.saved && <Notice>وضعیت سفارش به‌روز شد.</Notice>}

      <div className="mt-7 grid gap-8 xl:grid-cols-12">
        <div className="space-y-8 xl:col-span-8">
          <section className="border border-line bg-white" aria-labelledby="items-title">
            <h2 id="items-title" className="border-b border-line px-5 py-3.5 font-semibold">
              اقلام سفارش
            </h2>
            <ul className="divide-y divide-line/70 px-5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <div className="h-[84px] w-[63px] shrink-0 overflow-hidden bg-line/60">
                    {item.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={sized(item.image, 160, 214)} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium">{item.name}</p>
                    <p className="mt-0.5 text-[13px] text-muted">
                      {[item.size && `سایز ${toFa(item.size)}`, item.color].filter(Boolean).join(" · ") || "تک‌سایز"}
                    </p>
                    <p className="mt-0.5 text-[13px] text-graphite">
                      {toFa(item.qty)} × {formatPrice(item.unitPrice)}
                    </p>
                  </div>
                  <p className="shrink-0 text-[15px] font-semibold">{formatPrice(item.unitPrice * item.qty)}</p>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-line px-5 py-4 text-[15px]">
              <div className="flex justify-between">
                <dt className="text-graphite">جمع کالاها</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-pine">
                  <dt>
                    تخفیف{order.couponCode && (
                    <>
                      {" "}
                      <span dir="ltr">({order.couponCode})</span>
                    </>
                  )}
                  </dt>
                  <dd>{formatPrice(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-graphite">ارسال ({shippingName(order.shippingMethod)})</dt>
                <dd>{order.shippingCost === 0 ? "رایگان" : formatPrice(order.shippingCost)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-lg font-bold">
                <dt>مبلغ نهایی</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>

          {order.note && (
            <section className="border border-tape-deep/40 bg-tape/15 p-5" aria-labelledby="note-title">
              <h2 id="note-title" className="font-semibold">
                توضیح مشتری
              </h2>
              <p className="mt-2 text-[15px] leading-8 whitespace-pre-line">{order.note}</p>
            </section>
          )}
        </div>

        <div className="space-y-8 xl:col-span-4">
          <section className="border border-line bg-white p-5" aria-labelledby="status-title">
            <h2 id="status-title" className="font-semibold">
              تغییر وضعیت
            </h2>
            <form action={updateOrderStatusAction} className="mt-3">
              <input type="hidden" name="id" value={order.id} />
              <label htmlFor="order-status" className="sr-only">
                وضعیت سفارش
              </label>
              <select id="order-status" name="status" defaultValue={order.status} className="field">
                {ORDER_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              <SubmitButton className="btn btn-ink mt-3 w-full">ذخیرهٔ وضعیت</SubmitButton>
            </form>
            <p className="mt-3 text-[13px] leading-6 text-muted">
              با لغو سفارش، موجودی کالاها به انبار برمی‌گردد. مشتری وضعیت تازه را در صفحهٔ پیگیری می‌بیند.
            </p>
          </section>

          <section className="border border-line bg-white p-5" aria-labelledby="customer-title">
            <h2 id="customer-title" className="font-semibold">
              مشتری و تحویل
            </h2>
            <dl className="mt-3 space-y-3 text-[15px]">
              <div>
                <dt className="text-[13px] text-muted">نام</dt>
                <dd>{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-muted">موبایل</dt>
                <dd>
                  <a href={`tel:${order.phone}`} dir="ltr" className="underline underline-offset-4">
                    {toFa(order.phone)}
                  </a>
                </dd>
              </div>
              {order.email && (
                <div>
                  <dt className="text-[13px] text-muted">ایمیل</dt>
                  <dd dir="ltr" className="text-right break-all">
                    {order.email}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-[13px] text-muted">نشانی</dt>
                <dd className="leading-7">
                  {order.province}، {order.city}، {order.address}
                  <br />
                  کد پستی {toFa(order.postalCode)}
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-muted">روش پرداخت</dt>
                <dd>{paymentName(order.paymentMethod)}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
