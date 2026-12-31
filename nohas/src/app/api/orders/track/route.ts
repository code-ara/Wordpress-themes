import { getOrderByNumber } from "@/lib/queries";
import { toEnDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { orderNumber?: string };
    const raw = String(body.orderNumber ?? "").trim().toUpperCase();
    const en = toEnDigits(raw).replace(/\s+/g, "");
    const candidates = en.startsWith("NH-") ? [en] : [`NH-${en.replace(/^NH/i, "")}`];

    let order = null;
    for (const c of candidates) {
      order = await getOrderByNumber(c);
      if (order) break;
    }

    if (!order) {
      return Response.json(
        { error: "سفارشی با این شماره پیدا نشد. شماره سفارش را مثل NH-۱۲۳۴۵ وارد کنید." },
        { status: 404 },
      );
    }
    return Response.json({ order });
  } catch {
    return Response.json({ error: "خطا در بررسی شماره سفارش." }, { status: 400 });
  }
}
