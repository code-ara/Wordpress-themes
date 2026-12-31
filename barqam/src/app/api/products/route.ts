import { queryProducts } from "@/lib/queries";
import type { ProductQuery } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const brands = sp.getAll("brand");
  const query: ProductQuery = {
    q: sp.get("q") ?? undefined,
    category: sp.get("category") ?? undefined,
    brands: brands.length ? brands : undefined,
    min: sp.get("min") ? Number(sp.get("min")) : undefined,
    max: sp.get("max") ? Number(sp.get("max")) : undefined,
    sort: (sp.get("sort") as ProductQuery["sort"]) ?? "popular",
    inStock: sp.get("inStock") === "1",
    page: Math.max(1, Number(sp.get("page") ?? 1)),
    pageSize: Math.min(48, Math.max(4, Number(sp.get("pageSize") ?? 12))),
  };
  const result = await queryProducts(query);
  return Response.json(result);
}
