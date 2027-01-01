import { ArrowLeft, Lock, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import type { Product } from "../data/products";
import { faNum } from "../utils/format";

export interface CartItem {
  product: Product;
  qty: number;
}

interface Props {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: number, qty: number) => void;
  onRemove: (id: number) => void;
}

const FREE_SHIPPING = 10_000_000;

export default function CartDrawer({ open, items, onClose, onUpdateQty, onRemove }: Props) {
  const subtotal = items.reduce((s, i) => s + i.product.price * i.qty, 0);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING) * 100);
  const remaining = FREE_SHIPPING - subtotal;

  return (
    <div className={`fixed inset-0 z-[70] overflow-hidden ${open ? "" : "pointer-events-none"}`}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-ink-950/55 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        className={`absolute inset-y-0 left-0 flex w-[26rem] max-w-[92vw] flex-col bg-cream-50 shadow-2xl transition-transform duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!open}
      >
        {/* header */}
        <div className="flex items-center justify-between border-b border-ink-900/8 px-6 py-5">
          <h3 className="flex items-center gap-2.5 text-lg font-black text-ink-900">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink-900 text-gold-400">
              <ShoppingBag className="h-5 w-5" />
            </span>
            سبد خرید شما
            <span className="rounded-full bg-gold-500/15 px-2.5 py-0.5 text-xs font-black text-gold-700">
              {faNum(items.reduce((s, i) => s + i.qty, 0))} کالا
            </span>
          </h3>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-ink-900/10 text-ink-700 transition hover:bg-white"
            aria-label="بستن سبد خرید"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid h-24 w-24 place-items-center rounded-full bg-cream-100 text-gold-500">
              <ShoppingBag className="h-10 w-10" strokeWidth={1.4} />
            </span>
            <h4 className="mt-6 text-lg font-black text-ink-900">سبد خرید شما خالی است</h4>
            <p className="mt-2 text-sm leading-7 text-ink-500">
              هنوز هیچ طلایی انتخاب نکرده‌اید؛ ویترین زرّین پر از درخشش منتظر شماست.
            </p>
            <button
              onClick={() => {
                onClose();
                document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="mt-6 flex items-center gap-2 rounded-full bg-ink-900 px-6 py-3 text-sm font-bold text-cream-50 transition hover:bg-ink-800"
            >
              شروع خرید
              <ArrowLeft className="h-4 w-4 text-gold-400" />
            </button>
          </div>
        ) : (
          <>
            {/* free shipping bar */}
            <div className="border-b border-ink-900/8 bg-white/60 px-6 py-4">
              <p className="flex items-center gap-2 text-xs font-bold text-ink-800">
                <Truck className="h-4.5 w-4.5 text-gold-600" />
                {remaining > 0 ? (
                  <>
                    فقط <b className="text-gold-700">{faNum(remaining)} تومان</b> تا ارسال رایگان بیمه‌شده!
                  </>
                ) : (
                  <span className="text-emerald-600">آفرین! ارسال سفارش شما رایگان و بیمه‌شده است.</span>
                )}
              </p>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-cream-200">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-gold-400 to-gold-600 transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* items */}
            <ul className="flex-1 divide-y divide-ink-900/6 overflow-y-auto px-6">
              {items.map(({ product: p, qty }) => (
                <li key={p.id} className="flex gap-4 py-5">
                  <img src={p.image} alt={p.name} className="h-24 w-20 shrink-0 rounded-2xl object-cover ring-1 ring-ink-900/5" />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="line-clamp-2 text-sm font-extrabold leading-6 text-ink-900">{p.name}</h4>
                      <button
                        onClick={() => onRemove(p.id)}
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-400 transition hover:bg-wine-600/10 hover:text-wine-600"
                        aria-label="حذف از سبد"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-[11px] font-semibold text-ink-400">
                      {p.categoryLabel} — عیار {faNum(p.karat)}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1 rounded-full border border-ink-900/10 bg-white p-1">
                        <button
                          onClick={() => onUpdateQty(p.id, qty + 1)}
                          className="grid h-7 w-7 place-items-center rounded-full text-ink-700 transition hover:bg-gold-500/15 hover:text-gold-700"
                          aria-label="افزایش تعداد"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                        <span className="w-6 text-center text-sm font-black text-ink-900">{faNum(qty)}</span>
                        <button
                          onClick={() => onUpdateQty(p.id, qty - 1)}
                          className="grid h-7 w-7 place-items-center rounded-full text-ink-700 transition hover:bg-wine-600/10 hover:text-wine-600"
                          aria-label="کاهش تعداد"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-sm font-black text-ink-950">
                        {faNum(p.price * qty)} <span className="text-[10px] font-bold text-ink-400">تومان</span>
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* footer */}
            <div className="border-t border-ink-900/8 bg-white/70 px-6 py-5 backdrop-blur">
              <div className="space-y-2 text-sm">
                <p className="flex justify-between text-ink-500">
                  جمع اقلام
                  <b className="text-ink-900">{faNum(subtotal)} تومان</b>
                </p>
                <p className="flex justify-between text-ink-500">
                  هزینه ارسال و بیمه
                  <b className="text-emerald-600">{remaining > 0 ? "در مرحله بعد" : "رایگان"}</b>
                </p>
                <div className="hairline my-1" />
                <p className="flex justify-between text-base font-black text-ink-950">
                  مبلغ قابل پرداخت
                  <span className="text-gold-700">{faNum(subtotal)} تومان</span>
                </p>
              </div>
              <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-ink-900 py-4 text-sm font-black text-cream-50 shadow-xl shadow-ink-900/25 transition hover:bg-ink-800 active:scale-[0.99]">
                <Lock className="h-4.5 w-4.5 text-gold-400" />
                ادامه و پرداخت امن
              </button>
              <button onClick={onClose} className="mt-2.5 w-full py-1.5 text-center text-xs font-bold text-ink-500 transition hover:text-gold-700">
                ادامه خرید و مرور محصولات
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
