import type { Metadata } from "next";
import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { PageHead } from "@/components/admin/ui";
import { listCategoriesBasic } from "@/lib/admin-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "افزودن محصول" };

const BLANK: Record<string, string> = {
  id: "",
  name: "",
  slug: "",
  categoryId: "",
  price: "",
  salePrice: "",
  stock: "1",
  sizes: "",
  colors: "",
  images: "",
  specs: "",
  description: "",
  featured: "",
  isActive: "1",
};

export default async function NewProductPage() {
  const categories = await listCategoriesBasic();
  return (
    <>
      <Link href="/admin/products" className="text-sm text-muted underline underline-offset-4 hover:text-ink">
        بازگشت به محصولات
      </Link>
      <div className="mt-3">
        <PageHead title="افزودن محصول" />
      </div>
      <ProductForm initial={BLANK} categories={categories} isEdit={false} />
    </>
  );
}
