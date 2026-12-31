import { NextResponse } from "next/server";
import { db } from "@/db";
import * as schema from "@/db/schema";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email || !email.includes("@")) return NextResponse.json({ ok: false, error: "ایمیل معتبر نیست" }, { status: 400 });
    try {
      await db.insert(schema.newsletters).values({ email }).onConflictDoNothing();
    } catch {}
    return NextResponse.json({ ok: true, message: "عضویت شما ثبت شد 🎉 کد تخفیف: TEBKALA10" });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
