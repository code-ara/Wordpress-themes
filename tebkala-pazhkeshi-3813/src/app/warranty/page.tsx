import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function WarrantyPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-black text-[24px]">شرایط گارانتی و مرجوعی</h1>
        <div className="mt-5 space-y-4 text-[13.5px] leading-8 text-slate-600">
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-black text-slate-800 mb-2">🛡 گارانتی شرکتی</h2>
            <p>تمامی تجهیزات (فشارسنج ۵ ساله، اکسیژن‌ساز ۳ ساله، گوشی لیتمن ۵ ساله) دارای کارت گارانتی با هولوگرام و سریال هستند. در صورت خرابی، دستگاه به‌صورت رایگان تعمیر یا تعویض می‌شود. برای استفاده از گارانتی کافی است در واتساپ پشتیبانی، عکس فاکتور و سریال را بفرستید.</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-black text-slate-800 mb-2">↩️ ۷ روز مهلت بازگشت</h2>
            <p>تا ۷ روز پس از تحویل، کالای آکبند و استفاده‌نشده را بدون هیچ سوالی پس می‌گیریم و مبلغ ظرف ۴۸ ساعت به حسابتان برمی‌گردد. هزینه ارسال مرجوعی در صورت انصراف از خرید با مشتری است؛ در صورت مغایرت یا خرابی، با ماست.</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="font-black text-slate-800 mb-2">⚠️ استثناها</h2>
            <p>اقلام مصرفی بازشده (ماسک، دستکش، سرنگ، باند)، دارو و مکمل‌های بازشده به دلایل بهداشتی مرجوع نمی‌شوند. لطفاً در انتخاب سایز کمربند و زانوبند دقت کنید یا قبل از خرید با مشاوران ما در میان بگذارید.</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
