import { insertReview } from "@/lib/mutations";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      productId?: number;
      name?: string;
      rating?: number;
      comment?: string;
    };

    if (!body.productId || !body.name || !body.comment) {
      return Response.json({ ok: false, message: "اطلاعات دیدگاه کامل نیست." }, { status: 400 });
    }
    if (body.name.trim().length < 2 || body.comment.trim().length < 5) {
      return Response.json({ ok: false, message: "نام و متن دیدگاه کوتاه است." }, { status: 400 });
    }

    await insertReview({
      productId: Number(body.productId),
      name: body.name,
      rating: Number(body.rating ?? 5),
      comment: body.comment,
    });

    return Response.json({ ok: true, message: "دیدگاه شما ثبت شد؛ سپاس از همراهی شما." });
  } catch (error) {
    console.error("review failed", error);
    return Response.json({ ok: false, message: "خطای سرور در ثبت دیدگاه." }, { status: 500 });
  }
}
