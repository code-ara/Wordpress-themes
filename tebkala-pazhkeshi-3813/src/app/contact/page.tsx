"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";

export default function ContactPage() {
  const [f, setF] = useState({ name: "", phone: "", subject: "مشاوره خرید", message: "" });
  const [msg, setMsg] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("در حال ارسال…");
    const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const j = await r.json();
    setMsg(j.message ?? j.error ?? "");
    if (j.ok) setF({ name: "", phone: "", subject: "مشاوره خرید", message: "" });
  };
  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6 grid lg:grid-cols-3 gap-4">
        <div className="space-y-3">
          {[
            { icon: Phone, t: "تلفن مشاوره و سفارش", d: "021-9100 9000 (شنبه تا جمعه ۸ تا ۲۲)", ltr: true },
            { icon: Mail, t: "ایمیل", d: "support@tebkala.ir", ltr: true },
            { icon: MapPin, t: "فروشگاه مرکزی", d: "تهران، خ جمهوری، پاساژ پزشکی نور، ط۲ واحد۱۴" },
            { icon: Clock, t: "ساعت کاری", d: "شنبه تا پنجشنبه ۸ تا ۲۰ — جمعه ۹ تا ۱۳" },
          ].map((x) => (
            <div key={x.t} className="bg-white rounded-2xl border border-slate-100 p-5 flex gap-3">
              <span className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 grid place-items-center shrink-0"><x.icon size={19} /></span>
              <span><b className="block text-sm">{x.t}</b><span className="block text-[13px] text-slate-500 mt-1" dir={x.ltr ? "ltr" : "rtl"}>{x.d}</span></span>
            </div>
          ))}
          <div className="rounded-2xl overflow-hidden border border-slate-100 h-56 bg-slate-200 grid place-items-center text-slate-500 text-sm font-bold">
            نقشه: خیابان جمهوری تهران 📍
          </div>
        </div>
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 p-6 md:p-8">
          <h1 className="font-black text-[22px]">تماس با طب‌کالا</h1>
          <p className="text-[13px] text-slate-500 mt-1">برای مشاوره خرید، استعلام عمده و خدمات پس از فروش پیام بگذارید؛ تا ۲۴ ساعت پاسخ می‌دهیم.</p>
          <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3 mt-5">
            <label className="block"><span className="text-[12.5px] font-bold">نام *</span>
              <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="mt-1.5 w-full h-12 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500" placeholder="نام شما" /></label>
            <label className="block"><span className="text-[12.5px] font-bold">موبایل</span>
              <input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} className="mt-1.5 w-full h-12 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-500" placeholder="0912…" dir="ltr" /></label>
            <label className="block sm:col-span-2"><span className="text-[12.5px] font-bold">موضوع</span>
              <select value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} className="mt-1.5 w-full h-12 rounded-xl border border-slate-200 px-3.5 text-sm bg-white">
                {["مشاوره خرید", "خرید عمده و سازمانی", "خدمات پس از فروش و گارانتی", "پیگیری سفارش", "سایر"].map((s) => <option key={s}>{s}</option>)}
              </select></label>
            <label className="block sm:col-span-2"><span className="text-[12.5px] font-bold">متن پیام *</span>
              <textarea value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} rows={5} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3.5 text-sm outline-none focus:border-teal-500" placeholder="سلام، برای تجهیز مطب…" /></label>
            <div className="sm:col-span-2 flex items-center gap-3">
              <button className="px-8 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm flex items-center gap-2"><Send size={16} /> ارسال پیام</button>
              {msg && <span className="text-[13px] font-bold text-teal-700">{msg}</span>}
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}
