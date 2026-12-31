import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart-context";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "گالری طلا نگین | فروشگاه آنلاین طلا و جواهر",
    template: "%s | گالری طلا نگین",
  },
  description:
    "فروشگاه آنلاین طلا و جواهر نگین؛ خرید انگشتر، گردنبند، دستبند، گوشواره، سرویس و سکه طلا با قیمت لحظه‌ای، فاکتور رسمی و ارسال بیمه‌شده.",
  keywords: ["طلا", "جواهر", "فروشگاه طلا", "انگشتر طلا", "قیمت طلا", "سکه", "شمش طلا"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen antialiased">
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css"
        />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
