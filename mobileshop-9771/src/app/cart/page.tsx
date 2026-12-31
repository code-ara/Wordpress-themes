"use client";
import Link from "next/link";
import { Trash2, Plus, Minus, ShoppingCart, ArrowLeft, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/data";
import CartDrawer from "@/components/CartDrawer";

export default function CartPage() {
  const { items, updateQty, remove, total, clear } = useCart();
  const shipping = total >= 500000 || total === 0 ? 0 : 49000;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <CartDrawer />
      <h1 className="text-2xl font-black flex items-center gap-2"><ShoppingCart /> سبد خرید شما</h1>
      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border p-16 text-center mt-6">
          <ShoppingCart size={56} className="mx-auto opacity-20 mb-4" />
          <p className="font-bold text-lg">سبد خرید شما خالی است</p>
          <Link href="/shop" className="inline-block mt-4 bg-orange-600 text-white px-8 py-3 rounded-xl font-bold">شروع خرید</Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6 mt-6 items-start">
          <div className="lg:col-span-2 space-y-3">
            {items.map((i) => (
              <div key={i.id} className="bg-white rounded-2xl border p-4 flex gap-4">
                <img src={i.image} className="w-24 h-24 object-cover rounded-xl" alt={i.name} />
                <div className="flex-1">
                  <Link href={`/product/${i.slug}`} className="font-bold hover:text-orange-600">{i.name}</Link>
                  <div className="text-xs text-slate-500 mt-1">{i.brand}</div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border rounded-lg">
                      <button onClick={() => updateQty(i.id, i.qty + 1)} className="px-3 py-1.5"><Plus size={14} /></button>
                      <span className="w-8 text-center font-bold">{i.qty}</span>
                      <button onClick={() => updateQty(i.id, i.qty - 1)} className="px-3 py-1.5"><Minus size={14} /></button>
                    </div>
                    <div className="font-black text-orange-600">{formatPrice(i.price * i.qty)}</div>
                  </div>
                </div>
                <button onClick={() => remove(i.id)} className="text-rose-600 self-start p-1"><Trash2 size={18} /></button>
              </div>
            ))}
            <button onClick={clear} className="text-rose-600 text-sm font-bold">خالی کردن سبد خرید</button>
          </div>
          <div className="bg-white rounded-2xl border p-5 space-y-3 lg:sticky lg:top-32">
            <h3 className="font-black">خلاصه سفارش</h3>
            <div className="flex justify-between text-sm"><span>جمع کالاها</span><span>{formatPrice(total)}</span></div>
            <div className="flex justify-between text-sm"><span>هزینه ارسال</span><span className={shipping === 0 ? "text-emerald-600 font-bold" : ""}>{shipping === 0 ? "رایگان" : formatPrice(shipping)}</span></div>
            {shipping > 0 && <div className="text-xs text-slate-500 bg-orange-50 rounded-lg p-2">برای ارسال رایگان {formatPrice(500000 - total)} دیگر خرید کنید</div>}
            <div className="border-t pt-3 flex justify-between font-black text-lg"><span>مبلغ قابل پرداخت</span><span className="text-orange-600">{formatPrice(total + shipping)}</span></div>
            <Link href="/checkout" className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3.5 rounded-xl font-black flex items-center justify-center gap-2">ادامه و تسویه حساب <ArrowLeft size={18} /></Link>
            <div className="flex items-center justify-center gap-4 text-xs text-slate-500 pt-2">
              <span className="flex items-center gap-1"><ShieldCheck size={14} /> پرداخت امن</span>
              <span className="flex items-center gap-1"><Truck size={14} /> ارسال سریع</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
