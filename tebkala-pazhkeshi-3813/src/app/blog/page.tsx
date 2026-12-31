import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { posts } from "@/lib/catalog";
import { toFa } from "@/lib/format";

export default function BlogPage() {
  const [first, ...rest] = posts;
  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <p className="text-[12px] font-bold text-teal-700 bg-teal-50 inline-block px-3 py-1 rounded-full">مجله سلامت طب‌کالا</p>
        <h1 className="font-black text-[26px] mt-2">آموزش، راهنمای خرید و سلامت</h1>
        <Link href={`/blog/${first.slug}`} className="mt-5 grid md:grid-cols-2 gap-0 bg-white rounded-3xl border border-slate-100 overflow-hidden group">
          <div className="aspect-[16/10] overflow-hidden"><img src={first.image} alt={first.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" /></div>
          <div className="p-6 md:p-9 flex flex-col justify-center">
            <span className="text-[11px] font-bold text-white bg-rose-500 px-3 py-1 rounded-full w-fit">منتخب سردبیر ⭐</span>
            <h2 className="font-black text-[20px] md:text-[24px] leading-9 mt-3 group-hover:text-teal-700 transition">{first.title}</h2>
            <p className="text-[13.5px] text-slate-500 leading-7 mt-2">{first.excerpt}</p>
            <p className="text-[12px] text-slate-400 mt-4">{first.author} • {first.date} • {toFa(first.readTime)} دقیقه</p>
          </div>
        </Link>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
          {rest.map((a) => (
            <Link key={a.slug} href={`/blog/${a.slug}`} className="group bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl transition">
              <div className="aspect-[16/9] overflow-hidden"><img src={a.image} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" /></div>
              <div className="p-4">
                <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full">{a.category}</span>
                <h3 className="font-black text-[14.5px] leading-7 mt-2">{a.title}</h3>
                <p className="text-[12.5px] text-slate-500 line-clamp-2 mt-1.5">{a.excerpt}</p>
                <p className="text-[11.5px] text-slate-400 mt-3">{a.author} • {toFa(a.readTime)} دقیقه</p>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
