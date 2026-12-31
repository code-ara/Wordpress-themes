import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ShopProvider } from "@/components/shop-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CartDrawer } from "@/components/cart-drawer";
import { ToastHost } from "@/components/toast-host";

export const metadata: Metadata = {
  title: {
    default: "نُحاس | ظروف مسی، سرامیک و وسایل آشپزخانه دست‌ساز",
    template: "%s | نُحاس",
  },
  description:
    "فروشگاه لوکس وسایل آشپزخانه نُحاس؛ ظروف مسی دست‌کوب اصفهان، سرویس سرامیک لالجین، چاقوهای دمشق زنجان، سرویس‌های چای و چوب گردو. ارسال رایگان و ضمانت بازگشت.",
  keywords: [
    "وسایل آشپزخانه",
    "ظروف مسی",
    "قابلمه مسی",
    "سرامیک دست ساز",
    "چاقوی دمشق",
    "نُحاس",
    "سرویس آشپزخانه",
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="stylesheet" href="/fonts/fonts.css" />
      </head>
      <body className="bg-paper font-sans text-ink antialiased">
        <ShopProvider>
          {process.env.NEXT_PUBLIC_STATIC_DEMO === "1" ? (
            <div className="bg-ink px-4 py-2 text-center text-[11px] text-paper">
              نسخه‌ی نمایشی روی GitHub Pages — سفارش و دیدگاه فقط در نسخه‌ی زنده با دیتابیس ثبت می‌شوند.
            </div>
          ) : null}
          <Header />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
          <CartDrawer />
          <ToastHost />
        </ShopProvider>
      </body>
    </html>
  );
}
