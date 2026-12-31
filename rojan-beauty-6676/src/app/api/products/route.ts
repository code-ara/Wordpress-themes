import { NextResponse, type NextRequest } from "next/server";

import { searchProducts } from "@/lib/queries";
import { toProductData } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const toNumber = (value: string | null) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  };

  const sortRaw = params.get("sort") ?? "bestselling";
  const allowedSorts = [
    "newest",
    "bestselling",
    "cheapest",
    "expensive",
    "popular",
    "discount",
  ] as const;
  const sort = (allowedSorts as readonly string[]).includes(sortRaw)
    ? (sortRaw as (typeof allowedSorts)[number])
    : "bestselling";

  const result = await searchProducts({
    q: params.get("q") ?? undefined,
    category: params.get("category") ?? undefined,
    brands: params.getAll("brand").length ? params.getAll("brand") : undefined,
    tags: params.getAll("tag").length ? params.getAll("tag") : undefined,
    min: toNumber(params.get("min")),
    max: toNumber(params.get("max")),
    sort,
    inStock: params.get("inStock") === "1",
    page: toNumber(params.get("page")) ?? 1,
    perPage: Math.min(48, toNumber(params.get("perPage")) ?? 12),
  });

  return NextResponse.json({
    items: result.items.map(toProductData),
    total: result.total,
    page: result.page,
    pages: result.pages,
  });
}
