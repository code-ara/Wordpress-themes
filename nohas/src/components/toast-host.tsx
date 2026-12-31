"use client";

import { ArrowUpLeft, X } from "lucide-react";
import { useShop } from "@/components/shop-provider";

export function ToastHost() {
  const { toasts, dismissToast, setCartOpen } = useShop();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-3"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto relative flex items-center gap-3 border border-ink bg-paper p-3 pr-5 text-ink hard-shadow overflow-hidden"
        >
          {/* خط خاک‌رسی توست */}
          <span className="absolute top-0 bottom-0 right-0 w-2 bg-clay" aria-hidden="true" />
          {t.image && (
            <div className="h-14 w-14 shrink-0 overflow-hidden border border-ink/30 bg-paper-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.image} alt={t.title} className="h-full w-full object-cover" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-clay">به سبد افزوده شد</p>
            <p className="mt-0.5 truncate font-serif text-base font-bold leading-6">{t.title}</p>
            <p className="text-[11px] text-ink-soft">{t.subtitle}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <button
              onClick={() => dismissToast(t.id)}
              aria-label="بستن اعلان"
              className="p-0.5 text-ink-soft hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => {
                dismissToast(t.id);
                setCartOpen(true);
              }}
              className="flex items-center gap-0.5 text-xs font-bold text-clay underline decoration-2 underline-offset-4 hover:text-ink"
            >
              سبد
              <ArrowUpLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
