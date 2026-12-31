import { searchProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return Response.json({ items: [] });
  const items = await searchProducts(q.slice(0, 80), 6);
  return Response.json({ items });
}
