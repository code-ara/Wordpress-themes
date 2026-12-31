import { insertSubscriber } from "@/lib/mutations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = (body.email ?? "").trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return Response.json({ ok: false, message: "ایمیل معتبر نیست." }, { status: 400 });
    }
    await insertSubscriber(email);
    return Response.json({ ok: true, message: "عضویت شما در خبرنامه ثبت شد. 🎉" });
  } catch (error) {
    console.error("newsletter failed", error);
    return Response.json({ ok: false, message: "خطای سرور." }, { status: 500 });
  }
}
