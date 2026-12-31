import type { ReactNode } from "react";
import { GoldTicker } from "@/components/gold-ticker";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCategories, getRate } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  const [categories, rate] = await Promise.all([getCategories(), getRate()]);
  const navCategories = categories.map((category) => ({
    slug: category.slug,
    name: category.name,
    icon: category.icon,
  }));

  return (
    <div className="flex min-h-screen flex-col">
      <GoldTicker
        rate={{
          gram18: rate.gram18,
          gram21: rate.gram21,
          gram24: rate.gram24,
          mesghal: rate.mesghal,
          coin: rate.coin,
          changePercent: rate.changePercent,
          source: rate.source,
          updatedAt: formatDate(rate.updatedAt),
        }}
      />
      <SiteHeader categories={navCategories} />
      <main className="flex-1">{children}</main>
      <SiteFooter categories={navCategories} />

      <a
        href="tel:02155667788"
        className="fixed bottom-6 right-6 z-50 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-2xl shadow-xl"
        aria-label="تماس با فروشگاه"
      >
        ☎
      </a>
    </div>
  );
}
