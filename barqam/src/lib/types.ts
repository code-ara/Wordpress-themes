import type { SpecGroup } from "@/db/schema";

export type ProductCardData = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  price: number;
  oldPrice: number | null;
  stock: number;
  rating: number;
  reviewCount: number;
  image: string | null;
  images: string[];
  badges: string[];
  isNew: boolean;
  bestSeller: boolean;
  energyLabel: string | null;
  warranty: string | null;
  colorName: string | null;
  shortDescription: string | null;
  categoryName?: string | null;
  categorySlug?: string | null;
};

export type ProductDetail = ProductCardData & {
  sku: string;
  description: string | null;
  specs: SpecGroup[];
  installmentEligible: boolean;
  soldCount: number;
  views: number;
  categoryId: number;
  featured: boolean;
  createdAt: string | Date;
};

export type CategoryData = {
  id: number;
  name: string;
  slug: string;
  tagline: string | null;
  icon: string;
  image: string | null;
  count: number;
};

export type ProductQuery = {
  q?: string;
  category?: string;
  brands?: string[];
  min?: number;
  max?: number;
  sort?: "popular" | "newest" | "cheapest" | "expensive" | "rating" | "discount";
  inStock?: boolean;
  isNew?: boolean;
  page?: number;
  pageSize?: number;
};

export type ReviewData = {
  id: number;
  author: string;
  city: string | null;
  rating: number;
  title: string | null;
  body: string;
  pros: string[];
  cons: string[];
  verified: boolean;
  createdAt: Date | string;
};

/** یک ردیف کاتالوگ برای فیلتر و مرتب‌سازی سمت مرورگر (حالت استاتیک) */
export type CatalogItem = ProductCardData & {
  sku: string;
  soldCount: number;
  createdAt: string;
};
