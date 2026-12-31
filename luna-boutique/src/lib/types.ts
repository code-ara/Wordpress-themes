export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  englishName: string;
  category: string;
  image: string;
  price: number;
  originalPrice: number | null;
  description: string;
  material: string;
  colors: ProductColor[];
  sizes: string[];
  badge: string | null;
  stock: number;
  position: number;
}

export interface CartLine {
  id: number;
  product: Product;
  quantity: number;
  size: string;
  color: string;
}

export interface CheckoutDetails {
  name: string;
  phone: string;
  city: string;
  address: string;
  postalCode: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
}

export interface OrderReceipt {
  code: string;
  total: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
}

export const FREE_SHIPPING_AT = 2_000_000;
export const SHIPPING_FEE = 85_000;

export const CATEGORIES = [
  { id: "all", name: "همه محصولات" },
  { id: "outerwear", name: "مانتو و کت" },
  { id: "shirts", name: "شومیز" },
  { id: "dresses", name: "پیراهن" },
  { id: "trousers", name: "شلوار" },
  { id: "accessories", name: "اکسسوری" },
];
