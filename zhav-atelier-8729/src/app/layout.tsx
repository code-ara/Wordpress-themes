import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { CartDrawer, Toasts } from "@/components/cart-overlay";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { CartProvider } from "@/lib/cart";

export const metadata: Metadata = {
  title: {
    default: "بوتیک ژاو | فروشگاه پوشاک زنانه",
    template: "%s | بوتیک ژاو",
  },
  description:
    "فروشگاه اینترنتی بوتیک ژاو؛ مانتو، شومیز، پیراهن مجلسی، شال ابریشم و کیف چرم دست‌دوز با ارسال سراسری و ۷ روز ضمانت بازگشت.",
  icons: { icon: "/favicon.svg" },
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
      <body className="min-h-screen bg-cream-50 font-sans text-ink-900 antialiased">
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <Toasts />
        </CartProvider>
      </body>
    </html>
  );
}