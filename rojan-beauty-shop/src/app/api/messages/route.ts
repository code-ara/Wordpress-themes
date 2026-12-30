import { NextResponse, type NextRequest } from "next/server";

import { saveMessage } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      subject?: string;
      body?: string;
    };

    const name = (body.name ?? "").trim();
    const text = (body.body ?? "").trim();

    if (name.length < 3) {
      return NextResponse.json({ ok: false, message: "نام خود را وارد کنید." }, { status: 400 });
    }
    if (text.length < 15) {
      return NextResponse.json(
        { ok: false, message: "متن پیام باید حداقل ۱۵ کاراکتر باشد." },
        { status: 400 },
      );
    }

    const row = await saveMessage({
      name,
      email: body.email?.trim() || null,
      phone: body.phone?.trim() || null,
      subject: body.subject?.trim() || null,
      body: text,
    });

    return NextResponse.json({ ok: true, id: row.id });
  } catch {
    return NextResponse.json({ ok: false, message: "ارسال پیام با خطا مواجه شد." }, { status: 500 });
  }
}
