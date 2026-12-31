import { boolean, integer, jsonb, pgTable, serial, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import type { OrderItem, ProductColor } from "@/lib/types";

export const products = pgTable("boutique_products", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  englishName: text("english_name").notNull(),
  category: text("category").notNull(),
  image: text("image").notNull(),
  price: integer("price").notNull(),
  originalPrice: integer("original_price"),
  description: text("description").notNull(),
  material: text("material").notNull(),
  colors: jsonb("colors").$type<ProductColor[]>().notNull(),
  sizes: jsonb("sizes").$type<string[]>().notNull(),
  badge: text("badge"),
  stock: integer("stock").notNull().default(30),
  position: integer("position").notNull().default(0),
  active: boolean("active").notNull().default(true),
});

export const cartItems = pgTable("boutique_cart_items", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  size: text("size").notNull(),
  color: text("color").notNull(),
  quantity: integer("quantity").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  uniqueIndex("boutique_cart_variant_idx").on(table.sessionId, table.productId, table.size, table.color),
]);

export const orders = pgTable("boutique_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  city: text("city").notNull(),
  address: text("address").notNull(),
  postalCode: text("postal_code").notNull(),
  items: jsonb("items").$type<OrderItem[]>().notNull(),
  subtotal: integer("subtotal").notNull(),
  shipping: integer("shipping").notNull(),
  total: integer("total").notNull(),
  paymentMethod: text("payment_method").notNull().default("cash_on_delivery"),
  status: text("status").notNull().default("processing"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const subscribers = pgTable("boutique_subscribers", {
  email: text("email").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
