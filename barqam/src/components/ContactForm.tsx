"use client";

import { useState } from "react";
import { useStore } from "@/components/store";
import { CheckIcon } from "@/components/icons";
import { submitMessage } from "@/lib/demo-bridge";

const SUBJECTS = [
  "مشاوره پیش از خرید",
  "پیگیری سفارش و ارسال",
  "درخواست نصب یا سرویس",
  "خدمات گارانتی و بازگشت کالا",
  "خرید اقساطی",
  "همکاری و فروش عمده",
];

export function ContactForm() {
  const { notify } = useStore();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    subject: SUBJECTS[0],
    text: "",
  });
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    setError(null);
    try {
      const data = await submitMessage(form);
      if (!data.ok) {
        setError(data.error ?? "ارسال پیام ناموفق بود");
        notify(data.error ?? "ارسال پیام ناموفق بود", "error");
        setState("idle");
        return;
      }
      setState("done");
      notify("پیام شما ثبت شد؛ حداکثر تا ۲ ساعت کاری پاسخ می‌دهیم");
    } catch {
      setError("ارتباط با سرور برقرار نشد");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="card-soft flex flex-col items-center gap-3 p-8 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckIcon className="h-7 w-7" />
        </span>
        <h3 className="text-[16px] font-extrabold text-ink">پیام شما ثبت شد</h3>
        <p className="max-w-sm text-[12.5px] leading-7 text-ink-soft">
          کارشناسان پشتیبانی برقام در ساعات کاری (۹ تا ۲۱) با شماره {form.phone || "شما"}
          تماس می‌گیرند. برای موارد فوری می‌توانید مستقیم تماس بگیرید.
        </p>
        <button
          type="button"
          onClick={() => {
            setState("idle");
            setForm({ name: "", phone: "", email: "", subject: SUBJECTS[0], text: "" });
          }}
          className="btn btn-ghost mt-2 h-10 px-5 text-[12.5px]"
        >
          ارسال پیام جدید
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card-soft p-5 md:p-6">
      <h2 className="text-[16px] font-extrabold text-ink">فرم تماس با پشتیبانی</h2>
      <p className="mt-1.5 text-[12px] text-ink-soft">
        موضوع را انتخاب کنید و جزئیات را بنویسید؛ پاسخ حداکثر تا ۲ ساعت کاری.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-bold text-ink">نام و نام خانوادگی *</span>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="field h-11 text-[12.5px]"
            placeholder="مثلاً رضا کریمی"
            required
            minLength={3}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-bold text-ink">شماره تماس *</span>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="field h-11 text-[12.5px]"
            dir="ltr"
            placeholder="09121234567"
            required
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-bold text-ink">ایمیل (اختیاری)</span>
          <input
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="field h-11 text-[12.5px]"
            dir="ltr"
            placeholder="name@example.com"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-bold text-ink">موضوع *</span>
          <select
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="field h-11 text-[12.5px]"
          >
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-[12px] font-bold text-ink">متن پیام *</span>
          <textarea
            value={form.text}
            onChange={(e) => setForm({ ...form, text: e.target.value })}
            rows={5}
            className="field text-[12.5px] leading-7"
            placeholder="مدل دستگاه، کد سفارش یا سؤال خود را بنویسید…"
            required
            minLength={10}
          />
        </label>
      </div>

      {error && (
        <p className="mt-3 rounded-xl bg-rose-50 p-3 text-[12px] font-semibold text-rose-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={state === "loading"}
        className="btn btn-primary mt-4 h-12 w-full text-[14px] sm:w-auto sm:px-8"
      >
        {state === "loading" ? "در حال ارسال…" : "ارسال پیام"}
      </button>
    </form>
  );
}
