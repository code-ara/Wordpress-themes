import { insertMessage } from "@/lib/mutations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      subject?: string;
      body?: string;
    };

    if (!body.name || body.name.trim().length < 2) {
      return Response.json({ ok: false, message: "نام خود را وارد کنید." }, { status: 400 });
    }
    if (!body.body || body.body.trim().length < 10) {
      return Response.json({ ok: false, message: "متن پیام کوتاه است." }, { status: 400 });
    }

    await insertMessage({
      name: body.name,
      phone: body.phone,
      email: body.email,
      subject: body.subject,
      body: body.body,
    });

    return Response.json({ ok: true, message: "پیام شما ثبت شد؛ کارشناسان ما تماس می‌گیرند." });
  } catch (error) {
    console.error("contact failed", error);
    return Response.json({ ok: false, message: "خطای سرور." }, { status: 500 });
  }
}
