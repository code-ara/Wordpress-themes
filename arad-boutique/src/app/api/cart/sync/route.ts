import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";

export const dynamic = "force-dynamic";

/** Returns current price & stock of cart products so the client cart never shows stale data. */
export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "")
    .split(",")
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 50);
  if (!ids.length) return Response.json({ products: [] });
  const rows = await db
    .select({ id: products.id, price: products.price, salePrice: products.salePrice, stock: products.stock })
    .from(products)
    .where(and(inArray(products.id, ids), eq(products.status, "publish")));
  return Response.json({ products: rows });
}
