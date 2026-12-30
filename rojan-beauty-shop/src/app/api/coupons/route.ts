import { NextResponse, type NextRequest } from "next/server";

import { findCoupon } from "@/lib/queries";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { code?: string };
    if (!body.code || typeof body.code !== "string") {
      return NextResponse.json({ ok: false, message: "کد تخفیف را وارد کنید." }, { status: 400 });
    }

    const coupon = await findCoupon(body.code);
    if (!coupon) {
      return NextResponse.json(
        { ok: false, message: "کد تخفیف نامعتبر یا منقضی شده است." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      ok: true,
      coupon: {
        code: coupon.code,
        percent: coupon.percent,
        maxDiscount: coupon.maxDiscount,
      },
      message: `${formatNumber(coupon.percent)} درصد تخفیف اعمال شد.`,
    });
  } catch {
    return NextResponse.json({ ok: false, message: "خطای سرور." }, { status: 500 });
  }
}
