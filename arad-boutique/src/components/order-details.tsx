import Link from "next/link";
import type { Order, OrderItem } from "@/db/schema";
import { paymentLabel, shippingLabel } from "@/lib/constants";
import { asset, formatPrice, toFaDigits } from "@/lib/format";

export function OrderDetails({ order, items }: { order: Order; items: OrderItem[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <h2 className="border-b border-stone-200 px-6 py-4 text-base font-bold">جزئیات سفارش</h2>
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-stone-600">
            <tr>
              <th className="px-6 py-3 text-start font-semibold">محصول</th>
              <th className="px-6 py-3 text-end font-semibold">جمع</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {items.map((it) => (
              <tr key={it.id}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {it.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={asset(it.image)} alt="" className="h-14 w-11 rounded object-cover" />
                    )}
                    <div>
                      <p className="font-semibold">
                        {it.productName} <span className="text-stone-500">× {toFaDigits(it.quantity)}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {[it.size && `سایز: ${toFaDigits(it.size)}`, it.color && `رنگ: ${it.color}`]
                          .filter(Boolean)
                          .join(" | ")}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-end font-semibold">{formatPrice(it.price * it.quantity)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-stone-200 text-sm">
            <tr>
              <th className="px-6 py-3 text-start font-normal text-stone-600">جمع جزء:</th>
              <td className="px-6 py-3 text-end">{formatPrice(order.subtotal)}</td>
            </tr>
            {order.discount > 0 && (
              <tr>
                <th className="px-6 py-3 text-start font-normal text-stone-600">
                  تخفیف {order.couponCode && <span dir="ltr">({order.couponCode})</span>}:
                </th>
                <td className="px-6 py-3 text-end text-green-700">− {formatPrice(order.discount)}</td>
              </tr>
            )}
            <tr>
              <th className="px-6 py-3 text-start font-normal text-stone-600">حمل و نقل:</th>
              <td className="px-6 py-3 text-end">
                {order.shippingCost === 0 ? "رایگان" : formatPrice(order.shippingCost)}
                <span className="block text-xs text-stone-500">از طریق {shippingLabel(order.shippingMethod)}</span>
              </td>
            </tr>
            <tr>
              <th className="px-6 py-3 text-start font-normal text-stone-600">روش پرداخت:</th>
              <td className="px-6 py-3 text-end">{paymentLabel(order.paymentMethod)}</td>
            </tr>
            <tr className="border-t border-stone-200 bg-cream">
              <th className="px-6 py-4 text-start text-base font-bold">مجموع:</th>
              <td className="px-6 py-4 text-end text-base font-extrabold">{formatPrice(order.total)}</td>
            </tr>
          </tfoot>
        </table>
      </section>

      <section className="h-fit rounded-2xl border border-stone-200 bg-white p-6 text-sm leading-7">
        <h2 className="mb-3 text-base font-bold">آدرس تحویل</h2>
        <p className="font-semibold">{order.customerName}</p>
        <p className="text-stone-600">
          {order.province}، {order.city}
        </p>
        <p className="text-stone-600">{order.address}</p>
        <p className="text-stone-600">کد پستی: {toFaDigits(order.postalCode)}</p>
        <p className="mt-2 text-stone-600" dir="ltr">
          {toFaDigits(order.phone)}
        </p>
        {order.email && (
          <p className="text-stone-600" dir="ltr">
            {order.email}
          </p>
        )}
        {order.notes && (
          <p className="mt-3 rounded-lg bg-stone-50 p-3 text-xs text-stone-600">یادداشت: {order.notes}</p>
        )}
        <Link href="/shop" className="btn btn-outline mt-5 w-full">
          ادامه خرید
        </Link>
      </section>
    </div>
  );
}
