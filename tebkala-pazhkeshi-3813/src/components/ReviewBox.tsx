"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Star, Send } from "lucide-react";
import { toFa } from "@/lib/format";
import { Stars } from "./ProductCard";

type R = { author: string; rating: number; title: string; body: string; date?: string; createdAt?: string };

export default function ReviewBox({ slug }: { slug: string }) {
  const [list, setList] = useState<R[]>([]);
  const [form, setForm] = useState({ author: "", rating: 5, title: "", body: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch(`/api/reviews?product=${slug}`).then((r) => r.json()).then((j) => setList(j.reviews ?? [])).catch(() => {});
  }, [slug]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.author || !form.body) { setMsg("نام و متن دیدگاه الزامی است"); return; }
    setMsg("در حال ثبت…");
    const r = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, productSlug: slug }) });
    const j = await r.json();
    setMsg(j.message ?? "ثبت شد");
    if (j.ok) { setList([{ ...form, date: "همین حالا" }, ...list]); setForm({ author: "", rating: 5, title: "", body: "" }); }
  };

  return (
    <div className="mt-8 border-t border-slate-100 pt-6">
      <h3 className="font-black text-lg flex items-center gap-2"><MessageSquare size={19} className="text-teal-700" /> دیدگاه‌ها ({toFa(list.length)})</h3>
      <div className="mt-4 space-y-3">
        {list.length === 0 && <p className="text-[13px] text-slate-400 bg-slate-50 rounded-2xl p-4">هنوز دیدگاهی ثبت نشده — اولین نفر باشید!</p>}
        {list.map((r, i) => (
          <div key={i} className="rounded-2xl border border-slate-100 p-4">
            <div className="flex items-center justify-between">
              <p className="font-black text-[13px]">{r.author}</p>
              <Stars rating={r.rating} />
            </div>
            {r.title && <p className="font-bold text-[13px] mt-1.5">{r.title}</p>}
            <p className="text-[13px] text-slate-600 leading-7 mt-1">{r.body}</p>
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="mt-5 rounded-2xl bg-slate-50 p-4 space-y-3">
        <p className="font-black text-[14px]">دیدگاه خود را بنویسید</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="نام شما *" className="h-11 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-teal-500 bg-white" />
          <div className="flex items-center gap-1 bg-white rounded-xl border border-slate-200 px-3 h-11">
            <span className="text-[12px] font-bold text-slate-500 ml-2">امتیاز:</span>
            {[5, 4, 3, 2, 1].map((s) => (
              <button type="button" key={s} onClick={() => setForm({ ...form, rating: s })}>
                <Star size={18} className={s <= form.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
              </button>
            ))}
          </div>
        </div>
        <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="عنوان دیدگاه" className="w-full h-11 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-teal-500 bg-white" />
        <textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="تجربه خرید و استفاده… *" rows={3} className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-teal-500 bg-white" />
        <div className="flex items-center gap-3">
          <button className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm flex items-center gap-1.5"><Send size={15} /> ثبت دیدگاه</button>
          {msg && <span className="text-[12.5px] font-bold text-teal-700">{msg}</span>}
        </div>
      </form>
    </div>
  );
}
