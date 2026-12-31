import type { MetadataRoute } from "next";
import { listCategories, listPosts } from "@/lib/queries";
import { queryProducts } from "@/lib/queries";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/products`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${BASE}/cart`, priority: 0.5 },
    { url: `${BASE}/checkout`, priority: 0.5 },
    { url: `${BASE}/compare`, priority: 0.4 },
    { url: `${BASE}/wishlist`, priority: 0.4 },
    { url: `${BASE}/track`, priority: 0.6 },
    { url: `${BASE}/installment`, priority: 0.7 },
    { url: `${BASE}/blog`, priority: 0.7 },
    { url: `${BASE}/about`, priority: 0.5 },
    { url: `${BASE}/contact`, priority: 0.5 },
  ];

  let categoryRoutes: MetadataRoute.Sitemap = [];
  let productRoutes: MetadataRoute.Sitemap = [];
  let postRoutes: MetadataRoute.Sitemap = [];

  try {
    const [categories, { items }, posts] = await Promise.all([
      listCategories(),
      queryProducts({ pageSize: 48, sort: "popular" }),
      listPosts(),
    ]);

    categoryRoutes = categories.map((c) => ({
      url: `${BASE}/products?category=${c.slug}`,
      changeFrequency: "daily",
      priority: 0.8,
    }));

    productRoutes = items.map((p) => ({
      url: `${BASE}/product/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    }));

    postRoutes = posts.map((p) => ({
      url: `${BASE}/blog/${p.slug}`,
      changeFrequency: "weekly",
      priority: 0.6,
    }));
  } catch {
    /* database unavailable during build */
  }

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...postRoutes];
}
