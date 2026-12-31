import "server-only";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, products } from "@/db/schema";
import { INITIAL_PRODUCTS } from "@/lib/catalog";
import type { CartLine, Product } from "@/lib/types";

export async function getCatalog(): Promise<Product[]> {
  let catalog = await db.select().from(products).where(eq(products.active, true)).orderBy(asc(products.position));
  if (catalog.length === 0) {
    await db.insert(products).values(INITIAL_PRODUCTS).onConflictDoNothing();
    catalog = await db.select().from(products).where(eq(products.active, true)).orderBy(asc(products.position));
  }
  return catalog;
}

export async function getSession(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get("luna_session")?.value;
  if (existing && /^[a-f0-9-]{36}$/.test(existing)) return existing;
  const id = randomUUID();
  cookieStore.set("luna_session", id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return id;
}

export async function getCart(sessionId: string): Promise<CartLine[]> {
  return db.select({
    id: cartItems.id,
    quantity: cartItems.quantity,
    size: cartItems.size,
    color: cartItems.color,
    product: products,
  }).from(cartItems).innerJoin(products, eq(cartItems.productId, products.id))
    .where(and(eq(cartItems.sessionId, sessionId), eq(products.active, true))).orderBy(asc(cartItems.id));
}
