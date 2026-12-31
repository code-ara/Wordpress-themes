import { pgTable, serial, varchar, bigint, integer, boolean, timestamp, jsonb, text } from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  icon: varchar("icon", { length: 50 }).default("smartphone"),
  image: text("image"),
  description: text("description"),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  categoryId: integer("category_id").references(() => categories.id),
  brand: varchar("brand", { length: 100 }).default("متفرقه"),
  price: bigint("price", { mode: "number" }).notNull(),
  oldPrice: bigint("old_price", { mode: "number" }),
  stock: integer("stock").default(20),
  rating: varchar("rating", { length: 10 }).default("4.5"),
  reviewsCount: integer("reviews_count").default(0),
  image: text("image").notNull(),
  images: jsonb("images").$type<string[]>().default([]),
  description: text("description"),
  specs: jsonb("specs").$type<Record<string, string>>().default({}),
  isFeatured: boolean("is_featured").default(false),
  isBestseller: boolean("is_bestseller").default(false),
  isNew: boolean("is_new").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  customerName: varchar("customer_name", { length: 150 }).notNull(),
  phone: varchar("phone", { length: 30 }).notNull(),
  address: text("address").notNull(),
  city: varchar("city", { length: 80 }).default("تهران"),
  paymentMethod: varchar("payment_method", { length: 50 }).default("online"),
  total: bigint("total", { mode: "number" }).notNull(),
  status: varchar("status", { length: 30 }).default("در انتظار پرداخت"),
  items: jsonb("items").$type<any[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
