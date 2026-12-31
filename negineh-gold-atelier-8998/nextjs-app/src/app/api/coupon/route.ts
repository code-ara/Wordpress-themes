import { eq } from "drizzle-orm";
import { db } from "@/db";
import { coupons } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { code?: string; subtotal?: number };
    const code = (body.code ?? "").trim().toUpperCase();
    const subtotal = Number(body.subtotal ?? 0);

    if (!code) {
      return Response.json({ ok: false, message: "کد تخفیف را وارد کنید." }, { status: 400 });
    }

    const rows = await db.select().from(coupons).where(eq(coupons.code, code)).limit(1);
    const coupon = rows[0];

    if (!coupon || !coupon.active) {
      return Response.json({ ok: false, message: "این کد تخفیف معتبر نیست." }, { status: 404 });
    }

    const raw = Math.round((subtotal * coupon.percent) / 100);
    const discount = coupon.maxDiscount > 0 ? Math.min(raw, coupon.maxDiscount) : raw;

    return Response.json({
      ok: true,
      message: `${coupon.description} — تخفیف ${discount.toLocaleString("en-US")} تومان اعمال شد.`,
      discount,
      percent: coupon.percent,
    });
  } catch {
    return Response.json({ ok: false, message: "خطای سرور." }, { status: 500 });
  }
}
