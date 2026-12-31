import { NextResponse, type NextRequest } from "next/server";

import { subscribe } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = (body.email ?? "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json({ ok: false, message: "ایمیل معتبر وارد کنید." }, { status: 400 });
    }

    const result = await subscribe(email);
    return NextResponse.json({
      ok: true,
      duplicate: result.duplicate,
      message: result.duplicate
        ? "این ایمیل قبلاً در خبرنامه ثبت شده است."
        : "عضویت شما در خبرنامه رُژان ثبت شد.",
    });
  } catch {
    return NextResponse.json({ ok: false, message: "خطای سرور." }, { status: 500 });
  }
}
