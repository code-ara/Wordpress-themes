import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  varchar,
  real,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  image: text("image"),
  icon: varchar("icon", { length: 40 }),
  parentId: integer("parent_id"),
  isFeatured: boolean("is_featured").default(false),
  sortOrder: integer("sort_order").default(0),
});

export const brands = pgTable("brands", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  name: text("name").notNull(),
  country: varchar("country", { length: 60 }),
  logoText: varchar("logo_text", { length: 10 }),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  name: text("name").notNull(),
  shortDesc: text("short_desc"),
  description: text("description"),
  categorySlug: varchar("category_slug", { length: 120 }),
  brandSlug: varchar("brand_slug", { length: 120 }),
  price: integer("price").notNull().default(0),
  comparePrice: integer("compare_price"),
  sku: varchar("sku", { length: 60 }),
  stock: integer("stock").default(20),
  image: text("image"),
  gallery: jsonb("gallery").$type<string[]>(),
  rating: real("rating").default(4.5),
  reviewsCount: integer("reviews_count").default(0),
  soldCount: integer("sold_count").default(0),
  isFeatured: boolean("is_featured").default(false),
  isNew: boolean("is_new").default(false),
  isOnSale: boolean("is_on_sale").default(false),
  tags: text("tags"),
  specs: jsonb("specs").$type<Record<string, string>>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  productSlug: varchar("product_slug", { length: 160 }),
  author: text("author").notNull(),
  rating: integer("rating").default(5),
  title: text("title"),
  body: text("body"),
  isApproved: boolean("is_approved").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: varchar("order_number", { length: 20 }).notNull().unique(),
  customerName: text("customer_name").notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: text("email"),
  province: text("province"),
  city: text("city"),
  address: text("address"),
  postalCode: varchar("postal_code", { length: 20 }),
  notes: text("notes"),
  items: jsonb("items").$type<
    { slug: string; name: string; price: number; qty: number; image?: string }[]
  >(),
  subtotal: integer("subtotal").default(0),
  shipping: integer("shipping").default(0),
  discount: integer("discount").default(0),
  total: integer("total").default(0),
  paymentMethod: varchar("payment_method", { length: 40 }).default("online"),
  status: varchar("status", { length: 30 }).default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 40 }).notNull().unique(),
  percent: integer("percent").default(10),
  active: boolean("active").default(true),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt"),
  body: text("body"),
  image: text("image"),
  category: varchar("category", { length: 80 }),
  author: text("author"),
  readTime: integer("read_time").default(5),
  isFeatured: boolean("is_featured").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const newsletters = pgTable("newsletters", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 160 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const contacts = pgTable("contacts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: varchar("phone", { length: 20 }),
  subject: text("subject"),
  message: text("message"),
  createdAt: timestamp("created_at").defaultNow(),
});
