import type { ProductSpec } from "@/db/schema";

export type ProductPayload = {
  name?: string;
  slug?: string;
  brand?: string;
  categoryId?: number;
  price?: number;
  salePrice?: number | null;
  stock?: number;
  shortDescription?: string;
  description?: string;
  imageUrl?: string;
  badge?: string | null;
  isFeatured?: boolean;
  isActive?: boolean;
  specs?: ProductSpec[];
  colors?: string[];
};

export function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function normalizePayload(payload: ProductPayload) {
  const name = (payload.name ?? "").trim();
  const price = Math.round(Number(payload.price));
  const stock = Math.max(0, Math.round(Number(payload.stock)));
  const categoryId = Number(payload.categoryId);

  if (name.length < 3) return { error: "نام محصول باید حداقل ۳ کاراکتر باشد." };
  if (!Number.isFinite(price) || price <= 0) return { error: "قیمت محصول معتبر نیست." };
  if (!Number.isInteger(categoryId) || categoryId <= 0)
    return { error: "دسته‌بندی محصول را انتخاب کنید." };

  const salePriceRaw = payload.salePrice;
  const salePrice =
    salePriceRaw === null || salePriceRaw === undefined || Number(salePriceRaw) <= 0
      ? null
      : Math.round(Number(salePriceRaw));

  return {
    values: {
      name,
      slug: slugify(payload.slug || name) || `product-${Date.now()}`,
      brand: (payload.brand ?? "").trim(),
      categoryId,
      price,
      salePrice,
      stock,
      shortDescription: (payload.shortDescription ?? "").trim(),
      description: (payload.description ?? "").trim(),
      imageUrl: (payload.imageUrl ?? "/images/phone-black.jpg").trim() || "/images/phone-black.jpg",
      badge: payload.badge ? payload.badge.trim() : null,
      isFeatured: Boolean(payload.isFeatured),
      isActive: payload.isActive === undefined ? true : Boolean(payload.isActive),
      specs: Array.isArray(payload.specs)
        ? payload.specs.filter((spec) => spec?.label?.trim() && spec?.value?.trim())
        : [],
      colors: Array.isArray(payload.colors)
        ? payload.colors.map((color) => color.trim()).filter(Boolean)
        : [],
    },
  };
}
