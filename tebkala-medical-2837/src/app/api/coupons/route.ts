import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { coupons } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { isAdminAuthenticated } from "@/lib/session";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(coupons)
      .orderBy(desc(coupons.createdAt));
    return NextResponse.json({ coupons: rows });
  } catch (err) {
    console.error("GET /api/coupons error:", err);
    return NextResponse.json(
      { error: "خطا در دریافت کدهای تخفیف" },
      { status: 500 }
    );
  }
}

const validateSchema = z.object({
  action: z.literal("validate"),
  code: z.string().min(2),
  subtotal: z.coerce.number().min(0),
});

const createCouponSchema = z.object({
  action: z.literal("create"),
  code: z.string().min(2),
  title: z.string().min(3),
  discountType: z.enum(["percent", "fixed"]),
  discountValue: z.coerce.number().int().positive(),
  minOrderAmount: z.coerce.number().int().min(0).default(0),
});

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();
    const body = await request.json();

    if (body.action === "create") {
      const isAdmin = await isAdminAuthenticated();
      if (!isAdmin) {
        return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
      }
      const parsed = createCouponSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "اطلاعات کد تخفیف نامعتبر است" },
          { status: 400 }
        );
      }

      const [created] = await db
        .insert(coupons)
        .values({
          code: parsed.data.code.trim().toUpperCase(),
          title: parsed.data.title.trim(),
          discountType: parsed.data.discountType,
          discountValue: parsed.data.discountValue,
          minOrderAmount: parsed.data.minOrderAmount,
          isActive: true,
        })
        .returning();

      return NextResponse.json({ coupon: created }, { status: 201 });
    }

    // Default: validate coupon
    const parsed = validateSchema.safeParse({ ...body, action: "validate" });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "کد تخفیف معتبر وارد کنید" },
        { status: 400 }
      );
    }

    const normalizedCode = parsed.data.code.trim().toUpperCase();
    const [coupon] = await db
      .select()
      .from(coupons)
      .where(eq(coupons.code, normalizedCode))
      .limit(1);

    if (!coupon || !coupon.isActive) {
      return NextResponse.json(
        { error: "کد تخفیف وارد شده معتبر یا فعال نیست" },
        { status: 404 }
      );
    }

    if (parsed.data.subtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        {
          error: `حداقل مبلغ سفارش برای این کد ${new Intl.NumberFormat(
            "fa-IR"
          ).format(coupon.minOrderAmount)} تومان است`,
        },
        { status: 400 }
      );
    }

    const discountAmount =
      coupon.discountType === "percent"
        ? Math.round((parsed.data.subtotal * coupon.discountValue) / 100)
        : Math.min(parsed.data.subtotal, coupon.discountValue);

    return NextResponse.json({
      valid: true,
      coupon,
      discountAmount,
    });
  } catch (err) {
    console.error("POST /api/coupons error:", err);
    return NextResponse.json(
      { error: "خطا در بررسی کد تخفیف" },
      { status: 500 }
    );
  }
}
