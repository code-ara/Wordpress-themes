import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "افزودن محصول" };

export default async function NewProductPage() {
  const cats = await db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.sortOrder));
  return (
    <div>
      <h1 className="wp-h1 mb-4">افزودن محصول جدید</h1>
      <ProductForm
        categories={cats}
        initial={{
          name: "",
          slug: "",
          shortDescription: "",
          description: "",
          price: 0,
          salePrice: null,
          categoryId: cats[0]?.id ?? null,
          images: [],
          sizes: ["S", "M", "L", "XL", "XXL"],
          colors: [{ name: "مشکی", hex: "#141414" }],
          stock: 10,
          sku: "",
          material: "",
          brand: "آراد",
          featured: false,
          status: "publish",
        }}
      />
    </div>
  );
}
