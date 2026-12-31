"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { categories, orderItems, orders, products, reviews, type ProductColor, type ProductSpec } from "@/db/schema";
import { createAdminSession, destroyAdminSession, requireAdmin, verifyPassword } from "@/lib/auth";
import { toEn } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/shop-config";

/* ───────────────────────── Session ───────────────────────── */

export type LoginState = { error?: string } | null;

const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const attempts = new Map<string, { count: number; first: number }>();

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const now = Date.now();
  const record = attempts.get(ip);
  const live = record && now - record.first < WINDOW_MS ? record : null;

  if (live && live.count >= MAX_ATTEMPTS) {
    return { error: "تعداد تلاش‌های ناموفق زیاد بود. ده دقیقهٔ دیگر دوباره امتحان کنید." };
  }
  if (!password || !verifyPassword(password)) {
    attempts.set(ip, live ? { count: live.count + 1, first: live.first } : { count: 1, first: now });
    await new Promise((resolve) => setTimeout(resolve, 400));
    return { error: "رمز عبور درست نیست." };
  }

  attempts.delete(ip);
  await createAdminSession();
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}

/* ───────────────────────── Products ───────────────────────── */

export type ProductFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

function parseInteger(input: string): number | null {
  const clean = toEn(input).replace(/[,٬\s]/g, "");
  if (!/^\d{1,10}$/.test(clean)) return null;
  const n = Number(clean);
  return n <= 2_000_000_000 ? n : null;
}

export async function saveProductAction(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  await requireAdmin();

  const v = (key: string) => String(formData.get(key) ?? "").trim();
  const values: Record<string, string> = {
    id: v("id"),
    name: v("name"),
    slug: v("slug"),
    categoryId: v("categoryId"),
    price: v("price"),
    salePrice: v("salePrice"),
    stock: v("stock"),
    sizes: v("sizes"),
    colors: v("colors"),
    images: v("images"),
    specs: v("specs"),
    description: v("description"),
    featured: formData.get("featured") ? "1" : "",
    isActive: formData.get("isActive") ? "1" : "",
  };
  const fe: Record<string, string> = {};

  const id = values.id ? Number(values.id) : null;
  if (id !== null && (!Number.isInteger(id) || id <= 0)) return { error: "محصول پیدا نشد.", values };

  const name = values.name.slice(0, 120);
  if (name.length < 3) fe.name = "نام محصول را بنویسید (دست‌کم ۳ حرف).";

  let slug = values.slug.toLowerCase().replace(/[\s_]+/g, "-").slice(0, 80);
  if (!slug) slug = `product-${Date.now().toString(36)}`;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    fe.slug = "نامک فقط می‌تواند حروف کوچک انگلیسی، عدد و خط تیره داشته باشد.";
  }

  const categoryId = Number(values.categoryId);
  if (!Number.isInteger(categoryId) || categoryId <= 0) fe.categoryId = "دسته‌بندی را انتخاب کنید.";

  const price = parseInteger(values.price);
  if (price === null || price <= 0) fe.price = "قیمت را به تومان و فقط با عدد وارد کنید.";

  let salePrice: number | null = null;
  if (values.salePrice) {
    salePrice = parseInteger(values.salePrice);
    if (salePrice === null || salePrice <= 0 || (price !== null && salePrice >= price)) {
      fe.salePrice = "قیمت حراج باید عددی کمتر از قیمت اصلی باشد.";
    }
  }

  const stock = parseInteger(values.stock || "0");
  if (stock === null || stock > 100_000) fe.stock = "موجودی باید عددی صفر یا بیشتر باشد.";

  const sizes = [
    ...new Set(
      values.sizes
        .split(/[,،\n]/)
        .map((s) => toEn(s).trim().slice(0, 12))
        .filter(Boolean),
    ),
  ].slice(0, 20);

  const colors: ProductColor[] = [];
  for (const line of values.colors.split("\n")) {
    const text = line.trim();
    if (!text) continue;
    const parts = text.split("|").map((part) => part.trim());
    const hex = parts.find((part) => /^#[0-9a-fA-F]{6}$/.test(part));
    const colorName = parts.find((part) => part && part !== hex);
    if (!hex || !colorName) {
      fe.colors = "برای هر رنگ یک نام بنویسید، مثل «سرمه‌ای»، یا ردیف خالی را حذف کنید.";
      break;
    }
    colors.push({ name: colorName.slice(0, 30), hex: hex.toLowerCase() });
  }

  const images = values.images
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8);
  if (images.some((url) => !/^https:\/\/\S+$/.test(url) && !/^\/[^/]\S*$/.test(url))) {
    fe.images = "نشانی هر تصویر باید در یک خط باشد و با https:// شروع شود.";
  } else if (images.length === 0) {
    fe.images = "دست‌کم نشانی یک تصویر را وارد کنید.";
  }

  const specs: ProductSpec[] = [];
  for (const line of values.specs.split("\n")) {
    const text = line.trim();
    if (!text) continue;
    const at = text.indexOf(":");
    if (at <= 0 || at === text.length - 1) {
      fe.specs = "هر مشخصه را در یک خط و به شکل «عنوان: مقدار» بنویسید؛ مثل: جنس: ۱۰۰٪ پشم";
      break;
    }
    specs.push({ label: text.slice(0, at).trim().slice(0, 40), value: text.slice(at + 1).trim().slice(0, 120) });
  }

  if (!fe.slug) {
    const [clash] = await db
      .select({ id: products.id })
      .from(products)
      .where(id ? and(eq(products.slug, slug), ne(products.id, id)) : eq(products.slug, slug))
      .limit(1);
    if (clash) fe.slug = "این نامک برای محصول دیگری استفاده شده است.";
  }
  if (!fe.categoryId) {
    const [cat] = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, categoryId)).limit(1);
    if (!cat) fe.categoryId = "دسته‌بندی را انتخاب کنید.";
  }

  if (Object.keys(fe).length > 0) {
    return { error: "چند مورد نیاز به اصلاح دارد.", fieldErrors: fe, values };
  }

  const data = {
    name,
    slug,
    categoryId,
    description: values.description.slice(0, 2000),
    price: price!,
    salePrice,
    stock: stock!,
    sizes,
    colors,
    images,
    specs,
    featured: values.featured === "1",
    isActive: values.isActive === "1",
  };

  try {
    if (id) {
      const updated = await db.update(products).set(data).where(eq(products.id, id)).returning({ id: products.id });
      if (updated.length === 0) return { error: "این محصول دیگر وجود ندارد.", values };
    } else {
      await db.insert(products).values(data);
    }
  } catch (error) {
    console.error("saveProduct failed", error);
    return { error: "ذخیرهٔ محصول انجام نشد. دوباره تلاش کنید.", values };
  }

  revalidatePath("/admin/products");
  redirect(`/admin/products?saved=${id ? "updated" : "created"}`);
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id) && id > 0) {
    await db.delete(products).where(eq(products.id, id));
  }
  revalidatePath("/admin/products");
  redirect("/admin/products?saved=deleted");
}

