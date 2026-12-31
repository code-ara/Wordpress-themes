import { searchSuggestions } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const items = await searchSuggestions(q, 6);
  return Response.json(
    items.map((i) => ({
      id: i.id,
      slug: i.slug,
      name: i.name,
      brand: i.brand,
      price: i.price,
      image: i.image,
    })),
  );
}
