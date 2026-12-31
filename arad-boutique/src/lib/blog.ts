import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { posts, type Post } from "@/db/schema";
import { IS_STATIC } from "./format";
import { ensureSeeded } from "./seed";
import { STATIC_POSTS } from "./static-catalog";

export async function getPosts(limit = 50): Promise<Post[]> {
  if (IS_STATIC) return STATIC_POSTS.slice(0, limit);
  await ensureSeeded();
  return db.select().from(posts).where(eq(posts.status, "publish")).orderBy(desc(posts.createdAt)).limit(limit);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  if (IS_STATIC) return STATIC_POSTS.find((p) => p.slug === slug) ?? null;
  await ensureSeeded();
  const [row] = await db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.status, "publish")))
    .limit(1);
  return row ?? null;
}

export async function getOtherPosts(id: number, limit = 3): Promise<Post[]> {
  if (IS_STATIC) return STATIC_POSTS.filter((p) => p.id !== id).slice(0, limit);
  return db
    .select()
    .from(posts)
    .where(and(eq(posts.status, "publish"), ne(posts.id, id)))
    .orderBy(desc(posts.createdAt))
    .limit(limit);
}
