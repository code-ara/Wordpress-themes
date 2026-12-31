import type { Metadata } from "next";
import { StaticAdminView } from "@/components/static-admin-view";

export const metadata: Metadata = { title: "پیشخوان نمایشی وردپرس" };

export default function StaticAdminPage() {
  return <StaticAdminView />;
}
