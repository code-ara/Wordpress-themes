import { getProductsWithSpecs } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const ids = (sp.get("ids") ?? "")
    .split(",")
    .map((v) => Number(v))
    .filter((v) => Number.isFinite(v) && v > 0)
    .slice(0, 6);
  const items = await getProductsWithSpecs(ids);
  return Response.json({ ok: true, items });
}
