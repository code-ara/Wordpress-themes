import Link from "next/link";
import type { ReactNode } from "react";
import { eq, sql } from "drizzle-orm";
import { LogOut, MessageSquare, Plus, Store } from "lucide-react";
import { db } from "@/db";
import { orders, reviews } from "@/db/schema";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { requireAdmin } from "@/lib/admin-auth";
import { toFaDigits } from "@/lib/format";
import { ensureSeeded } from "@/lib/seed";
import { logoutAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  await ensureSeeded();
  const [[processing], [pendingReviews]] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(orders).where(eq(orders.status, "processing")),
    db.select({ n: sql<number>`count(*)::int` }).from(reviews).where(eq(reviews.approved, false)),
  ]);

  const barLink = "flex h-8 items-center gap-1.5 px-2.5 transition hover:bg-[#2c3338] hover:text-[#72aee6]";

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 flex h-8 items-center justify-between bg-[#1d2327] text-[13px] text-[#f0f0f1]">
        <div className="flex h-full items-center">
          <Link href="/admin" className={`${barLink} font-serif font-bold tracking-widest`} title="پیشخوان">
            A
          </Link>
          <Link href="/" target="_blank" className={barLink}>
            <Store size={15} />
            <span className="hidden sm:inline">بوتیک آراد</span>
          </Link>
          <Link href="/admin/reviews?status=pending" className={barLink} title="دیدگاه‌های در انتظار">
            <MessageSquare size={15} />
            {toFaDigits(pendingReviews.n)}
          </Link>
          <Link href="/admin/products/new" className={barLink}>
            <Plus size={15} />
            <span className="hidden sm:inline">تازه</span>
          </Link>
        </div>
        <div className="flex h-full items-center">
          <span className="hidden px-2.5 sm:inline">سلام، مدیر فروشگاه</span>
          <form action={logoutAction}>
            <button className={barLink}>
              <LogOut size={14} />
              خروج
            </button>
          </form>
        </div>
      </div>

      <AdminSidebar processing={processing.n} pendingReviews={pendingReviews.n} />

      <div className="ps-9 pt-8 md:ps-40">
        <div className="min-h-[calc(100vh-80px)] px-3 py-5 sm:px-5">{children}</div>
        <footer className="px-5 pb-5 text-xs text-[#646970]">
          سپاس‌گزاریم که فروشگاه خود را با پیشخوان آراد مدیریت می‌کنید. — نسخه ۱٫۰
        </footer>
      </div>
    </>
  );
}
