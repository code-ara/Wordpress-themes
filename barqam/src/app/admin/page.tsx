import type { Metadata } from "next";
import { desc, eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { AdminClient } from "@/components/AdminClient";
import { isAdmin } from "@/lib/admin";
import { db } from "@/db";
import { categories, messages, orderItems, orders, products } from "@/db/schema";
import { getStoreStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "پنل مدیریت",
};

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  const [stats, orderRows, itemRows, productRows, messageRows, categoryRows] = await Promise.all([
    getStoreStats(),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(60),
    db.select().from(orderItems),
    db
      .select({
        id: products.id,
        name: products.name,
        brand: products.brand,
        sku: products.sku,
        slug: products.slug,
        price: products.price,
        oldPrice: products.oldPrice,
        stock: products.stock,
        soldCount: products.soldCount,
        views: products.views,
        rating: products.rating,
        featured: products.featured,
        bestSeller: products.bestSeller,
        isNew: products.isNew,
        image: sql<string>`(${products.images})[1]`,
        categoryName: categories.name,
      })
      .from(products)
      .leftJoin(categories, eq(categories.id, products.categoryId))
      .orderBy(desc(products.soldCount)),
    db.select().from(messages).orderBy(desc(messages.createdAt)).limit(40),
    db.select().from(categories),
  ]);

  const ordersWithItems = orderRows.map((o) => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
    items: itemRows
      .filter((i) => i.orderId === o.id)
      .map((i) => ({
        id: i.id,
        name: i.name,
        brand: i.brand,
        image: i.image,
        price: i.price,
        quantity: i.quantity,
      })),
  }));

  return (
    <AdminClient
      stats={stats}
      orders={ordersWithItems}
      products={productRows}
      messages={messageRows.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))}
      categories={categoryRows}
    />
  );
}
