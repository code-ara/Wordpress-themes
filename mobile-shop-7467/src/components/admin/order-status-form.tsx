"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ORDER_STATUS_LABELS } from "@/lib/format";

const statuses = ["pending", "processing", "shipped", "delivered", "canceled"];

export function OrderStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: number;
  currentStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setMessage(data.error ?? "تغییر وضعیت انجام نشد.");
        return;
      }
      setMessage("وضعیت سفارش به‌روزرسانی شد.");
      router.refresh();
    } catch {
      setMessage("ارتباط با سرور برقرار نشد.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="flex-1 rounded-xl border border-ink-100 bg-white px-3 py-2.5 text-xs font-semibold outline-none focus:border-brand-400"
        >
          {statuses.map((item) => (
            <option key={item} value={item}>
              {ORDER_STATUS_LABELS[item] ?? item}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={save}
          disabled={saving || status === currentStatus}
          className="rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-brand-600 disabled:opacity-50"
        >
          {saving ? "در حال ذخیره..." : "ثبت وضعیت"}
        </button>
      </div>
      {message && <p className="text-[11px] font-semibold text-emerald-600">{message}</p>}
    </div>
  );
}
