"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { goldRates, orders, products } from "@/db/schema";
import { login as doLogin, logout as doLogout } from "@/lib/auth";

export async function loginAction(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const ok = await doLogin(password);
  if (!ok) {
    return { ok: false, message: "رمز عبور نادرست است." };
  }
  revalidatePath("/admin");
  return { ok: true, message: "خوش آمدید." };
}

export async function logoutAction() {
  await doLogout();
  revalidatePath("/admin");
}

function slugify(value: string) {
  return value
    .trim()
    .replace(/[\s\u200c]+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .toLowerCase();
}

export async function createProductAction(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (title.length < 3) {
    return { ok: false, message: "عنوان محصول را کامل وارد کنید." };
  }

  const slugInput = String(formData.get("slug") ?? "").trim();
  const slug = slugInput ? slugify(slugInput) : `${slugify(title)}-${Date.now().toString(36)}`;
  const images = String(formData.get("images") ?? "")
    .split(/[\n,]+/)
    .map((row) => row.trim())
    .filter(Boolean);
  const tags = String(formData.get("tags") ?? "")
    .split(/[\n,]+/)
    .map((row) => row.trim())
    .filter(Boolean);

  const karat = Number(formData.get("karat") ?? 18) || 18;
  const stock = Number(formData.get("stock") ?? 1) || 0;

  try {
    await db.insert(products).values({
      slug,
      title,
      shortDesc: String(formData.get("shortDesc") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      categorySlug: String(formData.get("categorySlug") ?? "angoshtar"),
      karat,
      weight: (Number(formData.get("weight") ?? 0) || 0).toFixed(2),
      wagePercent: (Number(formData.get("wagePercent") ?? 7) || 0).toFixed(2),
      stonePrice: Math.max(0, Number(formData.get("stonePrice") ?? 0) || 0),
      makingFee: Math.max(0, Number(formData.get("makingFee") ?? 0) || 0),
      images: images.length ? images : ["https://images.pexels.com/photos/8306529/pexels-photo-8306529.jpeg?auto=compress&cs=tinysrgb&w=900&h=900&fit=crop"],
      tags,
      stock,
      isFeatured: formData.get("isFeatured") === "on",
      isNew: formData.get("isNew") === "on",
    });
    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidatePath("/");
    return { ok: true, message: `محصول «${title}» ثبت شد.` };
  } catch (error) {
    console.error("createProduct failed", error);
    return { ok: false, message: "ثبت محصول با خطا مواجه شد (احتمالاً نامک تکراری است)." };
  }
}

export async function updateStockAction(formData: FormData) {
  const id = Number(formData.get("id") ?? 0);
  const stock = Math.max(0, Number(formData.get("stock") ?? 0) || 0);
  if (!id) return { ok: false, message: "شناسه محصول نامعتبر است." };
  await db.update(products).set({ stock }).where(eq(products.id, id));
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true, message: "موجودی به‌روزرسانی شد." };
}

export async function deleteProductAction(formData: FormData) {
  const id = Number(formData.get("id") ?? 0);
  if (!id) return { ok: false, message: "شناسه محصول نامعتبر است." };
  await db.delete(products).where(eq(products.id, id));
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  revalidatePath("/");
  return { ok: true, message: "محصول حذف شد." };
}

export async function updateStockFormAction(formData: FormData): Promise<void> {
  await updateStockAction(formData);
}

export async function deleteProductFormAction(formData: FormData): Promise<void> {
  await deleteProductAction(formData);
}

export async function updateOrderStatusAction(formData: FormData) {
  const id = Number(formData.get("id") ?? 0);
  const status = String(formData.get("status") ?? "");
  if (!id || !status) return { ok: false, message: "اطلاعات ناقص است." };
  await db.update(orders).set({ status }).where(eq(orders.id, id));
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  return { ok: true, message: "وضعیت سفارش تغییر کرد." };
}

export async function updateRateAction(formData: FormData) {
  const gram18 = Math.max(0, Number(formData.get("gram18") ?? 0) || 0);
  const coin = Math.max(0, Number(formData.get("coin") ?? 0) || 0);
  const changePercent = Number(formData.get("changePercent") ?? 0) || 0;
  const source = String(formData.get("source") ?? "بازار داخلی تهران").trim();

  if (gram18 <= 0) {
    return { ok: false, message: "نرخ طلای ۱۸ عیار را وارد کنید." };
  }

  const gram24 = Math.round((gram18 * 24) / 18);
  const gram21 = Math.round((gram18 * 21) / 18);
  const mesghal = Math.round(gram24 * 4.6083);

  await db.insert(goldRates).values({
    gram18,
    gram21,
    gram24,
    mesghal,
    coin: coin || Math.round(gram24 * 11.9),
    source: source || "بازار داخلی تهران",
    changePercent: changePercent.toFixed(2),
  });

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/shop");
  return { ok: true, message: "نرخ طلا به‌روزرسانی شد و قیمت‌ها بازمحاسبه شدند." };
}
