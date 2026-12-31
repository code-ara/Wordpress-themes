import { db } from "@/db";
import { messages } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { email } = (await request.json()) as { email?: string };
    const value = (email ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      return Response.json({ ok: false, error: "ایمیل وارد شده معتبر نیست" }, { status: 400 });
    }
    await db.insert(messages).values({
      name: value,
      email: value,
      subject: "عضویت در خبرنامه",
      body: "کاربر از طریق فرم خبرنامه فروشگاه ثبت‌نام کرد.",
    });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "خطا در ثبت ایمیل" }, { status: 500 });
  }
}
