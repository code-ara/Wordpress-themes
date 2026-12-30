import type { Metadata } from "next";

import { AdminDashboard } from "@/components/AdminDashboard";
import { getAdminData } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "پنل مدیریت فروشگاه",
  description: "مدیریت سفارش‌ها، موجودی انبار و پیام‌های مشتریان فروشگاه رُژان بیوتی.",
};

export default async function AdminPage() {
  const data = await getAdminData();

  return (
    <AdminDashboard
      stats={data.stats}
      orders={data.recentOrders.map((order) => ({
        id: order.id,
        code: order.code,
        customerName: order.customerName,
        phone: order.phone,
        province: order.province,
        city: order.city,
        total: order.total,
        itemCount: order.items.length,
        status: order.status,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt.toISOString(),
      }))}
      products={data.products.map((product) => ({
        id: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        categorySlug: product.categorySlug,
        price: product.price,
        stock: product.stock,
        sold: product.sold,
        views: product.views,
        image: product.images[0] ?? "",
        isFeatured: product.isFeatured,
      }))}
      messages={data.messages.map((message) => ({
        id: message.id,
        name: message.name,
        email: message.email,
        phone: message.phone,
        subject: message.subject,
        body: message.body,
        createdAt: message.createdAt.toISOString(),
      }))}
    />
  );
}
