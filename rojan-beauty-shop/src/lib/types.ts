import type { ProductRow } from "@/lib/queries";

export type ProductData = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  ingredients: string | null;
  howToUse: string | null;
  price: number;
  oldPrice: number | null;
  stock: number;
  volume: string | null;
  images: string[];
  tags: string[];
  shades: { name: string; hex: string }[] | null;
  rating: number;
  reviewCount: number;
  sold: number;
  views: number;
  isNew: boolean;
  isBestseller: boolean;
  isFeatured: boolean;
};

export function toProductData(row: ProductRow): ProductData {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    categorySlug: row.categorySlug,
    shortDescription: row.shortDescription,
    description: row.description,
    ingredients: row.ingredients,
    howToUse: row.howToUse,
    price: row.price,
    oldPrice: row.oldPrice,
    stock: row.stock,
    volume: row.volume,
    images: row.images,
    tags: row.tags,
    shades: row.shades,
    rating: row.rating,
    reviewCount: row.reviewCount,
    sold: row.sold,
    views: row.views,
    isNew: row.isNew,
    isBestseller: row.isBestseller,
    isFeatured: row.isFeatured,
  };
}

export type ReviewData = {
  id: number;
  author: string;
  rating: number;
  title: string | null;
  body: string;
  createdAt: string;
};
