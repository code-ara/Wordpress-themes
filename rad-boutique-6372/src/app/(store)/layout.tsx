import type { ReactNode } from "react";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getCategories } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  const categories = (await getCategories()).map((c) => ({ slug: c.slug, name: c.name }));

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] bg-tape px-4 py-2 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-2 focus:right-2"
      >
        پرش به محتوای اصلی
      </a>
      <Header categories={categories} />
      <main id="main">{children}</main>
      <Footer categories={categories} />
      <CartDrawer />
    </>
  );
}
