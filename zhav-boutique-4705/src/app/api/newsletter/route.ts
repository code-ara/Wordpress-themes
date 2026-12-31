import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { isValidEmail } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let email = "";
  try {
    const body = (await req.json()) as { email?: unknown };
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch {
    return Response.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }

  if (!isValidEmail(email)) {
    return Response.json({ error: "ایمیل معتبر نیست." }, { status: 400 });
  }

  try {
    await ensureSeeded();
    const inserted = await db
      .insert(subscribers)
      .values({ email })
      .onConflictDoNothing()
      .returning({ id: subscribers.id });
    return Response.json({ ok: true, duplicate: inserted.length === 0 });
  } catch {
    return Response.json({ error: "ثبت ایمیل انجام نشد." }, { status: 500 });
  }
}