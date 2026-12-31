import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAllProducts, getBestsellers, getCategories, getPosts } from "@/lib/queries";
import { Hero } from "@/components/home/hero";
import { CategoryDoors } from "@/components/home/category-doors";
import { TypographyWall } from "@/components/home/typography-wall";
import { ThreePanels } from "@/components/home/three-panels";
import { SignatureKnife } from "@/components/home/signature-knife";
import { Stats } from "@/components/home/stats";
import { Workshop } from "@/components/home/workshop";
import { Ticker } from "@/components/home/ticker";
import { JournalInstagram } from "@/components/home/journal-instagram";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [all, cats, posts, bestsellers] = await Promise.all([
    getAllProducts(),
    getCategories(),
    getPosts(),
    getBestsellers(6),
  ]);

  const signature =
    all.find((p) => p.slug === "chef-knife-ostad") ?? all[0];

  return (
    <>
      <Hero />
      <CategoryDoors categories={cats} />
      <TypographyWall items={all} />
      <ThreePanels />
      <SignatureKnife product={signature} />

      {/* شش پرفروش */}
      <section className="border-b border-ink bg-paper-2 py-20 md:py-28">
        <div className="mx-auto max-w-[1360px] px-5 md:px-10">
          <Reveal>
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-bold tracking-widest text-clay">محبوبِ سفره‌های ایران</p>
                <h2 className="mt-3 font-serif text-4xl font-bold md:text-6xl">شش تکه‌ای که همیشه زود تمام می‌شوند</h2>
              </div>
              <Link
                href="/shop?sort=popular"
                className="group inline-flex items-center gap-2 border border-ink bg-paper px-5 py-3 text-xs font-bold transition-all hover:bg-ink hover:text-paper"
              >
                رفتن به همه‌ی {all.length} محصول
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              </Link>
            </div>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {bestsellers.map((p, i) => (
              <Reveal key={p.slug} delay={(i % 3) * 100}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Stats />
      <Workshop />
      <Ticker />
      <JournalInstagram posts={posts} />
    </>
  );
}
