"use client";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/data";

export default function CartDrawer() {
  const { items, isOpen, setOpen, updateQty, remove, total, count } = useCart();
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100]">
      <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
      <div className="absolute left-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-black flex items-center gap-2"><ShoppingCart size={20} /> سبد خرید ({count})</h3>
          <button onClick={() => setOpen(false)} className="p-2 hover:bg-slate-100 rounded-lg"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <ShoppingCart size={48} className="mx-auto mb-3 opacity-30" />
              <p>سبد خرید شما خالی است</p>
              <Link href="/shop" onClick={() => setOpen(false)} className="inline-block mt-4 bg-orange-600 text-white px-6 py-2 rounded-xl font-bold">شروع خرید</Link>
            </div>
          ) : (
            items.map((i) => (
              <div key={i.id} className="flex gap-3 border rounded-xl p-3">
                <img src={i.image} alt={i.name} className="w-20 h-20 object-cover rounded-lg" />
                <div className="flex-1">
                  <div className="text-sm font-medium line-clamp-2">{i.name}</div>
                  <div className="text-orange-600 font-bold text-sm mt-1">{formatPrice(i.price * i.qty)}</div>
                  <div className="flex items-center gap-2 mt-2">
                    <button onClick={() => updateQty(i.id, i.qty + 1)} className="w-7 h-7 border rounded-lg grid place-items-center"><Plus size={14} /></button>
                    <span className="w-8 text-center font-bold">{i.qty}</span>
                    <button onClick={() => updateQty(i.id, i.qty - 1)} className="w-7 h-7 border rounded-lg grid place-items-center"><Minus size={14} /></button>
                    <button onClick={() => remove(i.id)} className="mr-auto text-rose-600 p-1"><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        {items.length > 0 && (
          <div className="border-t p-4 space-y-3">
            <div className="flex justify-between font-bold"><span>جمع کل:</span><span className="text-orange-600">{formatPrice(total)}</span></div>
            <div className="text-xs text-slate-500">هزینه ارسال در مرحله تسویه محاسبه می‌شود. ارسال رایگان برای سفارش‌های بالای ۵۰۰ هزار تومان.</div>
            <div className="flex gap-2">
              <Link href="/cart" onClick={() => setOpen(false)} className="flex-1 text-center border py-3 rounded-xl font-bold">مشاهده سبد</Link>
              <Link href="/checkout" onClick={() => setOpen(false)} className="flex-1 text-center bg-orange-600 text-white py-3 rounded-xl font-bold">تسویه حساب</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
