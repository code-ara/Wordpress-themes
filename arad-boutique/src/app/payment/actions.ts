"use server";

import { redirect } from "next/navigation";
import { changeOrderStatus, getOrderByNumber } from "@/lib/orders";

async function loadOrder(formData: FormData) {
  const num = String(formData.get("order") ?? "");
  const key = String(formData.get("key") ?? "");
  const data = await getOrderByNumber(num);
  if (!data || data.order.orderKey !== key) redirect("/");
  return { num, key, order: data.order };
}

export async function payOrderAction(formData: FormData) {
  const { num, key, order } = await loadOrder(formData);
  let error = "";
  if (order.status === "pending" || order.status === "failed") {
    const result = await changeOrderStatus(order.id, "processing");
    if (!result.ok) error = result.error;
  }
  redirect(`/order-received/${num}?key=${key}${error ? `&error=${encodeURIComponent(error)}` : ""}`);
}

export async function cancelPaymentAction(formData: FormData) {
  const { num, key, order } = await loadOrder(formData);
  if (order.status === "pending") {
    await changeOrderStatus(order.id, "failed");
  }
  redirect(`/order-received/${num}?key=${key}`);
}
