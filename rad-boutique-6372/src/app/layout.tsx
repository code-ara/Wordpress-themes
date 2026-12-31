import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/vazirmatn/index.css";
import "@fontsource-variable/markazi-text/index.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "راد | بوتیک پوشاک مردانه",
    template: "%s | بوتیک راد",
  },
  description:
    "فروشگاه اینترنتی بوتیک مردانه راد: کت‌وشلوار، پیراهن، پالتو، کفش چرم و اکسسوری با اصلاح سایز رایگان و ارسال به سراسر ایران.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#22252b",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
