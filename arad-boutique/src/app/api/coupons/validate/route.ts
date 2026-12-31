import { calcDiscount } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { findCoupon } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let code = "";
  let subtotal = 0;
  try {
    const body = (await request.json()) as { code?: unknown; subtotal?: unknown };
    code = typeof body.code === "string" ? body.code : "";
    subtotal = Number(body.subtotal) || 0;
  } catch {
    return Response.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }
  if (!code.trim()) return Response.json({ error: "لطفاً کد تخفیف را وارد کنید." }, { status: 400 });
  const coupon = await findCoupon(code);
  if (!coupon) return Response.json({ error: `کد تخفیف «${code.trim()}» وجود ندارد یا منقضی شده است.` }, { status: 404 });
  if (subtotal < coupon.minTotal) {
    return Response.json(
      { error: `حداقل مبلغ سفارش برای استفاده از این کد ${formatPrice(coupon.minTotal)} است.` },
      { status: 400 },
    );
  }
  return Response.json({
    coupon,
    discount: calcDiscount(coupon, subtotal),
    message: "کد تخفیف با موفقیت اعمال شد.",
  });
}
