import { db } from "@/db";
import { subscribers } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let email = "";
  try {
    const body = (await request.json()) as { email?: unknown };
    email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 200) : "";
  } catch {
    return Response.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "لطفاً یک ایمیل معتبر وارد کنید." }, { status: 400 });
  }
  const inserted = await db.insert(subscribers).values({ email }).onConflictDoNothing().returning({ id: subscribers.id });
  return Response.json({
    message: inserted.length
      ? "عضویت شما در خبرنامه آراد با موفقیت ثبت شد. 🎉"
      : "این ایمیل قبلاً در خبرنامه ثبت شده است.",
  });
}
