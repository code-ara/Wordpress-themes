import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { IMGS } from "@/lib/catalog";
import { toFa } from "@/lib/format";

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid md:grid-cols-2 gap-4 items-stretch">
          <div className="bg-white rounded-3xl border border-slate-100 p-7 md:p-10">
            <p className="text-[12px] font-bold text-teal-700 bg-teal-50 inline-block px-3 py-1 rounded-full">درباره طب‌کالا</p>
            <h1 className="font-black text-[26px] leading-[1.7] mt-3">۱۲ سال همراه کادر درمان ایران 🤍</h1>
            <p className="text-[14px] leading-8 text-slate-600 mt-4">
              طب‌کالا از سال ۱۳۹۲ با یک فروشگاه کوچک در خیابان جمهوری تهران شروع کرد؛ امروز با انبار ۲٬۰۰۰ متری، واحد خدمات پس از فروش تخصصی و فروشگاه اینترنتی، به بیش از ۴۸ هزار پزشک، کلینیک و خانواده در سراسر کشور خدمت می‌دهد. ما نماینده رسمی برندهای امرون، بیورر، لیتمن و فیلیپس هلث هستیم و همه کالاها را با فاکتور رسمی و گارانتی شرکتی عرضه می‌کنیم.
            </p>
            <div className="grid grid-cols-3 gap-2 mt-6 text-center">
              {[["۱۲+", "سال تجربه"], ["۴۸هزار+", "مشتری"], ["۱۲۰۰+", "قلم کالا"]].map(([v, l]) => (
                <div key={l} className="rounded-2xl bg-slate-50 p-4"><p className="font-black text-xl text-teal-800">{toFa(v)}</p><p className="text-[11.5px] text-slate-500 font-bold mt-1">{l}</p></div>
              ))}
            </div>
            <div className="mt-6 flex gap-2">
              <Link href="/shop" className="px-7 py-3 rounded-2xl bg-teal-600 text-white font-black text-sm">مشاهده فروشگاه</Link>
              <Link href="/contact" className="px-7 py-3 rounded-2xl border-2 border-slate-200 font-black text-sm">تماس با ما</Link>
            </div>
          </div>
          <div className="grid grid-rows-2 gap-4">
            <img src={IMGS.team} alt="تیم طب‌کالا" className="w-full h-full min-h-[220px] object-cover rounded-3xl" />
            <img src={IMGS.doctor} alt="کادر درمان" className="w-full h-full min-h-[220px] object-cover rounded-3xl" />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
