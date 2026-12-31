"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useStore } from "@/components/store";
import {
  BoltIcon,
  BoxIcon,
  ChartIcon,
  CheckIcon,
  ClockIcon,
  LogoutIcon,
  MailIcon,
  RefreshIcon,
  StarIcon,
  TagIcon,
  TruckIcon,
} from "@/components/icons";
import {
  cn,
  formatDateTime,
  formatNumber,
  formatToman,
  ORDER_STATUS,
  PAYMENT_METHODS,
} from "@/lib/format";

export type AdminOrder = {
  id: number;
  code: string;
  customerName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  paymentMethod: string;
  status: string;
  itemsCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  installation: number;
  total: number;
  couponCode: string | null;
  createdAt: string;
  items: {
    id: number;
    name: string;
    brand: string;
    image: string | null;
    price: number;
    quantity: number;
  }[];
};

export type AdminProduct = {
  id: number;
  name: string;
  brand: string;
  sku: string;
  slug: string;
  price: number;
  oldPrice: number | null;
  stock: number;
  soldCount: number;
  views: number;
  rating: number;
  featured: boolean;
  bestSeller: boolean;
  isNew: boolean;
  image: string | null;
  categoryName: string | null;
};

export type AdminMessage = {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  subject: string;
  body: string;
  handled: boolean;
  createdAt: string;
};

export type AdminStats = {
  products: number;
  lowStock: number;
  orders: number;
  revenue: number;
  pendingOrders: number;
  reviews: number;
  messages: number;
  freshMessages: number;
};

const TABS = [
  { id: "overview", label: "نمای کلی", icon: ChartIcon },
  { id: "orders", label: "سفارش‌ها", icon: TruckIcon },
  { id: "products", label: "محصولات", icon: BoxIcon },
  { id: "messages", label: "پیام‌ها", icon: MailIcon },
  { id: "settings", label: "تنظیمات", icon: RefreshIcon },
];

