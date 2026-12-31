import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "@/lib/cart-context";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "موبایل‌شاپ | فروشگاه تخصصی گوشی موبایل",
    template: "%s | موبایل‌شاپ",
  },
  description:
    "خرید آنلاین گوشی موبایل، ایرباد، ساعت هوشمند و لوازم جانبی با گارانتی رسمی و ارسال سریع.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-[#f6f7fb] text-ink-900 antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
