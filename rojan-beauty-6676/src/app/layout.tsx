import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { CartProvider } from "@/components/CartContext";
import { DemoBridge } from "@/components/DemoBridge";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileTabBar } from "@/components/MobileTabBar";
import { getCategories } from "@/lib/queries";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "رُژان بیوتی | فروشگاه اینترنتی لوازم آرایشی و بهداشتی اصل",
    template: "%s | رُژان بیوتی",
  },
  description:
    "خرید آنلاین لوازم آرایشی، محصولات مراقبت پوست و مو، عطر و ادکلن اصل با ضمانت بازگشت کالا و ارسال سریع از فروشگاه اینترنتی رُژان بیوتی.",
  keywords: [
    "لوازم آرایشی",
    "فروشگاه اینترنتی آرایشی",
    "مراقبت پوست",
    "رژ لب",
    "عطر و ادکلن",
    "خرید آنلاین لوازم آرایشی",
  ],
  authors: [{ name: "رُژان بیوتی" }],
  openGraph: {
    title: "رُژان بیوتی | فروشگاه اینترنتی لوازم آرایشی",
    description: "محصولات اصل آرایشی و بهداشتی با ضمانت بازگشت و ارسال سریع.",
    type: "website",
    locale: "fa_IR",
  },
};

export const viewport: Viewport = {
  themeColor: "#3b0d20",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  name: "رُژان بیوتی",
  alternateName: "Rojan Beauty",
  description: "فروشگاه اینترنتی لوازم آرایشی و بهداشتی اصل",
  url: "https://rojan.beauty",
  telephone: "+98-21-91001234",
  priceRange: "IRR",
  address: {
    "@type": "PostalAddress",
    addressLocality: "تهران",
    addressCountry: "IR",
    streetAddress: "خیابان شریعتی، برج گلستان، طبقه ۷",
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.8",
    reviewCount: "1284",
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const categories = await getCategories();
  const navCategories = categories.map((category) => ({
    name: category.name,
    slug: category.slug,
  }));

  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700;800;900&family=Playfair+Display:wght@500;600;700&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-cream-50 font-sans text-plum-900 antialiased">
        <CartProvider>
          <Header categories={navCategories} />
          <main className="min-h-[60vh]">{children}</main>
          <Footer categories={navCategories} />
          <div className="h-16 lg:hidden" aria-hidden />
          <MobileTabBar />
          <CartDrawer />
          <DemoBridge />
        </CartProvider>
      </body>
    </html>
  );
}
