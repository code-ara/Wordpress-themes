import type { Metadata } from "next";
import { CatalogView } from "@/components/CatalogView";
import { getPriceBounds, listCategories, queryProducts } from "@/lib/queries";
import { pageSizeFor, parseState, searchParamsToURL } from "@/lib/shop";
import type { ProductQuery } from "@/lib/types";

export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SP>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const bounds = await getPriceBounds();
  const state = parseState(searchParamsToURL(sp), bounds);
  const categories = await listCategories();
  const active = categories.find((c) => c.slug === state.category);

  const title = active
    ? `خرید ${active.name}`
    : state.q
      ? `نتایج جستجوی «${state.q}»`
      : "فروشگاه لوازم خانگی برقام";

  return {
    title,
    description:
      active?.tagline ??
      "خرید اینترنتی لوازم خانگی برقی با گارانتی معتبر، نصب تخصصی و ارسال سراسری.",
  };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const sp = await searchParams;
  const [bounds, categories] = await Promise.all([getPriceBounds(), listCategories()]);
  const state = parseState(searchParamsToURL(sp), bounds);

  const { items, total, brands } = await queryProducts({
    q: state.q || undefined,
    category: state.category === "all" ? undefined : state.category,
    brands: state.brands.length ? state.brands : undefined,
    min: state.min || undefined,
    max: state.max || undefined,
    inStock: state.inStock,
    isNew: state.isNew,
    sort: state.sort as ProductQuery["sort"],
    page: state.page,
    pageSize: pageSizeFor(state),
  } satisfies ProductQuery);

  return (
    <CatalogView
      state={state}
      items={items}
      total={total}
      brands={brands}
      categories={categories}
      bounds={{ min: bounds.min || 1_000_000, max: bounds.max || 100_000_000 }}
    />
  );
}
