import { NextResponse, type NextRequest } from "next/server";

import { getProductsBySlugs } from "@/lib/queries";
import { toProductData } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { slugs?: unknown };
    const slugs = Array.isArray(body.slugs)
      ? body.slugs.filter((slug): slug is string => typeof slug === "string").slice(0, 60)
      : [];

    const rows = await getProductsBySlugs(slugs);
    const bySlug = new Map(rows.map((row) => [row.slug, row]));
    const ordered = slugs.map((slug) => bySlug.get(slug)).filter(Boolean);

    return NextResponse.json({ items: ordered.map((row) => toProductData(row!)) });
  } catch {
    return NextResponse.json({ items: [] });
  }
}
