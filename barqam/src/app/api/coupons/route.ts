import { eq } from "drizzle-orm";
import { db } from "@/db";
import { coupons } from "@/db/schema";
import { couponDiscount } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { code?: string; subtotal?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "درخواست نامعتبر" }, { status: 400 });
  }

  const code = (body.code ?? "").trim().toUpperCase();
  const subtotal = Number(body.subtotal ?? 0);
  if (!code) return Response.json({ ok: false, error: "کد تخفیف را وارد کنید" });

  const [coupon] = await db
    .select()
    .from(coupons)
    .where(eq(coupons.code, code))
    .limit(1);

  if (!coupon || !coupon.active) {
    return Response.json({ ok: false, error: "این کد تخفیف معتبر نیست" });
  }
  if (subtotal < coupon.minSubtotal) {
    return Response.json({
      ok: false,
      error: `حداقل مبلغ خرید برای این کد ${coupon.minSubtotal.toLocaleString("fa-IR")} تومان است`,
    });
  }

  const discount = couponDiscount(coupon, subtotal);
  return Response.json({
    ok: true,
    code: coupon.code,
    percent: coupon.percent,
    discount,
    message: `کد ${coupon.code} اعمال شد — ${coupon.percent.toLocaleString("fa-IR")}٪ تخفیف`,
  });
}
