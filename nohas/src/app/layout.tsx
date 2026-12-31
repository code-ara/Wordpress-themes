import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ShopProvider } from "@/components/shop-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CartDrawer } from "@/components/cart-drawer";
import { ToastHost } from "@/components/toast-host";
import { BASE_PATH } from "@/lib/paths";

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
        <link rel="stylesheet" href={`${BASE_PATH}/fonts/fonts.css`} />
      </head>
      <body className="bg-paper font-sans text-ink antialiased">
        <ShopProvider>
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
