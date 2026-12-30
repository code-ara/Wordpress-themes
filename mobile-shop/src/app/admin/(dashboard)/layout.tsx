import type { ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col bg-[#f2f3f9] lg:flex-row">
      <AdminSidebar />
      <div className="flex-1">
        <header className="flex items-center justify-between gap-3 border-b border-ink-100 bg-white px-5 py-4">
          <div>
            <p className="text-sm font-extrabold text-ink-900">پیشخوان مدیریت</p>
            <p className="mt-0.5 text-[11px] text-ink-600/50">
              مدیریت محصولات، سفارش‌ها و گزارش‌های فروشگاه
            </p>
          </div>
          <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700">
            ● فروشگاه فعال است
          </span>
        </header>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
