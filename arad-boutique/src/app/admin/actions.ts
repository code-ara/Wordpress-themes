"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, coupons, products, reviews } from "@/db/schema";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  adminSessionToken,
  getAdminCredentials,
  requireAdmin,
} from "@/lib/admin-auth";
import type { ProductInput } from "@/lib/admin-types";
import { slugify, toEnDigits } from "@/lib/format";
import { changeOrderStatus } from "@/lib/orders";

function back(path: string, params: Record<string, string> = {}): never {
  const qs = new URLSearchParams(params).toString();
  redirect(qs ? `${path}${path.includes("?") ? "&" : "?"}${qs}` : path);
}

function safeReturn(value: FormDataEntryValue | null, fallback: string): string {
  const v = typeof value === "string" ? value : "";
  return v.startsWith("/admin") ? v : fallback;
}

/* ---------------- Auth ---------------- */

export async function loginAction(_prev: { error: string }, formData: FormData): Promise<{ error: string }> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const creds = getAdminCredentials();
  if (username !== creds.username || password !== creds.password) {
    return { error: "نام کاربری یا رمز عبور وارد شده اشتباه است." };
  }
  const store = await cookies();
  store.set(ADMIN_COOKIE, adminSessionToken(), { ...(await adminCookieOptions()), maxAge: 60 * 60 * 24 * 7 });
  redirect("/admin");
}

export async function logoutAction() {
  const store = await cookies();
  store.set(ADMIN_COOKIE, "", { ...(await adminCookieOptions()), maxAge: 0 });
  redirect("/admin/login");
}

/* ---------------- Products ---------------- */

export async function saveProductAction(input: ProductInput): Promise<{ ok: boolean; error?: string; id?: number }> {
  await requireAdmin();
  const name = String(input.name ?? "").trim().slice(0, 200);
  if (name.length < 3) return { ok: false, error: "عنوان محصول باید حداقل ۳ کاراکتر باشد." };
  const price = Math.round(Number(input.price));
  if (!Number.isFinite(price) || price <= 0) return { ok: false, error: "قیمت عادی محصول را به‌درستی وارد کنید." };
  const salePrice = input.salePrice == null || Number(input.salePrice) === 0 ? null : Math.round(Number(input.salePrice));
  if (salePrice !== null && (!Number.isFinite(salePrice) || salePrice <= 0 || salePrice >= price)) {
    return { ok: false, error: "قیمت فروش ویژه باید عددی کمتر از قیمت عادی باشد." };
  }
  const stock = Math.max(0, Math.floor(Number(input.stock) || 0));
  const images = (input.images ?? [])
    .map((s) => String(s).trim())
    .filter((s) => /^(https?:\/\/|\/)/.test(s))
    .slice(0, 10);
  const sizes = [...new Set((input.sizes ?? []).map((s) => toEnDigits(String(s).trim())).filter(Boolean))].slice(0, 20);
  const colors = (input.colors ?? [])
    .map((c) => ({
      name: String(c.name ?? "").trim().slice(0, 40),
      hex: /^#[0-9a-fA-F]{6}$/.test(String(c.hex ?? "")) ? String(c.hex) : "#999999",
    }))
    .filter((c) => c.name)
    .slice(0, 12);

  let categoryId: number | null = input.categoryId ? Number(input.categoryId) : null;
  if (categoryId) {
    const [cat] = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, categoryId)).limit(1);
    if (!cat) categoryId = null;
  }

  const id = input.id ? Number(input.id) : undefined;
  const baseSlug = slugify(input.slug || "") || slugify(input.sku || "") || `product-${Date.now().toString(36)}`;
  let slug = baseSlug;
  for (let i = 0; i < 30; i++) {
    const candidate = i === 0 ? baseSlug : `${baseSlug}-${i + 1}`;
    const [clash] = await db
      .select({ id: products.id })
      .from(products)
      .where(id ? and(eq(products.slug, candidate), ne(products.id, id)) : eq(products.slug, candidate))
      .limit(1);
    if (!clash) {
      slug = candidate;
      break;
    }
  }

  const values = {
    name,
    slug,
    shortDescription: String(input.shortDescription ?? "").trim().slice(0, 1000),
    description: String(input.description ?? "").trim().slice(0, 10000),
    price,
    salePrice,
    categoryId,
    images,
    sizes,
    colors,
    stock,
    sku: String(input.sku ?? "").trim().slice(0, 60),
    material: String(input.material ?? "").trim().slice(0, 200),
    brand: String(input.brand ?? "").trim().slice(0, 100),
    featured: Boolean(input.featured),
    status: input.status === "draft" ? "draft" : "publish",
    updatedAt: new Date(),
  };

  let savedId: number;
  if (id) {
    const updated = await db.update(products).set(values).where(eq(products.id, id)).returning({ id: products.id });
    if (!updated.length) return { ok: false, error: "محصول مورد نظر یافت نشد." };
    savedId = id;
  } else {
    const [row] = await db.insert(products).values(values).returning({ id: products.id });
    savedId = row.id;
  }
  revalidatePath("/", "layout");
  return { ok: true, id: savedId };
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (id) await db.delete(products).where(eq(products.id, id));
  revalidatePath("/", "layout");
  back("/admin/products", { deleted: "1" });
}

