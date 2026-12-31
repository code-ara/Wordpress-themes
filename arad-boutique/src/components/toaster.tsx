"use client";

import { CircleCheck, TriangleAlert, X } from "lucide-react";
import { useStore } from "./store-context";

export function Toaster() {
  const { toasts, dismissToast } = useStore();
  if (!toasts.length) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[100] flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`animate-toast pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-lg px-4 py-3 text-sm text-white shadow-2xl ${
            t.type === "error" ? "bg-red-700" : "bg-ink"
          }`}
        >
          {t.type === "error" ? (
            <TriangleAlert size={18} className="shrink-0" />
          ) : (
            <CircleCheck size={18} className="shrink-0 text-brand-300" />
          )}
          <span className="flex-1 leading-6">{t.message}</span>
          <button onClick={() => dismissToast(t.id)} aria-label="بستن" className="opacity-70 hover:opacity-100">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
