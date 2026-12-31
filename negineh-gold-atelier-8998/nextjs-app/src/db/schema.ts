import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").default("").notNull(),
  icon: text("icon").default("✦").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    shortDesc: text("short_desc").default("").notNull(),
    description: text("description").default("").notNull(),
    categorySlug: text("category_slug").notNull(),
    karat: integer("karat").default(18).notNull(),
    weight: numeric("weight", { precision: 10, scale: 2 }).default("0").notNull(),
    wagePercent: numeric("wage_percent", { precision: 5, scale: 2 }).default("7").notNull(),
    stonePrice: integer("stone_price").default(0).notNull(),
    makingFee: integer("making_fee").default(0).notNull(),
    images: jsonb("images").$type<string[]>().default([]).notNull(),
    tags: jsonb("tags").$type<string[]>().default([]).notNull(),
    stock: integer("stock").default(1).notNull(),
    isFeatured: boolean("is_featured").default(false).notNull(),
    isNew: boolean("is_new").default(false).notNull(),
    rating: numeric("rating", { precision: 3, scale: 2 }).default("4.60").notNull(),
    ratingCount: integer("rating_count").default(0).notNull(),
    sales: integer("sales").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("products_category_idx").on(table.categorySlug)],
);

export const goldRates = pgTable("gold_rates", {
  id: serial("id").primaryKey(),
  gram18: integer("gram_18").notNull(),
  gram21: integer("gram_21").notNull(),
  gram24: integer("gram_24").notNull(),
  mesghal: integer("mesghal").notNull(),
  coin: integer("coin").notNull(),
  source: text("source").default("بازار داخلی").notNull(),
  changePercent: numeric("change_percent", { precision: 5, scale: 2 }).default("0").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  percent: integer("percent").default(5).notNull(),
  maxDiscount: integer("max_discount").default(0).notNull(),
  description: text("description").default("").notNull(),
  active: boolean("active").default(true).notNull(),
});

export type OrderItemRecord = {
  productId: number;
  title: string;
  image: string;
  karat: number;
  weight: number;
  unitPrice: number;
  qty: number;
};

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").default("").notNull(),
  province: text("province").default("").notNull(),
  city: text("city").default("").notNull(),
  address: text("address").default("").notNull(),
  postalCode: text("postal_code").default("").notNull(),
  note: text("note").default("").notNull(),
  itemsCount: integer("items_count").default(0).notNull(),
  goldWeight: numeric("gold_weight", { precision: 10, scale: 2 }).default("0").notNull(),
  subtotal: integer("subtotal").default(0).notNull(),
  discount: integer("discount").default(0).notNull(),
  shipping: integer("shipping").default(0).notNull(),
  total: integer("total").default(0).notNull(),
  couponCode: text("coupon_code").default("").notNull(),
  paymentMethod: text("payment_method").default("online").notNull(),
  status: text("status").default("در انتظار پرداخت").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const orderItems = pgTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id").notNull(),
    title: text("title").notNull(),
    image: text("image").default("").notNull(),
    karat: integer("karat").default(18).notNull(),
    weight: numeric("weight", { precision: 10, scale: 2 }).default("0").notNull(),
    unitPrice: integer("unit_price").default(0).notNull(),
    qty: integer("qty").default(1).notNull(),
    lineTotal: integer("line_total").default(0).notNull(),
  },
  (table) => [index("order_items_order_idx").on(table.orderId)],
);

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").default("").notNull(),
  content: text("content").default("").notNull(),
  category: text("category").default("راهنمای خرید").notNull(),
  cover: text("cover").default("").notNull(),
  author: text("author").default("تحریریه نگین").notNull(),
  readMinutes: integer("read_minutes").default(4).notNull(),
  views: integer("views").default(0).notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }).defaultNow().notNull(),
});

export const reviews = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id").notNull(),
    name: text("name").notNull(),
    rating: integer("rating").default(5).notNull(),
    comment: text("comment").default("").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("reviews_product_idx").on(table.productId)],
);

export const subscribers = pgTable("subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").default("").notNull(),
  email: text("email").default("").notNull(),
  subject: text("subject").default("").notNull(),
  body: text("body").notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type GoldRate = typeof goldRates.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
