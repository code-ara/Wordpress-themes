import { getAllProducts, getCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);
  return Response.json({ count: products.length, products, categories });
}
