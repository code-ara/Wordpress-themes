import { listAllProductDetails, listCoupons, listOrdersWithItems } from "@/lib/queries";

// Static export: this file is emitted as /catalog.json and is the data source of
// the browser-side demo bridge (search suggestions, coupons, compare, order tracking).
export const dynamic = "force-static";

export async function GET() {
  const [products, coupons, orders] = await Promise.all([
    listAllProductDetails(),
    listCoupons(),
    listOrdersWithItems(10),
  ]);
  return Response.json({ products, coupons, orders });
}
