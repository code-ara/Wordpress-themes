"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ArrowLeft, BoxIcon, ClockIcon, ShieldIcon, TruckIcon } from "@/components/Icons";

export default function TrackPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = code.trim();
    if (trimmed.length < 4) {
      setState("error");
      setMessage("کد پیگیری را کامل وارد کنید (مثلاً RJN-10482).");
      return;
    }
    setState("loading");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setState("error");
        setMessage(data.message ?? "سفارشی با این کد پیدا نشد.");
        return;
      }
      router.push(`/order/${encodeURIComponent(trimmed)}`);
    } catch {
      setState("error");
      setMessage("خطا در ارتباط با سرور، دوباره تلاش کنید.");
    }
  };

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-brand-50 text-brand-600">
            <BoxIcon className="size-8" />
          </span>
          <h1 className="mt-5 text-[clamp(1.5rem,3.5vw,2.1rem)] font-black text-plum-950">
            پیگیری سفارش
          </h1>
          <p className="mt-2 text-[13.5px] leading-7 text-plum-600">
            کد پیگیری که در پیامک تأیید سفارش برایتان ارسال شده است را وارد کنید تا وضعیت لحظه‌ای
            مرسوله، جزئیات کالاها و فاکتور را ببینید.
          </p>
        </div>

        <form onSubmit={submit} className="card mt-8 p-5 sm:p-6">
          <label className="mb-2 block text-[12.5px] font-bold text-plum-800">کد پیگیری سفارش</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={code}
              onChange={(event) => {
                setCode(event.target.value.toUpperCase());
                setState("idle");
              }}
              dir="ltr"
              placeholder="RJN-10482"
              className="field h-12 flex-1 rounded-2xl text-left font-mono text-[14px] tracking-wider"
            />
            <button type="submit" disabled={state === "loading"} className="btn btn-primary h-12 px-7 text-sm">
              {state === "loading" ? "در حال بررسی…" : "پیگیری سفارش"}
              <ArrowLeft className="size-4.5" />
            </button>
          </div>

          {state === "error" && message && (
            <p className="mt-3 rounded-2xl bg-rose-50 px-4 py-2.5 text-[12.5px] font-bold text-rose-600">
              {message}
            </p>
          )}

          <p className="mt-4 text-[11.5px] leading-6 text-plum-500">
            نمونه کدهای فعال فروشگاه برای تست:{" "}
            <button
              type="button"
              onClick={() => setCode("RJN-10482")}
              className="font-mono font-bold text-brand-700 underline"
              dir="ltr"
            >
              RJN-10482
            </button>{" "}
            یا{" "}
            <button
              type="button"
              onClick={() => setCode("RJN-10497")}
              className="font-mono font-bold text-brand-700 underline"
              dir="ltr"
            >
              RJN-10497
            </button>
          </p>
        </form>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { icon: TruckIcon, title: "ارسال با پست پیشتاز", text: "کد رهگیری مرسوله پس از ارسال پیامک می‌شود." },
            { icon: ClockIcon, title: "زمان تحویل", text: "تهران ۱ روز کاری، شهرستان ۲ تا ۴ روز کاری." },
            { icon: ShieldIcon, title: "پشتیبانی سفارش", text: "تماس با ۰۲۱-۹۱۰۰۱۲۳۴ از ۹ تا ۲۱." },
          ].map((item) => (
            <div key={item.title} className="card p-4">
              <span className="grid size-10 place-items-center rounded-xl bg-cream-200 text-brand-700">
                <item.icon className="size-5" />
              </span>
              <p className="mt-3 text-[13px] font-extrabold text-plum-900">{item.title}</p>
              <p className="mt-1 text-[11.5px] leading-6 text-plum-500">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
