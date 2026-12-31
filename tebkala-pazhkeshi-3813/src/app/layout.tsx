import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";

export const metadata: Metadata = {
  title: "طب‌کالا | فروشگاه اینترنتی تجهیزات پزشکی و کالاپزشکی",
  description:
    "طب‌کالا مرجع خرید تجهیزات پزشکی، فشارسنج، اکسیژن‌ساز، ویلچر، تخت بیمار و لوازم مصرفی پزشکی با ضمانت اصالت و ارسال سراسری.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#f6f9fb] text-slate-800 antialiased min-h-screen">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
