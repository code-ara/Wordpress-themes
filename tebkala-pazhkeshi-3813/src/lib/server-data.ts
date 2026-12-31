import { db } from "@/db";
import * as schema from "@/db/schema";
import { products as catalogProducts, categories as catalogCategories, brands as catalogBrands, posts as catalogPosts } from "./catalog";

export async function getProductsFromDb() {
  try {
    const rows = await db.select().from(schema.products);
    if (rows && rows.length > 0) {
      return rows.map((r) => ({
        slug: r.slug,
        name: r.name,
        shortDesc: r.shortDesc ?? "",
        description: r.description ?? "",
        categorySlug: r.categorySlug ?? "diagnostic",
        categoryName: catalogCategories.find((c) => c.slug === r.categorySlug)?.name ?? "تشخیصی و معاینه",
        brandSlug: r.brandSlug ?? "zenith",
        brandName: catalogBrands.find((b) => b.slug === r.brandSlug)?.name ?? r.brandSlug ?? "",
        price: r.price ?? 0,
        comparePrice: r.comparePrice ?? undefined,
        sku: r.sku ?? "",
        stock: r.stock ?? 0,
        image: r.image ?? "",
        gallery: (r.gallery as string[]) ?? [],
        rating: r.rating ?? 4.5,
        reviewsCount: r.reviewsCount ?? 0,
        soldCount: r.soldCount ?? 0,
        isFeatured: r.isFeatured ?? false,
        isNew: r.isNew ?? false,
        isOnSale: r.isOnSale ?? false,
        tags: r.tags ?? "",
        specs: (r.specs as Record<string, string>) ?? {},
      }));
    }
  } catch {}
  return catalogProducts;
}

export async function getOrdersFromDb() {
  try {
    const rows = await db.select().from(schema.orders);
    return rows.reverse();
  } catch {
    return [];
  }
}
