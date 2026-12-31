import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { isAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const rows = await db.select().from(messages).orderBy(desc(messages.createdAt));
  return Response.json({ ok: true, messages: rows });
}

export async function POST(request: Request) {
  let body: { name?: string; email?: string; phone?: string; subject?: string; text?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "درخواست نامعتبر است" }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const subject = (body.subject ?? "").trim();
  const text = (body.text ?? "").trim();
  const phone = (body.phone ?? "").replace(/\s/g, "");

  if (name.length < 3) return Response.json({ ok: false, error: "نام را وارد کنید" }, { status: 400 });
  if (!subject) return Response.json({ ok: false, error: "موضوع پیام را انتخاب کنید" }, { status: 400 });
  if (text.length < 10)
    return Response.json({ ok: false, error: "متن پیام باید حداقل ۱۰ نویسه باشد" }, { status: 400 });
  if (phone && !/^0\d{9,10}$/.test(phone))
    return Response.json({ ok: false, error: "شماره تماس معتبر نیست" }, { status: 400 });

  await db.insert(messages).values({
    name,
    email: (body.email ?? "").trim() || null,
    phone: phone || null,
    subject,
    body: text,
  });

  return Response.json({ ok: true });
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const { id, handled } = (await request.json()) as { id?: number; handled?: boolean };
  if (!id) return Response.json({ ok: false, error: "شناسه پیام لازم است" }, { status: 400 });
  await db.update(messages).set({ handled: Boolean(handled) }).where(eq(messages.id, id));
  return Response.json({ ok: true });
}
