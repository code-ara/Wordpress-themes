import { db } from "@/db";
import { messages, reviews, subscribers } from "@/db/schema";

export async function insertReview(body: {
  productId: number;
  name: string;
  rating: number;
  comment: string;
}) {
  const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 5)));
  const [row] = await db
    .insert(reviews)
    .values({
      productId: Number(body.productId),
      name: body.name.trim().slice(0, 60),
      rating,
      comment: body.comment.trim().slice(0, 500),
    })
    .returning();
  return row;
}

export async function insertSubscriber(email: string) {
  await db
    .insert(subscribers)
    .values({ email: email.trim().toLowerCase() })
    .onConflictDoNothing();
}

export async function insertMessage(body: {
  name: string;
  phone?: string;
  email?: string;
  subject?: string;
  body: string;
}) {
  const [row] = await db
    .insert(messages)
    .values({
      name: body.name.trim().slice(0, 80),
      phone: (body.phone ?? "").trim(),
      email: (body.email ?? "").trim(),
      subject: (body.subject ?? "بدون موضوع").trim(),
      body: body.body.trim().slice(0, 2000),
    })
    .returning();
  return row;
}
