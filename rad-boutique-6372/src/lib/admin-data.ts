import { and, asc, desc, eq, getTableColumns, lte, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, orderItems, orders, products, reviews } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

const itemCountSql = sql<number>`(select coalesce(sum(oi.qty), 0)::int from order_items oi where oi.order_id = ${orders.id})`;

export async function getPendingCounts() {
  await requireAdmin();
  await ensureSeeded();
  const [[o], [r]] = await Promise.all([
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(orders)
      .where(eq(orders.status, "pending")),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(reviews)
      .where(eq(reviews.approved, false)),
  ]);
  return { orders: o?.n ?? 0, reviews: r?.n ?? 0 };
}

export async function getDashboard() {
  await requireAdmin();
  await ensureSeeded();
  const [[totals], [pending], lowStock, recent, chart, [catalog]] = await Promise.all([
    db
      .select({
        today: sql<number>`coalesce(sum(${orders.total}) filter (where (${orders.createdAt} at time zone 'Asia/Tehran')::date = (now() at time zone 'Asia/Tehran')::date), 0)::float8`,
        month: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.createdAt} > now() - interval '30 days'), 0)::float8`,
        monthCount: sql<number>`(count(*) filter (where ${orders.createdAt} > now() - interval '30 days'))::int`,
      })
      .from(orders)
      .where(ne(orders.status, "cancelled")),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(orders)
      .where(eq(orders.status, "pending")),
    db
      .select({ id: products.id, name: products.name, stock: products.stock })
      .from(products)
      .where(and(eq(products.isActive, true), lte(products.stock, 3)))
      .orderBy(asc(products.stock), asc(products.name))
      .limit(6),
    db
      .select({ ...getTableColumns(orders), itemCount: itemCountSql })
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(6),
    db.execute<{ day: string; revenue: number; orders: number }>(sql`
      select to_char(d, 'YYYY-MM-DD') as day,
             coalesce(sum(o.total), 0)::float8 as revenue,
             count(o.id)::int as orders
      from generate_series(
        (now() at time zone 'Asia/Tehran')::date - 6,
        (now() at time zone 'Asia/Tehran')::date,
        interval '1 day'
      ) d
      left join orders o
        on (o.created_at at time zone 'Asia/Tehran')::date = d::date
       and o.status <> 'cancelled'
      group by d
      order by d
    `),
    db
      .select({
        active: sql<number>`(count(*) filter (where ${products.isActive}))::int`,
        total: sql<number>`count(*)::int`,
      })
      .from(products),
  ]);

  return {
    today: totals?.today ?? 0,
    month: totals?.month ?? 0,
    monthCount: totals?.monthCount ?? 0,
    pending: pending?.n ?? 0,
    lowStock,
    recent,
    chart: chart.rows.map((r) => ({ day: String(r.day), revenue: Number(r.revenue), orders: Number(r.orders) })),
    activeProducts: catalog?.active ?? 0,
    totalProducts: catalog?.total ?? 0,
  };
}

export async function listOrders(status?: string) {
  await requireAdmin();
  await ensureSeeded();
  return db
    .select({ ...getTableColumns(orders), itemCount: itemCountSql })
    .from(orders)
    .where(status ? eq(orders.status, status) : undefined)
    .orderBy(desc(orders.createdAt))
    .limit(200);
}

export async function getOrderById(id: number) {
  await requireAdmin();
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id)).orderBy(asc(orderItems.id));
  return { order, items };
}

export async function listAdminProducts() {
  await requireAdmin();
  await ensureSeeded();
  return db
    .select({ ...getTableColumns(products), categoryName: categories.name })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.createdAt), desc(products.id));
}

export async function getAdminProduct(id: number) {
  await requireAdmin();
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return product ?? null;
}

export async function listCategoriesBasic() {
  await requireAdmin();
  await ensureSeeded();
  return db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.sortOrder), asc(categories.id));
}

export async function listReviews() {
  await requireAdmin();
  await ensureSeeded();
  return db
    .select({ ...getTableColumns(reviews), productName: products.name, productSlug: products.slug })
    .from(reviews)
    .innerJoin(products, eq(reviews.productId, products.id))
    .orderBy(asc(reviews.approved), desc(reviews.createdAt))
    .limit(200);
}
