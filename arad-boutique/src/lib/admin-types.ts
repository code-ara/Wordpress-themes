export type ProductInput = {
  id?: number;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  salePrice: number | null;
  categoryId: number | null;
  images: string[];
  sizes: string[];
  colors: { name: string; hex: string }[];
  stock: number;
  sku: string;
  material: string;
  brand: string;
  featured: boolean;
  status: "publish" | "draft";
};

export type PostInput = {
  id?: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover: string;
  author: string;
  status: "publish" | "draft";
};
