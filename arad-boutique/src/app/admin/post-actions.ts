"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import type { PostInput } from "@/lib/admin-types";
import { slugify } from "@/lib/format";

export async function savePostAction(input: PostInput): Promise<{ ok: boolean; error?: string; id?: number }> {
  await requireAdmin();
  const title = String(input.title ?? "").trim().slice(0, 200);
  if (title.length < 3) return { ok: false, error: "عنوان نوشته باید حداقل ۳ کاراکتر باشد." };
  const content = String(input.content ?? "").trim().slice(0, 30000);
  if (content.length < 10) return { ok: false, error: "متن نوشته بسیار کوتاه است." };

  const id = input.id ? Number(input.id) : undefined;
  const base = slugify(input.slug || "") || `post-${Date.now().toString(36)}`;
  let slug = base;
  for (let i = 0; i < 30; i++) {
    const candidate = i === 0 ? base : `${base}-${i + 1}`;
    const [clash] = await db
      .select({ id: posts.id })
      .from(posts)
      .where(id ? and(eq(posts.slug, candidate), ne(posts.id, id)) : eq(posts.slug, candidate))
      .limit(1);
    if (!clash) {
      slug = candidate;
      break;
    }
  }

  const cover = String(input.cover ?? "").trim();
  const values = {
    title,
    slug,
    content,
    excerpt: String(input.excerpt ?? "").trim().slice(0, 600),
    cover: /^(https?:\/\/|\/)/.test(cover) ? cover : "",
    author: String(input.author ?? "").trim().slice(0, 80) || "تحریریه آراد",
    status: input.status === "draft" ? "draft" : "publish",
    updatedAt: new Date(),
  };

  let savedId: number;
  if (id) {
    const updated = await db.update(posts).set(values).where(eq(posts.id, id)).returning({ id: posts.id });
    if (!updated.length) return { ok: false, error: "نوشته مورد نظر یافت نشد." };
    savedId = id;
  } else {
    const [row] = await db.insert(posts).values(values).returning({ id: posts.id });
    savedId = row.id;
  }
  revalidatePath("/", "layout");
  return { ok: true, id: savedId };
}

export async function deletePostAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (id) await db.delete(posts).where(eq(posts.id, id));
  revalidatePath("/", "layout");
  redirect("/admin/posts?deleted=1");
}
