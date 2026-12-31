import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { StoreProvider } from "@/components/store";
import { Toaster } from "@/components/ui";
import { listCategories } from "@/lib/queries";
import type { CategoryData } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "برقام | فروشگاه اینترنتی لوازم خانگی برقی",
    template: "%s | برقام",
  },
  description:
    "خرید اینترنتی لوازم خانگی برقی سنگین و سبک: تلویزیون، یخچال فریزر، لباسشویی، ظرفشویی، کولر گازی، پکیج، جاروبرقی، لوازم برقی شخصی و خانه هوشمند با گارانتی معتبر، نصب تخصصی و ارسال به سراسر ایران.",
  keywords: [
    "لوازم خانگی",
    "یخچال فریزر",
    "ماشین لباسشویی",
    "تلویزیون",
    "کولر گازی",
    "جاروبرقی",
    "خرید اقساطی لوازم خانگی",
  ],
};

export const viewport: Viewport = {
  themeColor: "#0f2f2c",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  let categories: CategoryData[] = [];
  try {
    categories = await listCategories();
  } catch {
    categories = [];
  }

  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css"
        />
      </head>
      <body className="min-h-screen bg-sand-50 text-ink antialiased">
        <StoreProvider>
          <div className="flex min-h-screen flex-col">
            <Header categories={categories} />
            <main className="flex-1">{children}</main>
            <Footer categories={categories} />
            <Toaster />
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}
