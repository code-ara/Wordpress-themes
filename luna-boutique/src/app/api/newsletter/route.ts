import { db } from "@/db";
import { subscribers } from "@/db/schema";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "لطفاً یک نشانی ایمیل معتبر وارد کن." }, { status: 400 });
    }
    const inserted = await db.insert(subscribers).values({ email }).onConflictDoNothing().returning();
    return Response.json({ message: inserted.length ? "به دنیای لونا خوش آمدی! از تازه‌های ما باخبر می‌شی." : "تو از قبل عضو خانواده لونایی. خوشحالیم که کنار مایی!" });
  } catch {
    return Response.json({ error: "عضویت انجام نشد. لطفاً دوباره تلاش کن." }, { status: 500 });
  }
}
