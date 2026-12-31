import type { ProductColor } from "@/db/schema";

export type { ProductColor };

export type CardProduct = {
  id: number;
  slug: string;
  name: string;
  image: string;
  image2: string | null;
  price: number;
  salePrice: number | null;
  categoryName: string | null;
  ratingAvg: number;
  ratingCount: number;
  colors: ProductColor[];
  sizes: string[];
  stock: number;
  isNew: boolean;
};

export type NavCategory = {
  id: number;
  slug: string;
  name: string;
  description: string;
  image: string;
  count: number;
};

export type ProductDetail = CardProduct & {
  images: string[];
  shortDescription: string;
  description: string;
  sku: string;
  material: string;
  brand: string;
  categorySlug: string | null;
};
