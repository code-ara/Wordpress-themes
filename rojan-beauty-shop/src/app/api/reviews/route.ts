import { NextResponse, type NextRequest } from "next/server";

import { addReview } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      productSlug?: string;
      author?: string;
      rating?: number;
      title?: string;
      body?: string;
    };

    const author = (body.author ?? "").trim();
    const text = (body.body ?? "").trim();
    const rating = Number(body.rating);

    if (!body.productSlug) {
      return NextResponse.json({ ok: false, message: "محصول مشخص نیست." }, { status: 400 });
    }
    if (author.length < 2) {
      return NextResponse.json({ ok: false, message: "نام خود را وارد کنید." }, { status: 400 });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ ok: false, message: "امتیاز را از ۱ تا ۵ انتخاب کنید." }, { status: 400 });
    }
    if (text.length < 10) {
      return NextResponse.json(
        { ok: false, message: "متن نظر باید حداقل ۱۰ کاراکتر باشد." },
        { status: 400 },
      );
    }

    const result = await addReview({
      productSlug: body.productSlug,
      author,
      rating,
      title: (body.title ?? "").trim() || undefined,
      body: text,
    });

    return NextResponse.json({
      ok: true,
      review: {
        id: result.review.id,
        author: result.review.author,
        rating: result.review.rating,
        title: result.review.title,
        body: result.review.body,
        createdAt: result.review.createdAt.toISOString(),
      },
      rating: result.product ? result.product.rating / 10 : 0,
      reviewCount: result.product?.reviewCount ?? 0,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "ثبت نظر با خطا مواجه شد." },
      { status: 500 },
    );
  }
}
