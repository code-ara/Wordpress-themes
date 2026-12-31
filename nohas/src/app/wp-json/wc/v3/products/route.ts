import { getAllProducts, getCategories } from "@/lib/queries";
import { discountPercent } from "@/lib/format";

export const dynamic = "force-dynamic";

/**
 * Endpoint سازگار با ساختار خروجی REST API ووکامرس (WooCommerce REST API v3)
 * برای اتصال به افزونه‌های وردپرس یا همگام‌سازی کاتالوگ نُحاس.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const catFilter = searchParams.get("category");
  const search = (searchParams.get("search") ?? "").trim();
  const perPage = Math.min(100, Math.max(1, Number(searchParams.get("per_page")) || 24));

  const [all, cats] = await Promise.all([getAllProducts(), getCategories()]);
  const filtered = all
    .filter((p) => !catFilter || p.categorySlug === catFilter)
    .filter(
      (p) =>
        !search ||
        p.name.includes(search) ||
        p.subtitle.includes(search) ||
        p.description.includes(search),
    )
    .slice(0, perPage);

  const wcProducts = filtered.map((p, idx) => {
    const category = cats.find((c) => c.slug === p.categorySlug);
    const off = discountPercent(p.price, p.oldPrice);
    return {
      id: 1000 + idx,
      name: p.name,
      slug: p.slug,
      permalink: `https://nohas.example/product/${p.slug}`,
      type: p.colors.length > 1 ? "variable" : "simple",
      status: "publish",
      featured: p.isBestseller,
      description: `<p>${p.description}</p><p>${p.story}</p>`,
      short_description: `<p>${p.subtitle}</p>`,
      sku: p.sku,
      price: String(p.price),
      regular_price: String(p.oldPrice ?? p.price),
      sale_price: off > 0 ? String(p.price) : "",
      currency: "IRT",
      on_sale: off > 0,
      stock_status: p.stock > 0 ? "instock" : "outofstock",
      stock_quantity: p.stock,
      average_rating: String(p.rating.toFixed(2)),
      review_count: p.reviewsCount,
      categories: category
        ? [{ id: category.sortOrder, name: category.name, slug: category.slug }]
        : [],
      images: p.images.map((src, i) => ({
        id: idx * 10 + i,
        src,
        name: `${p.name} ${i + 1}`,
        alt: p.name,
      })),
      attributes: [
        {
          id: 1,
          name: "جنس",
          options: p.materials,
        },
      ],
      meta_data: [
        { key: "_weight_fa", value: p.weight },
        { key: "_origin", value: p.origin },
      ],
    };
  });

  return Response.json(wcProducts, {
    headers: {
      "X-WC-Products-Count": String(wcProducts.length),
      "Access-Control-Allow-Origin": "*",
    },
  });
}
