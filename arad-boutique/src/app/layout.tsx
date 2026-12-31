import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/vazirmatn";
import "./globals.css";
import { StoreProvider } from "@/components/store-context";
import { Toaster } from "@/components/toaster";

export const metadata: Metadata = {
  title: {
    default: "بوتیک مردانه آراد | خرید آنلاین پوشاک و اکسسوری مردانه",
    template: "%s | بوتیک آراد",
  },
  description:
    "فروشگاه اینترنتی بوتیک آراد؛ خرید کت و شلوار، پیراهن، تی‌شرت، شلوار، کفش و اکسسوری مردانه با ضمانت اصالت کالا و ارسال سریع به سراسر ایران.",
};

export const viewport: Viewport = {
  themeColor: "#151515",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="bg-white font-sans text-ink antialiased">
        <StoreProvider>
          {children}
          <Toaster />
        </StoreProvider>
      </body>
    </html>
  );
}
