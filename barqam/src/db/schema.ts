import {
  boolean,
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export type SpecItem = { label: string; value: string };
export type SpecGroup = { group: string; items: SpecItem[] };

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  tagline: text("tagline"),
  icon: text("icon").notNull().default("box"),
  image: text("image"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  sku: text("sku").notNull().unique(),
  brand: text("brand").notNull(),
  categoryId: integer("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "cascade" }),
  shortDescription: text("short_description"),
  description: text("description"),
  /** قیمت به تومان */
  price: integer("price").notNull(),
  oldPrice: integer("old_price"),
  stock: integer("stock").notNull().default(0),
  rating: real("rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  soldCount: integer("sold_count").notNull().default(0),
  views: integer("views").notNull().default(0),
  images: text("images").array().notNull().default([]),
  specs: jsonb("specs").$type<SpecGroup[]>().notNull().default([]),
  badges: text("badges").array().notNull().default([]),
  energyLabel: text("energy_label"),
  warranty: text("warranty"),
  colorName: text("color_name"),
  featured: boolean("featured").notNull().default(false),
  bestSeller: boolean("best_seller").notNull().default(false),
  isNew: boolean("is_new").notNull().default(false),
  installmentEligible: boolean("installment_eligible").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  author: text("author").notNull(),
  city: text("city"),
  rating: integer("rating").notNull().default(5),
  title: text("title"),
  body: text("body").notNull(),
  pros: text("pros").array().notNull().default([]),
  cons: text("cons").array().notNull().default([]),
  verified: boolean("verified").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  percent: integer("percent").notNull().default(0),
  maxDiscount: integer("max_discount").notNull().default(0),
  minSubtotal: integer("min_subtotal").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  province: text("province").notNull(),
  city: text("city").notNull(),
  address: text("address").notNull(),
  postalCode: text("postal_code"),
  deliveryDate: text("delivery_date"),
  paymentMethod: text("payment_method").notNull().default("online"),
  status: text("status").notNull().default("pending"),
  note: text("note"),
  couponCode: text("coupon_code"),
  itemsCount: integer("items_count").notNull().default(0),
  subtotal: integer("subtotal").notNull().default(0),
  discount: integer("discount").notNull().default(0),
  shipping: integer("shipping").notNull().default(0),
  installation: integer("installation").notNull().default(0),
  total: integer("total").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  image: text("image"),
  price: integer("price").notNull(),
  quantity: integer("quantity").notNull().default(1),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  handled: boolean("handled").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  topic: text("topic").notNull().default("راهنمای خرید"),
  excerpt: text("excerpt").notNull(),
  image: text("image").notNull(),
  author: text("author").notNull().default("تیم محتوای برقام"),
  readingMinutes: integer("reading_minutes").notNull().default(5),
  body: jsonb("body").$type<{ heading?: string; text?: string }[]>().notNull().default([]),
  publishedAt: timestamp("published_at").notNull().defaultNow(),
});
