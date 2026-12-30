import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { coupons } from "@/db/schema";
import { formatToman } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let payload: { code?: string; subtotal?: number };
  try {
    payload = (await request.json()) as { code?: string; subtotal?: number };
  } catch {
    return Response.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const code = (payload.code ?? "").trim().toUpperCase();
  const subtotal = Number(payload.subtotal ?? 0);
  if (!code) {
    return Response.json({ ok: false, error: "کد تخفیف را وارد کنید." }, { status: 400 });
  }

  const rows = await db
    .select()
    .from(coupons)
    .where(and(eq(coupons.code, code), eq(coupons.isActive, true)))
    .limit(1);

  const coupon = rows[0];
  if (!coupon) {
    return Response.json({ ok: false, error: "کد تخفیف معتبر نیست." }, { status: 404 });
  }
  if (subtotal < coupon.minTotal) {
    return Response.json(
      { ok: false, error: `این کد برای خریدهای بالای ${formatToman(coupon.minTotal)} فعال است.` },
      { status: 400 },
    );
  }

  return Response.json({
    ok: true,
    coupon: { code: coupon.code, percent: coupon.percent },
  });
}
