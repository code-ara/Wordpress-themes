import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  real,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull().default(""),
  description: text("description").notNull().default(""),
  image: text("image").notNull().default(""),
  accent: text("accent").notNull().default("#B45032"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  sku: text("sku").notNull().default(""),
  name: text("name").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  categorySlug: text("category_slug").notNull(),
  price: integer("price").notNull(),
  oldPrice: integer("old_price"),
  rating: real("rating").notNull().default(4.8),
  reviewsCount: integer("reviews_count").notNull().default(0),
  badge: text("badge"),
  stock: integer("stock").notNull().default(20),
  weight: text("weight").notNull().default(""),
  origin: text("origin").notNull().default("اصفهان، ایران"),
  materials: jsonb("materials").$type<string[]>().notNull().default([]),
  colors: jsonb("colors")
    .$type<{ name: string; hex: string; image?: string }[]>()
    .notNull()
    .default([]),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  description: text("description").notNull().default(""),
  story: text("story").notNull().default(""),
  specs: jsonb("specs")
    .$type<{ label: string; value: string }[]>()
    .notNull()
    .default([]),
  care: jsonb("care").$type<string[]>().notNull().default([]),
  isFeatured: boolean("is_featured").notNull().default(false),
  isBestseller: boolean("is_bestseller").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  productSlug: text("product_slug").notNull(),
  author: text("author").notNull(),
  city: text("city").notNull().default("تهران"),
  rating: integer("rating").notNull().default(5),
  title: text("title").notNull().default(""),
  comment: text("comment").notNull(),
  verified: boolean("verified").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  trackingCode: text("tracking_code").notNull().default(""),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull().default(""),
  province: text("province").notNull().default(""),
  city: text("city").notNull(),
  address: text("address").notNull(),
  postalCode: text("postal_code").notNull(),
  shippingMethod: text("shipping_method").notNull().default("post"),
  shippingLabel: text("shipping_label").notNull().default("پست پیشتاز"),
  shippingCost: integer("shipping_cost").notNull().default(0),
  paymentMethod: text("payment_method").notNull().default("online"),
  subtotal: integer("subtotal").notNull(),
  discount: integer("discount").notNull().default(0),
  total: integer("total").notNull(),
  couponCode: text("coupon_code").notNull().default(""),
  notes: text("notes").notNull().default(""),
  items: jsonb("items")
    .$type<
      {
        slug: string;
        name: string;
        price: number;
        qty: number;
        image: string;
        color?: string;
      }[]
    >()
    .notNull()
    .default([]),
  status: text("status").notNull().default("در حال آماده‌سازی"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  category: text("category").notNull(),
  readMinutes: integer("read_minutes").notNull().default(5),
  image: text("image").notNull(),
  publishedAt: text("published_at").notNull(),
  body: jsonb("body")
    .$type<{ heading?: string; text: string }[]>()
    .notNull()
    .default([]),
  sortOrder: integer("sort_order").notNull().default(0),
});

export type ProductRow = typeof products.$inferSelect;
export type ReviewRow = typeof reviews.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
export type PostRow = typeof posts.$inferSelect;
export type CategoryRow = typeof categories.$inferSelect;
