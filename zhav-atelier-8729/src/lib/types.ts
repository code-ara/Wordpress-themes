export type ProductCardData = {
  id: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  salePrice: number | null;
  rating: number;
  reviews: number;
  stock: number;
  isNew: boolean;
  categorySlug?: string;
  categoryName?: string;
};