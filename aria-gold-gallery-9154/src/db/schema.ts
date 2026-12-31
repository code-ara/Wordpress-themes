import { pgTable, serial, text, integer, bigint, boolean, timestamp, real } from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  karat: integer("karat").notNull().default(18),
  weight: real("weight").notNull(),
  makingCharge: real("making_charge").notNull().default(12),
  price: bigint("price", { mode: "number" }).notNull(),
  oldPrice: bigint("old_price", { mode: "number" }),
  image: text("image").notNull(),
  description: text("description").notNull().default(""),
  stock: integer("stock").notNull().default(5),
  featured: boolean("featured").notNull().default(false),
  rating: real("rating").notNull().default(4.5),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull().default("تهران"),
  notes: text("notes").default(""),
  total: bigint("total", { mode: "number" }).notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id),
  quantity: integer("quantity").notNull().default(1),
  price: bigint("price", { mode: "number" }).notNull(),
});

export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
