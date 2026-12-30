import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: ReactNode }) {
  let categories: { id: number; name: string; slug: string; icon: string }[] = [];
  try {
    categories = (await getCategories()).map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      icon: category.icon,
    }));
  } catch {
    categories = [];
  }

  const admin = await isAdmin();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader categories={categories} isAdmin={admin} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
