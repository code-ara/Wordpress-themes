import { createOrder } from "@/lib/queries";
import { isValidPhone, normalizeDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Body = {
  customerName?: unknown;
  phone?: unknown;
  city?: unknown;
  address?: unknown;
  postalCode?: unknown;
  note?: unknown;
  paymentMethod?: unknown;
  items?: unknown;
};

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const customerName = str(body.customerName);
  const phone = normalizeDigits(str(body.phone));
  const city = str(body.city);
  const address = str(body.address);
  const postalCode = normalizeDigits(str(body.postalCode));
  const note = str(body.note);
  const paymentMethod = body.paymentMethod === "cod" ? "cod" : "online";

  if (customerName.length < 3) {
    return Response.json({ error: "نام و نام خانوادگی را کامل وارد کنید." }, { status: 400 });
  }
  if (!isValidPhone(phone)) {
    return Response.json({ error: "شماره موبایل معتبر نیست." }, { status: 400 });
  }
  if (city.length < 2) {
    return Response.json({ error: "نام شهر را وارد کنید." }, { status: 400 });
  }
  if (address.length < 10) {
    return Response.json({ error: "نشانی کامل پستی را وارد کنید." }, { status: 400 });
  }
  if (postalCode && !/^\d{10}$/.test(postalCode)) {
    return Response.json({ error: "کد پستی باید ۱۰ رقم باشد." }, { status: 400 });
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return Response.json({ error: "سبد خرید خالی است." }, { status: 400 });
  }
  const items: { productId: number; qty: number }[] = [];
  for (const raw of body.items as { productId?: unknown; qty?: unknown }[]) {
    const productId = Number(raw?.productId);
    const qty = Number(raw?.qty);
    if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(qty) || qty < 1 || qty > 20) {
      return Response.json({ error: "اقلام سبد خرید نامعتبر است." }, { status: 400 });
    }
    items.push({ productId, qty });
  }

  try {
    const { code } = await createOrder({
      customerName,
      phone,
      city,
      address,
      postalCode,
      note,
      paymentMethod,
      items,
    });
    return Response.json({ ok: true, code });
  } catch (err) {
    const message = err instanceof Error ? err.message : "ثبت سفارش انجام نشد.";
    return Response.json({ error: message }, { status: 400 });
  }
}