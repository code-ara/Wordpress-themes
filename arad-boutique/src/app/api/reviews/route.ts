import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { products, reviews } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }
  const productId = Number(body.productId);
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  const email = typeof body.email === "string" ? body.email.trim().slice(0, 200) : "";
  const comment = typeof body.comment === "string" ? body.comment.trim().slice(0, 2000) : "";
  const rating = Math.round(Number(body.rating));

  if (!Number.isInteger(productId) || productId <= 0) return Response.json({ error: "محصول نامعتبر است." }, { status: 400 });
  if (rating < 1 || rating > 5) return Response.json({ error: "لطفاً امتیاز خود را انتخاب کنید." }, { status: 400 });
  if (name.length < 2) return Response.json({ error: "لطفاً نام خود را وارد کنید." }, { status: 400 });
  if (comment.length < 5) return Response.json({ error: "متن دیدگاه بسیار کوتاه است." }, { status: 400 });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return Response.json({ error: "ایمیل وارد شده معتبر نیست." }, { status: 400 });

  const [product] = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.id, productId), eq(products.status, "publish")))
    .limit(1);
  if (!product) return Response.json({ error: "محصول یافت نشد." }, { status: 404 });

  await db.insert(reviews).values({ productId, name, email, rating, comment, approved: false });
  return Response.json({ message: "دیدگاه شما ثبت شد و پس از تأیید مدیر نمایش داده خواهد شد. سپاس از همراهی شما!" });
}
