import Link from "next/link";
import type { ReactNode } from "react";
import { AdminLogin } from "@/components/admin-login";
import { AdminNav } from "@/components/admin-nav";
import { logoutAction } from "@/app/admin/actions";
import { getDashboardStats } from "@/lib/data";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const authed = await isAdmin();
  if (!authed) {
    return <AdminLogin />;
  }

  const stats = await getDashboardStats();

  return (
    <div className="min-h-screen bg-[#f1f0f1] text-ink">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-ink px-4 py-2.5 text-[13px] text-cream">
        <div className="flex items-center gap-3">
          <span className="font-black gold-shine">پیشخوان وردپرسی نگین</span>
          <span className="hidden rounded-md bg-white/10 px-2 py-1 text-[11px] sm:inline">
            نسخه‌ی ۱.۴
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/" className="rounded-md bg-white/10 px-3 py-1.5 hover:bg-white/20">
            مشاهده‌ی سایت ↗
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-md bg-rose-600/80 px-3 py-1.5 font-bold hover:bg-rose-600"
            >
              خروج
            </button>
          </form>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1400px] flex-col gap-4 p-4 lg:flex-row">
        <aside className="w-full shrink-0 rounded-2xl bg-ink p-3 lg:sticky lg:top-4 lg:w-56">
          <AdminNav badges={{ orders: stats.orderCount, messages: stats.messageCount }} />
          <div className="mt-4 rounded-xl bg-white/5 p-3 text-[11px] leading-6 text-cream/70">
            💡 نرخ طلا را هر صبح از «نرخ طلا» به‌روز کنید؛ قیمت تمام محصولات به‌صورت خودکار
            بازمحاسبه می‌شود.
          </div>
        </aside>
        <main className="min-w-0 flex-1 space-y-6">{children}</main>
      </div>
    </div>
  );
}