export async function toggleFeaturedAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (id) {
    await db
      .update(products)
      .set({ featured: sql`not ${products.featured}` })
      .where(eq(products.id, id));
  }
  revalidatePath("/", "layout");
  back(safeReturn(formData.get("returnTo"), "/admin/products"));
}

/* ---------------- Orders ---------------- */

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "");
  const result = await changeOrderStatus(id, status);
  revalidatePath("/", "layout");
  back(`/admin/orders/${id}`, result.ok ? { updated: "1" } : { error: result.error });
}

/* ---------------- Coupons ---------------- */

export async function createCouponAction(formData: FormData) {
  await requireAdmin();
  const code = String(formData.get("code") ?? "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
  const type = formData.get("type") === "fixed" ? "fixed" : "percent";
  const amount = Number(toEnDigits(String(formData.get("amount") ?? "")));
  const minTotal = Number(toEnDigits(String(formData.get("minTotal") ?? "0"))) || 0;
  const description = String(formData.get("description") ?? "").trim().slice(0, 300);

  let error = "";
  if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
    error = "کد تخفیف باید ۳ تا ۴۰ کاراکتر و فقط شامل حروف انگلیسی، عدد، خط تیره یا زیرخط باشد.";
  } else if (!Number.isFinite(amount) || amount <= 0 || (type === "percent" && amount > 100)) {
    error = "مقدار تخفیف نامعتبر است (درصد باید بین ۱ تا ۱۰۰ باشد).";
  }
  if (!error) {
    const inserted = await db
      .insert(coupons)
      .values({ code, type, amount: Math.round(amount), minTotal: Math.max(0, Math.round(minTotal)), description })
      .onConflictDoNothing()
      .returning({ id: coupons.id });
    if (!inserted.length) error = "این کد تخفیف قبلاً ثبت شده است.";
  }
  revalidatePath("/admin/coupons");
  back("/admin/coupons", error ? { error } : { created: "1" });
}

export async function toggleCouponAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (id) {
    await db
      .update(coupons)
      .set({ active: sql`not ${coupons.active}` })
      .where(eq(coupons.id, id));
  }
  revalidatePath("/admin/coupons");
  back("/admin/coupons");
}

export async function deleteCouponAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (id) await db.delete(coupons).where(eq(coupons.id, id));
  revalidatePath("/admin/coupons");
  back("/admin/coupons", { deleted: "1" });
}

/* ---------------- Categories ---------------- */

export async function createCategoryAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim().slice(0, 100);
  const slug = slugify(String(formData.get("slug") ?? "")) || `cat-${Date.now().toString(36)}`;
  const description = String(formData.get("description") ?? "").trim().slice(0, 500);
  const image = String(formData.get("image") ?? "").trim();
  let error = "";
  if (name.length < 2) error = "نام دسته‌بندی را وارد کنید.";
  if (!error) {
    const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${categories.sortOrder}), 0)::int` }).from(categories);
    const inserted = await db
      .insert(categories)
      .values({
        name,
        slug,
        description,
        image: /^(https?:\/\/|\/)/.test(image) ? image : "/images/placeholder.svg",
        sortOrder: max + 1,
      })
      .onConflictDoNothing()
      .returning({ id: categories.id });
    if (!inserted.length) error = "دسته‌بندی با این نامک (slug) از قبل وجود دارد.";
  }
  revalidatePath("/", "layout");
  back("/admin/categories", error ? { error } : { created: "1" });
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (id) await db.delete(categories).where(eq(categories.id, id));
  revalidatePath("/", "layout");
  back("/admin/categories", { deleted: "1" });
}

/* ---------------- Reviews ---------------- */

async function recomputeRating(productId: number) {
  await db.execute(sql`
    update products set
      rating_avg = coalesce((select avg(rating) from reviews where product_id = ${productId} and approved = true), 0),
      rating_count = (select count(*) from reviews where product_id = ${productId} and approved = true)
    where id = ${productId}
  `);
}

export async function setReviewApprovalAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const approved = formData.get("approved") === "1";
  const [row] = await db.update(reviews).set({ approved }).where(eq(reviews.id, id)).returning({ productId: reviews.productId });
  if (row) await recomputeRating(row.productId);
  revalidatePath("/", "layout");
  back(safeReturn(formData.get("returnTo"), "/admin/reviews"));
}

export async function deleteReviewAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const [row] = await db.delete(reviews).where(eq(reviews.id, id)).returning({ productId: reviews.productId });
  if (row) await recomputeRating(row.productId);
  revalidatePath("/", "layout");
  back(safeReturn(formData.get("returnTo"), "/admin/reviews"));
}