/* ───────────────────────── Orders ───────────────────────── */

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "");
  if (!Number.isInteger(id) || id <= 0 || !ORDER_STATUSES.some((s) => s.id === status)) return;

  await db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, id)).for("update");
    if (!order || order.status === status) return;

    const wasCancelled = order.status === "cancelled";
    const willCancel = status === "cancelled";
    if (wasCancelled !== willCancel) {
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, id));
      for (const item of items) {
        if (!item.productId) continue;
        await tx
          .update(products)
          .set(
            willCancel
              ? {
                  stock: sql`${products.stock} + ${item.qty}`,
                  soldCount: sql`greatest(${products.soldCount} - ${item.qty}, 0)`,
                }
              : {
                  stock: sql`greatest(${products.stock} - ${item.qty}, 0)`,
                  soldCount: sql`${products.soldCount} + ${item.qty}`,
                },
          )
          .where(eq(products.id, item.productId));
      }
    }
    await tx.update(orders).set({ status }).where(eq(orders.id, id));
  });

  revalidatePath(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}?saved=1`);
}

/* ───────────────────────── Reviews ───────────────────────── */

export async function setReviewApprovedAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const approved = formData.get("approved") === "1";
  if (Number.isInteger(id) && id > 0) {
    await db.update(reviews).set({ approved }).where(eq(reviews.id, id));
  }
  revalidatePath("/admin/reviews");
}

export async function deleteReviewAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id) && id > 0) {
    await db.delete(reviews).where(eq(reviews.id, id));
  }
  revalidatePath("/admin/reviews");
}
