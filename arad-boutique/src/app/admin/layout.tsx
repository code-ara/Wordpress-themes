import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "پیشخوان", template: "%s ‹ بوتیک آراد — پیشخوان" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <div className="wp-admin min-h-screen">{children}</div>;
}
