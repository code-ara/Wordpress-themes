import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { withBasePath } from "@/lib/paths";

export const metadata: Metadata = {
  title: "لونا بوتیک | سادگی، همیشه زیباست",
  description: "لونا بوتیک؛ انتخاب‌های ماندگار برای استایل زنانه. خرید کت و مانتو، شومیز، پیراهن و اکسسوری با کیفیت، ارسال به سراسر ایران و ۷ روز فرصت تعویض.",
  applicationName: "لونا بوتیک",
  icons: { icon: withBasePath("/favicon.svg") },
  openGraph: { title: "لونا بوتیک | سادگی، همیشه زیباست", description: "پوشیدنی‌هایی برای حس خوب خودت؛ ساده، باکیفیت و فراتر از فصل‌ها.", locale: "fa_IR", type: "website" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const fontUrl = withBasePath("/fonts/vazirmatn-variable.ttf");
  return (
    <html lang="fa" dir="rtl">
      <head>
        <style dangerouslySetInnerHTML={{ __html: `@font-face{font-family:Vazirmatn;src:url('${fontUrl}') format('truetype');font-style:normal;font-weight:100 900;font-display:swap}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
