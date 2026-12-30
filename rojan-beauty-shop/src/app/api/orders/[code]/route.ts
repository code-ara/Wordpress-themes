import { NextResponse, type NextRequest } from "next/server";

import { getOrderByCode } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const order = await getOrderByCode(code.trim());

  if (!order) {
    return NextResponse.json({ ok: false, message: "سفارشی با این کد یافت نشد." }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    order: {
      code: order.code,
      status: order.status,
      customerName: order.customerName,
      phone: order.phone,
      province: order.province,
      city: order.city,
      address: order.address,
      postalCode: order.postalCode,
      paymentMethod: order.paymentMethod,
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shipping,
      total: order.total,
      couponCode: order.couponCode,
      createdAt: order.createdAt.toISOString(),
    },
  });
}
