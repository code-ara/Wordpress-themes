import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "لونا بوتیک | سادگی، همیشه زیباست",
  description: "لونا بوتیک؛ انتخاب‌های ماندگار برای استایل زنانه. خرید کت و مانتو، شومیز، پیراهن و اکسسوری با کیفیت، ارسال به سراسر ایران و ۷ روز فرصت تعویض.",
  applicationName: "لونا بوتیک",
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "لونا بوتیک | سادگی، همیشه زیباست", description: "پوشیدنی‌هایی برای حس خوب خودت؛ ساده، باکیفیت و فراتر از فصل‌ها.", locale: "fa_IR", type: "website" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
