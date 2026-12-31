import type { Order, OrderItem } from "@/db/schema";
import { IconCheck } from "@/components/icons";
import { faNum, toman } from "@/lib/utils";

export const statusMeta: Record<string, { label: string; className: string }> = {
  pending: { label: "در انتظار پرداخت در محل", className: "bg-amber-100 text-amber-700" },
  paid: { label: "پرداخت شده — در حال آماده‌سازی", className: "bg-emerald-100 text-emerald-700" },
  shipped: { label: "ارسال شده", className: "bg-sky-100 text-sky-700" },
  delivered: { label: "تحویل شده", className: "bg-emerald-100 text-emerald-700" },
};

export function StatusBadge({ status }: { status: string }) {
  const meta = statusMeta[status] ?? { label: status, className: "bg-cream-200 text-ink-700" };
  return (
    <span className={`inline-flex rounded-full px-4 py-1.5 text-xs font-bold ${meta.className}`}>
      {meta.label}
    </span>
  );
}

export function OrderTimeline({ status, paymentMethod }: { status: string; paymentMethod: string }) {
  const doneCount = status === "delivered" ? 4 : status === "shipped" ? 3 : status === "paid" ? 2 : 1;
  const steps = [
    { label: "ثبت سفارش", desc: "سفارش در سیستم ثبت شد" },
    {
      label: paymentMethod === "online" ? "پرداخت آنلاین" : "تأیید سفارش",
      desc: paymentMethod === "online" ? "پرداخت با موفقیت انجام شد" : "پرداخت هنگام تحویل",
    },
    { label: "ارسال مرسوله", desc: "تحویل به پست پیشتاز" },
    { label: "تحویل به شما", desc: "پایان سفر سفارش" },
  ];
  return (
    <ol className="grid gap-6 sm:grid-cols-4">
      {steps.map((s, i) => {
        const done = i < doneCount;
        return (
          <li key={s.label} className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:text-center">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${
                done
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-cream-300 bg-white text-ink-400"
              }`}
            >
              {done ? <IconCheck className="h-4.5 w-4.5" /> : <span className="text-sm font-bold">{faNum(i + 1)}</span>}
            </span>
            <div>
              <p className={`text-sm font-extrabold ${done ? "text-ink-900" : "text-ink-400"}`}>{s.label}</p>
              <p className="mt-1 text-[11px] leading-4 text-ink-400">{s.desc}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderSummary({ order, items }: { order: Order; items: OrderItem[] }) {
  const date = new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeStyle: "short" }).format(
    new Date(order.createdAt)
  );
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 bg-cream-100/60 px-6 py-4">
        <div className="text-sm">
          <span className="text-ink-400">تاریخ ثبت: </span>
          <span className="font-bold">{date}</span>
        </div>
        <div className="text-sm">
          <span className="text-ink-400">روش پرداخت: </span>
          <span className="font-bold">{order.paymentMethod === "online" ? "پرداخت آنلاین" : "پرداخت در محل"}</span>
        </div>
      </div>
      <ul className="divide-y divide-cream-200 px-6">
        {items.map((i) => (
          <li key={i.id} className="flex items-center gap-4 py-4">
            <img src={i.image} alt={i.name} className="h-18 w-15 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-sm font-bold">{i.name}</p>
              <p className="mt-0.5 text-xs text-ink-400">
                {faNum(i.qty)} عدد × {toman(i.price)} تومان
              </p>
            </div>
            <span className="shrink-0 text-sm font-extrabold">
              {toman(i.price * i.qty)} <span className="text-[10px] font-medium text-ink-400">تومان</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="grid gap-6 border-t border-cream-200 bg-cream-100/40 px-6 py-5 sm:grid-cols-2">
        <div className="text-sm leading-7">
          <p className="mb-1 font-extrabold">گیرنده</p>
          <p className="text-ink-500">
            {order.customerName} — <span dir="ltr">{order.phone}</span>
            <br />
            {order.city}، {order.address}
            {order.postalCode && (
              <>
                <br />
                کد پستی: <span dir="ltr">{order.postalCode}</span>
              </>
            )}
          </p>
          {order.note && <p className="mt-2 text-xs text-ink-400">یادداشت: {order.note}</p>}
        </div>
        <div className="space-y-2 text-sm sm:justify-self-end sm:text-left">
          <div className="flex justify-between gap-8 text-ink-500">
            <span>جمع کالاها</span>
            <span className="font-bold text-ink-900">{toman(order.subtotal)} تومان</span>
          </div>
          <div className="flex justify-between gap-8 text-ink-500">
            <span>ارسال</span>
            <span className="font-bold text-ink-900">
              {order.shipping === 0 ? "رایگان" : `${toman(order.shipping)} تومان`}
            </span>
          </div>
          <div className="flex justify-between gap-8 border-t border-cream-200 pt-2 text-base">
            <span className="font-extrabold">مبلغ کل</span>
            <span className="font-black text-blush-600">{toman(order.total)} تومان</span>
          </div>
        </div>
      </div>
    </div>
  );
}