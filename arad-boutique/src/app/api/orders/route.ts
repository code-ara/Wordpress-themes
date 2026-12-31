import { createOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }
  const result = await createOrder(body);
  if (!result.ok) return Response.json({ error: result.error }, { status: 400 });
  const query = `?key=${result.orderKey}`;
  const redirect =
    result.paymentMethod === "online"
      ? `/payment/${result.orderNumber}${query}`
      : `/order-received/${result.orderNumber}${query}`;
  return Response.json({ orderNumber: result.orderNumber, redirect });
}
