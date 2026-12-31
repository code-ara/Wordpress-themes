import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { isAdminAuthenticated } from "@/lib/session";
import { slugify } from "@/lib/format";
import { desc } from "drizzle-orm";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(posts)
      .orderBy(desc(posts.publishedAt));
    return NextResponse.json({ posts: rows });
  } catch (err) {
    console.error("GET /api/posts error:", err);
    return NextResponse.json(
      { error: "خطا در بارگذاری مقالات" },
      { status: 500 }
    );
  }
}

const createPostSchema = z.object({
  title: z.string().min(5),
  excerpt: z.string().min(10),
  content: z.string().min(20),
  category: z.string().min(2),
  authorName: z.string().min(2),
  imageUrl: z.string().min(1).default("/images/hero-medical.jpg"),
  readTimeMinutes: z.coerce.number().int().min(1).max(60).default(5),
});

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "اطلاعات نوشته کامل نیست" },
        { status: 400 }
      );
    }

    const uniqueSlug = `${slugify(parsed.data.title)}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const [created] = await db
      .insert(posts)
      .values({
        ...parsed.data,
        slug: uniqueSlug,
      })
      .returning();

    return NextResponse.json({ post: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/posts error:", err);
    return NextResponse.json(
      { error: "خطا در انتشار نوشته" },
      { status: 500 }
    );
  }
}