export function AdminClient({
  stats,
  orders,
  products,
  messages,
  categories,
}: {
  stats: AdminStats;
  orders: AdminOrder[];
  products: AdminProduct[];
  messages: AdminMessage[];
  categories: { id: number; name: string; slug: string }[];
}) {
  const router = useRouter();
  const { notify } = useStore();
  const [tab, setTab] = useState("overview");
  const [orderList, setOrderList] = useState(orders);
  const [productList, setProductList] = useState(products);
  const [messageList, setMessageList] = useState(messages);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = query.trim();
    if (!q) return productList;
    return productList.filter(
      (p) => p.name.includes(q) || p.brand.includes(q) || p.sku.includes(q),
    );
  }, [productList, query]);

  const topProducts = useMemo(
    () => [...products].sort((a, b) => b.soldCount - a.soldCount).slice(0, 6),
    [products],
  );

  const revenueByDay = useMemo(() => {
    const map = new Map<string, number>();
    orders.forEach((o) => {
      if (o.status === "cancelled") return;
      const day = o.createdAt.slice(0, 10);
      map.set(day, (map.get(day) ?? 0) + o.total);
    });
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-7);
  }, [orders]);

  const maxDayRevenue = Math.max(1, ...revenueByDay.map(([, v]) => v));

  async function updateOrderStatus(id: number, status: string) {
    setOrderList((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    notify(data.ok ? "وضعیت سفارش به‌روزرسانی شد" : (data.error ?? "خطا"), data.ok ? "success" : "error");
    if (data.ok) router.refresh();
  }

  async function saveProduct(p: AdminProduct) {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        price: p.price,
        stock: p.stock,
        featured: p.featured,
        bestSeller: p.bestSeller,
        isNew: p.isNew,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    notify(data.ok ? "تغییرات محصول ذخیره شد" : (data.error ?? "خطا"), data.ok ? "success" : "error");
    if (data.ok) router.refresh();
  }

  async function toggleFlag(p: AdminProduct, key: "featured" | "bestSeller" | "isNew") {
    const next = { ...p, [key]: !p[key] };
    setProductList((prev) => prev.map((x) => (x.id === p.id ? next : x)));
    await saveProduct(next);
  }

  async function patchProductField(id: number, patch: Partial<AdminProduct>) {
    setProductList((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  async function toggleMessage(id: number, handled: boolean) {
    setMessageList((prev) => prev.map((m) => (m.id === id ? { ...m, handled } : m)));
    await fetch("/api/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, handled }),
    });
    notify(handled ? "پیام بررسی‌شده علامت خورد" : "پیام به حالت بررسی‌نشده برگشت", "info");
  }

  async function reseed() {
    setBusy(true);
    const res = await fetch("/api/admin/seed", { method: "POST" });
    const data = (await res.json()) as { ok?: boolean; products?: number };
    notify(data.ok ? `داده‌های نمونه بازنشانی شد (${data.products} محصول)` : "بازنشانی ناموفق بود", data.ok ? "success" : "error");
    setBusy(false);
    router.refresh();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="container-x py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-brand-950 p-6 text-sand-100">
        <div>
          <span className="chip bg-accent-400 text-brand-950">
            <BoltIcon className="h-3.5 w-3.5" />
            پنل مدیریت
          </span>
          <h1 className="mt-3 text-xl font-black text-sand-50 md:text-2xl">
            پیشخوان فروشگاه برقام
          </h1>
          <p className="mt-1.5 text-[12px] text-sand-300">
            مدیریت کالاها، سفارش‌ها، پیام‌های مشتریان و گزارش فروش
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/" className="btn h-10 border border-white/15 bg-white/8 px-4 text-[12.5px] text-sand-50">
            مشاهده فروشگاه
          </Link>
          <button type="button" onClick={logout} className="btn btn-accent h-10 gap-2 px-4 text-[12.5px]">
            <LogoutIcon className="h-4 w-4" />
            خروج از پنل
          </button>
        </div>
      </header>

      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "btn h-10 gap-2 px-4 text-[12.5px]",
              tab === t.id ? "btn-primary" : "btn-ghost",
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
            {t.id === "orders" && (
              <span className="chip bg-white/15">{formatNumber(orderList.length)}</span>
            )}
            {t.id === "messages" && stats.freshMessages > 0 && (
              <span className="chip bg-rose-500 text-white">{formatNumber(stats.freshMessages)}</span>
            )}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="فروش کل"
              value={formatToman(stats.revenue)}
              hint={`${formatNumber(stats.orders)} سفارش ثبت‌شده`}
              icon={ChartIcon}
              tone="brand"
            />
            <StatCard
              label="سفارش‌های فعال"
              value={formatNumber(stats.pendingOrders)}
              hint="در انتظار پرداخت یا پردازش"
              icon={ClockIcon}
              tone="amber"
            />
            <StatCard
              label="کالاهای فعال"
              value={formatNumber(stats.products)}
              hint={`${formatNumber(categories.length)} دسته‌بندی`}
              icon={BoxIcon}
              tone="sky"
            />
            <StatCard
              label="هشدار موجودی"
              value={formatNumber(stats.lowStock)}
              hint="کمتر از ۸ عدد در انبار"
              icon={TagIcon}
              tone="rose"
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
            <section className="card-soft p-5">
              <h2 className="text-[14px] font-extrabold text-ink">روند فروش روزهای اخیر</h2>
              {revenueByDay.length === 0 ? (
                <p className="mt-4 text-[12.5px] text-ink-soft">هنوز سفارشی ثبت نشده است.</p>
              ) : (
                <div className="mt-5 flex h-44 items-end gap-3">
                  {revenueByDay.map(([day, value]) => (
                    <div key={day} className="flex flex-1 flex-col items-center gap-2">
                      <span className="text-[10px] font-bold text-brand-700 tabular-nums">
                        {formatNumber(Math.round(value / 1_000_000))} م
                      </span>
                      <div
                        className="w-full rounded-t-xl bg-gradient-to-t from-brand-800 to-brand-500 transition-all"
                        style={{ height: `${Math.max(8, (value / maxDayRevenue) * 100)}%` }}
                      />
                      <span className="text-[10px] text-ink-soft tabular-nums">
                        {day.slice(5).replace("-", "/")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="card-soft p-5">
              <h2 className="text-[14px] font-extrabold text-ink">پرفروش‌ترین کالاها</h2>
              <ul className="mt-4 space-y-3">
                {topProducts.map((p) => (
                  <li key={p.id} className="flex items-center gap-3">
                    <span className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-sand-100">
                      {p.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.image} alt="" className="h-full w-full object-cover" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <Link
                        href={`/product/${p.slug}`}
                        className="line-clamp-1 text-[12px] font-bold text-ink hover:text-brand-700"
                      >
                        {p.name}
                      </Link>
                      <span className="mt-0.5 block text-[11px] text-ink-soft">
                        {p.brand} · {formatNumber(p.soldCount)} فروش
                      </span>
                    </span>
                    <span className="text-[11.5px] font-black text-brand-800 tabular-nums">
                      {formatToman(p.price)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="card-soft p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[14px] font-extrabold text-ink">آخرین سفارش‌ها</h2>
              <button
                type="button"
                onClick={() => setTab("orders")}
                className="text-[12px] font-bold text-brand-700 hover:underline"
              >
                مشاهده همه ←
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[42rem] text-[12px]">
                <thead className="text-ink-soft">
                  <tr className="border-b border-sand-200 text-right">
                    <th className="p-2 font-bold">کد</th>
                    <th className="p-2 font-bold">مشتری</th>
                    <th className="p-2 font-bold">شهر</th>
                    <th className="p-2 font-bold">مبلغ</th>
                    <th className="p-2 font-bold">وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {orderList.slice(0, 6).map((o) => (
                    <tr key={o.id} className="border-b border-sand-100">
                      <td className="p-2 font-bold" dir="ltr">
                        {o.code}
                      </td>
                      <td className="p-2">{o.customerName}</td>
                      <td className="p-2 text-ink-soft">{o.city}</td>
                      <td className="p-2 font-bold text-brand-800 tabular-nums">
                        {formatToman(o.total)}
                      </td>
                      <td className="p-2">
                        <span className={cn("chip", ORDER_STATUS[o.status]?.tone)}>
                          {ORDER_STATUS[o.status]?.label}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === "orders" && (
        <section className="card-soft p-5">
          <h2 className="mb-4 text-[14px] font-extrabold text-ink">
            مدیریت سفارش‌ها ({formatNumber(orderList.length)})
          </h2>
          {orderList.length === 0 ? (
            <p className="text-[12.5px] text-ink-soft">سفارشی ثبت نشده است.</p>
          ) : (
            <ul className="space-y-3">
              {orderList.map((o) => (
                <li key={o.id} className="rounded-2xl border border-sand-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="flex flex-wrap items-center gap-2 text-[13px] font-extrabold text-ink">
                        <span dir="ltr">{o.code}</span>
                        <span className={cn("chip", ORDER_STATUS[o.status]?.tone)}>
                          {ORDER_STATUS[o.status]?.label}
                        </span>
                        <span className="chip bg-sand-100 text-ink-soft">
                          {PAYMENT_METHODS[o.paymentMethod] ?? o.paymentMethod}
                        </span>
                        {o.couponCode && (
                          <span className="chip bg-emerald-50 text-emerald-700">
                            کد {o.couponCode}
                          </span>
                        )}
                      </p>
                      <p className="mt-1.5 text-[11.5px] text-ink-soft">
                        {o.customerName} · <span dir="ltr">{o.phone}</span> · {o.province}، {o.city} ·{" "}
                        {formatDateTime(o.createdAt)}
                      </p>
                      <p className="mt-1 max-w-2xl text-[11.5px] leading-6 text-ink-soft/80">
                        {o.address}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className="text-[15px] font-black text-brand-800 tabular-nums">
                        {formatToman(o.total)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink-soft">
                        {formatNumber(o.itemsCount)} کالا
                        {o.installation > 0 && " · با نصب"}
                      </p>
                    </div>
                  </div>

                  <ul className="mt-3 space-y-1.5 border-t border-dashed border-sand-200 pt-3">
                    {o.items.map((i) => (
                      <li key={i.id} className="flex items-center gap-2 text-[11.5px]">
                        <span className="h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-sand-100">
                          {i.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={i.image} alt="" className="h-full w-full object-cover" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-ink">{i.name}</span>
                        <span className="text-ink-soft">×{formatNumber(i.quantity)}</span>
                        <span className="font-bold text-brand-800 tabular-nums">
                          {formatToman(i.price * i.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-sand-100 pt-3">
                    <span className="text-[11.5px] font-bold text-ink-soft">تغییر وضعیت:</span>
                    {Object.entries(ORDER_STATUS).map(([key, meta]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => updateOrderStatus(o.id, key)}
                        className={cn(
                          "h-8 rounded-lg px-3 text-[11.5px] font-bold transition",
                          o.status === key
                            ? "bg-brand-800 text-sand-50"
                            : "bg-sand-100 text-ink-soft hover:bg-sand-200",
                        )}
                      >
                        {meta.label}
                      </button>
                    ))}
                    <Link
                      href={`/order/${o.code}`}
                      className="mr-auto text-[11.5px] font-bold text-brand-700 hover:underline"
                    >
                      مشاهده فاکتور ←
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === "products" && (
        <section className="card-soft p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[14px] font-extrabold text-ink">
              مدیریت محصولات ({formatNumber(productList.length)})
            </h2>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو بر اساس نام، برند یا کد کالا…"
              className="field h-10 w-full max-w-sm text-[12px]"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[58rem] text-[12px]">
              <thead className="text-ink-soft">
                <tr className="border-b border-sand-200 text-right">
                  <th className="p-2 font-bold">محصول</th>
                  <th className="p-2 font-bold">دسته</th>
                  <th className="p-2 font-bold">قیمت (تومان)</th>
                  <th className="p-2 font-bold">موجودی</th>
                  <th className="p-2 font-bold">فروش</th>
                  <th className="p-2 font-bold">امتیاز</th>
                  <th className="p-2 font-bold">برچسب‌ها</th>
                  <th className="p-2 font-bold">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="border-b border-sand-100 align-middle">
                    <td className="p-2">
                      <div className="flex items-center gap-2.5">
                        <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-sand-100">
                          {p.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.image} alt="" className="h-full w-full object-cover" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <Link
                            href={`/product/${p.slug}`}
                            className="line-clamp-1 block max-w-[16rem] font-bold text-ink hover:text-brand-700"
                          >
                            {p.name}
                          </Link>
                          <span className="text-[10.5px] text-ink-soft">
                            {p.brand} · <span dir="ltr">{p.sku}</span>
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="p-2 text-ink-soft">{p.categoryName ?? "—"}</td>
                    <td className="p-2">
                      <input
                        type="number"
                        value={p.price}
                        min={0}
                        step={10000}
                        onChange={(e) => patchProductField(p.id, { price: Number(e.target.value) })}
                        className="field h-9 w-32 text-[11.5px] tabular-nums"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        value={p.stock}
                        min={0}
                        onChange={(e) => patchProductField(p.id, { stock: Number(e.target.value) })}
                        className={cn(
                          "field h-9 w-20 text-[11.5px] tabular-nums",
                          p.stock < 8 && "border-amber-300 bg-amber-50",
                        )}
                      />
                    </td>
                    <td className="p-2 font-bold tabular-nums">{formatNumber(p.soldCount)}</td>
                    <td className="p-2">
                      <span className="flex items-center gap-1 text-accent-600">
                        <StarIcon filled className="h-3.5 w-3.5" />
                        <span className="font-bold tabular-nums text-ink">
                          {p.rating.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}
                        </span>
                      </span>
                    </td>
                    <td className="p-2">
                      <div className="flex flex-wrap gap-1">
                        <FlagButton
                          active={p.featured}
                          label="ویژه"
                          onClick={() => toggleFlag(p, "featured")}
                        />
                        <FlagButton
                          active={p.bestSeller}
                          label="پرفروش"
                          onClick={() => toggleFlag(p, "bestSeller")}
                        />
                        <FlagButton
                          active={p.isNew}
                          label="جدید"
                          onClick={() => toggleFlag(p, "isNew")}
                        />
                      </div>
                    </td>
                    <td className="p-2">
                      <button
                        type="button"
                        onClick={() => saveProduct(p)}
                        className="btn btn-primary h-8 px-3 text-[11px]"
                      >
                        ذخیره
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredProducts.length === 0 && (
            <p className="mt-4 text-[12.5px] text-ink-soft">محصولی با این جستجو پیدا نشد.</p>
          )}
        </section>
      )}

      {tab === "messages" && (
        <section className="card-soft p-5">
          <h2 className="mb-4 text-[14px] font-extrabold text-ink">
            پیام‌های مشتریان ({formatNumber(messageList.length)})
          </h2>
          {messageList.length === 0 ? (
            <p className="text-[12.5px] text-ink-soft">پیامی ثبت نشده است.</p>
          ) : (
            <ul className="space-y-3">
              {messageList.map((m) => (
                <li
                  key={m.id}
                  className={cn(
                    "rounded-2xl border p-4",
                    m.handled ? "border-sand-200 bg-sand-50/60" : "border-accent-200 bg-accent-50/50",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[13px] font-extrabold text-ink">{m.subject}</p>
                    <span className="flex items-center gap-2 text-[11px] text-ink-soft">
                      {formatDateTime(m.createdAt)}
                      {m.handled ? (
                        <span className="chip bg-emerald-50 text-emerald-700">بررسی شد</span>
                      ) : (
                        <span className="chip bg-amber-100 text-amber-800">در انتظار پاسخ</span>
                      )}
                    </span>
                  </div>
                  <p className="mt-2 text-[12.5px] leading-7 text-ink-soft">{m.body}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-3 text-[11.5px] text-ink-soft">
                    <span className="font-bold text-ink">{m.name}</span>
                    {m.phone && <span dir="ltr">{m.phone}</span>}
                    {m.email && <span dir="ltr">{m.email}</span>}
                    <button
                      type="button"
                      onClick={() => toggleMessage(m.id, !m.handled)}
                      className="mr-auto text-[11.5px] font-bold text-brand-700 hover:underline"
                    >
                      {m.handled ? "برگشت به بررسی‌نشده" : "علامت‌گذاری به‌عنوان بررسی‌شده"}
                    </button>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === "settings" && (
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="card-soft p-5">
            <h2 className="text-[14px] font-extrabold text-ink">بازنشانی داده‌های نمایشی</h2>
            <p className="mt-2 text-[12.5px] leading-7 text-ink-soft">
              با این عملیات، تمام محصولات، دسته‌ها، نظرات، مقالات و سفارش‌های نمونه حذف و
              دوباره ساخته می‌شوند. برای بازگرداندن فروشگاه به وضعیت اولیه استفاده کنید.
            </p>
            <button
              type="button"
              onClick={reseed}
              disabled={busy}
              className="btn btn-primary mt-4 h-11 gap-2 px-5 text-[13px]"
            >
              <RefreshIcon className="h-4 w-4" />
              {busy ? "در حال بازنشانی…" : "بازنشانی داده‌ها"}
            </button>
          </div>

          <div className="card-soft p-5">
            <h2 className="text-[14px] font-extrabold text-ink">اطلاعات فروشگاه</h2>
            <dl className="mt-3 space-y-2 text-[12.5px]">
              {[
                ["نام فروشگاه", "بَرقــام — لوازم خانگی برقی"],
                ["دسته‌بندی‌ها", formatNumber(categories.length)],
                ["کالاهای فعال", formatNumber(stats.products)],
                ["نظرات ثبت‌شده", formatNumber(stats.reviews)],
                ["پیام‌های مشتریان", formatNumber(stats.messages)],
                ["رمز پنل", "از متغیر ADMIN_PASSWORD خوانده می‌شود"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-dashed border-sand-200 pb-2">
                  <dt className="text-ink-soft">{k}</dt>
                  <dd className="font-bold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/products" className="btn btn-ghost h-9 px-4 text-[12px]">
                صفحه فروشگاه
              </Link>
              <Link href="/track" className="btn btn-ghost h-9 px-4 text-[12px]">
                پیگیری سفارش
              </Link>
            </div>
          </div>

          <div className="card-soft p-5 lg:col-span-2">
            <h2 className="flex items-center gap-2 text-[14px] font-extrabold text-ink">
              <CheckIcon className="h-4 w-4 text-emerald-600" />
              چک‌لیست عملیاتی امروز
            </h2>
            <ul className="mt-3 grid gap-2 text-[12.5px] text-ink-soft sm:grid-cols-2">
              <li>· بررسی {formatNumber(stats.pendingOrders)} سفارش در انتظار پردازش</li>
              <li>· پاسخ به {formatNumber(stats.freshMessages)} پیام جدید مشتریان</li>
              <li>· شارژ انبار {formatNumber(stats.lowStock)} کالای کم‌موجود</li>
              <li>· هماهنگی تکنسین نصب برای سفارش‌های دارای خدمات نصب</li>
              <li>· به‌روزرسانی قیمت کالاهای دارای تخفیف منقضی‌شده</li>
              <li>· بررسی موجودی انبار با شمارش فیزیکی هفتگی</li>
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  icon: (p: { className?: string }) => React.ReactElement;
  tone: "brand" | "amber" | "sky" | "rose";
}) {
  const tones = {
    brand: "bg-brand-50 text-brand-700",
    amber: "bg-amber-50 text-amber-700",
    sky: "bg-sky-50 text-sky-700",
    rose: "bg-rose-50 text-rose-700",
  };
  return (
    <div className="card-soft p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11.5px] font-semibold text-ink-soft">{label}</p>
          <p className="mt-1.5 text-lg font-black text-ink tabular-nums">{value}</p>
        </div>
        <span className={cn("grid h-11 w-11 place-items-center rounded-xl", tones[tone])}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-[11px] text-ink-soft/80">{hint}</p>
    </div>
  );
}

function FlagButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-6 rounded-md px-2 text-[10.5px] font-bold transition",
        active ? "bg-brand-700 text-sand-50" : "bg-sand-100 text-ink-soft hover:bg-sand-200",
      )}
    >
      {label}
    </button>
  );
}
