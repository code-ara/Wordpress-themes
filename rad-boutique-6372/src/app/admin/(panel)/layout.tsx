import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/controls";
import { LogoutIcon, StoreIcon } from "@/components/icons";
import { getPendingCounts } from "@/lib/admin-data";
import { requireAdmin, usingFallbackPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { default: "پیشخوان", template: "%s | پیشخوان راد" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const counts = await getPendingCounts();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="on-dark bg-flannel text-chalk lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between px-4 pt-4 lg:block lg:px-5 lg:pt-6">
          <Link href="/admin" className="flex items-baseline gap-2.5">
            <span className="display text-4xl font-bold">راد</span>
            <span className="text-xs text-white/55">پیشخوان</span>
          </Link>
          <div className="flex items-center gap-1 lg:hidden">
            <Link
              href="/"
              aria-label="دیدن فروشگاه"
              className="grid h-10 w-10 place-items-center rounded-[3px] text-white/75 hover:bg-white/10"
            >
              <StoreIcon />
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                aria-label="خروج"
                className="grid h-10 w-10 cursor-pointer place-items-center rounded-[3px] text-white/75 hover:bg-white/10"
              >
                <LogoutIcon />
              </button>
            </form>
          </div>
        </div>
        <div className="px-3 py-3 lg:mt-5 lg:flex-1 lg:py-0">
          <AdminNav counts={counts} />
        </div>
        <div className="hidden border-t border-white/10 p-3 lg:block">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-[3px] px-3 py-2.5 text-[15px] text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            <StoreIcon className="h-5 w-5" />
            دیدن فروشگاه
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center gap-3 rounded-[3px] px-3 py-2.5 text-[15px] text-white/75 transition-colors hover:bg-white/10 hover:text-white"
            >
              <LogoutIcon className="h-5 w-5" />
              خروج
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0">
        {usingFallbackPassword() && (
          <p className="border-b border-tape-deep/30 bg-tape/25 px-4 py-2.5 text-[13.5px] leading-7 sm:px-6 lg:px-10">
            پیشخوان هنوز با رمز پیش‌فرض باز می‌شود. پیش از انتشار سایت، متغیر محیطی{" "}
            <code dir="ltr" className="rounded bg-white/70 px-1.5 py-0.5 text-xs">
              ADMIN_PASSWORD
            </code>{" "}
            را تنظیم کنید.
          </p>
        )}
        <main className="px-4 py-6 sm:px-6 lg:px-10 lg:py-9">{children}</main>
      </div>
    </div>
  );
}
