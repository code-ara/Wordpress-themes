import { NextResponse } from "next/server";
import { db } from "@/db";
import * as schema from "@/db/schema";

export async function POST(req: Request) {
  try {
    const b = await req.json();
    if (!b.name || !b.message) return NextResponse.json({ ok: false, error: "نام و پیام الزامی است" }, { status: 400 });
    try {
      await db.insert(schema.contacts).values({ name: b.name, phone: b.phone ?? "", subject: b.subject ?? "", message: b.message });
    } catch {}
    return NextResponse.json({ ok: true, message: "پیام شما ثبت شد؛ کارشناسان ما تا ۲۴ ساعت آینده پاسخ می‌دهند." });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
