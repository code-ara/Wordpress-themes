"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { PackageSearch, CheckCircle2 } from "lucide-react";
import { toFa } from "@/lib/format";

export default function TrackPage() {
  const [no, setNo] = useState("");
  const [res, setRes] = useState<null | { found: boolean; status?: string; name?: string; total?: number }>(null);
  const [loading, setLoading] = useState(false);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await fetch("/api/orders");
      const j = await r.json();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const o = (j.orders ?? []).find((x: any) => x.orderNumber === no.trim());
      if (o) setRes({ found: true, status: o.status, name: o.customerName, total: o.total });
      else setRes({ found: false });
    } catch { setRes({ found: false }); }
    setLoading(false);
  };

  const steps = ["ثبت سفارش", "تایید و بسته‌بندی", "تحویل به پست", "تحویل به مشتری"];
  const stage = res?.found ? (res.status === "pending" ? 1 : 2) : 0;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-xl px-4 py-10">
        <div className="bg-white rounded-3xl border border-slate-100 p-7 text-center">
          <span className="w-14 h-14 rounded-2xl bg-teal-50 grid place-items-center mx-auto text-teal-700"><PackageSearch size={26} /></span>
          <h1 className="font-black text-[20px] mt-3">پیگیری سفارش</h1>
          <p className="text-[13px] text-slate-500 mt-1">شماره سفارش پیامک‌شده (مثل TK-4821) را وارد کنید</p>
          <form onSubmit={search} className="flex gap-2 mt-5">
            <input value={no} onChange={(e) => setNo(e.target.value)} placeholder="TK-XXXX" className="flex-1 h-12 rounded-xl bg-slate-100 px-4 font-bold outline-none focus:ring-2 ring-teal-400" dir="ltr" />
            <button className="px-6 h-12 rounded-xl bg-teal-600 text-white font-black text-sm">{loading ? "…" : "پیگیری"}</button>
          </form>
          {res && !res.found && <p className="mt-4 text-[13px] font-bold text-rose-600">سفارشی با این شماره پیدا نشد. شماره را بررسی کنید یا با 91009000 تماس بگیرید.</p>}
          {res?.found && (
            <div className="mt-6 text-right">
              <p className="font-black text-[14px] flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-600" /> سفارش {toFa(no)} به نام {res.name} ثبت شده ✅</p>
              <div className="mt-5 space-y-0">
                {steps.map((s, i) => (
                  <div key={s} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className={`w-8 h-8 rounded-full grid place-items-center font-black text-[13px] ${i <= stage ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-400"}`}>{toFa(i + 1)}</span>
                      {i < steps.length - 1 && <span className={`w-0.5 flex-1 min-h-6 ${i < stage ? "bg-teal-500" : "bg-slate-200"}`} />}
                    </div>
                    <p className={`pb-6 pt-1.5 font-bold text-[13.5px] ${i <= stage ? "text-slate-800" : "text-slate-400"}`}>{s}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
