"use client";

import { useState } from "react";

import { CheckIcon } from "@/components/Icons";

const subjects = [
  "مشاوره انتخاب محصول",
  "پیگیری سفارش",
  "بازگشت یا تعویض کالا",
  "همکاری و تأمین کالا",
  "سایر موارد",
];

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: subjects[0], body: "" });
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setState("idle");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.name.trim().length < 3) {
      setState("error");
      setMessage("نام خود را وارد کنید.");
      return;
    }
    if (form.body.trim().length < 15) {
      setState("error");
      setMessage("متن پیام باید حداقل ۱۵ کاراکتر باشد.");
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setState("done");
      setMessage("پیام شما ثبت شد؛ کارشناسان ما حداکثر تا ۲۴ ساعت پاسخ می‌دهند.");
      setForm({ name: "", email: "", phone: "", subject: subjects[0], body: "" });
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "ارسال پیام ناموفق بود.");
    }
  };

  if (state === "done") {
    return (
      <div className="card flex flex-col items-center gap-4 px-6 py-14 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckIcon className="size-8" />
        </span>
        <div>
          <h2 className="text-lg font-black text-plum-950">پیام شما ثبت شد</h2>
          <p className="mt-2 text-[13px] leading-7 text-plum-600">{message}</p>
        </div>
        <button type="button" onClick={() => setState("idle")} className="btn btn-ghost h-11 px-6 text-[13px]">
          ارسال پیام جدید
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card p-5 sm:p-7">
      <h2 className="text-[17px] font-extrabold text-plum-950">فرم تماس با ما</h2>
      <p className="mt-1.5 text-[12.5px] leading-6 text-plum-500">
        هر سؤال، پیشنهاد یا انتقادی دارید برایمان بنویسید.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[12px] font-bold text-plum-800">نام و نام خانوادگی *</label>
          <input
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            className="field h-11 rounded-xl text-[13px]"
            placeholder="مثلاً سارا کریمی"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[12px] font-bold text-plum-800">شماره تماس</label>
          <input
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            dir="ltr"
            className="field h-11 rounded-xl text-left text-[13px]"
            placeholder="09xxxxxxxxx"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[12px] font-bold text-plum-800">ایمیل</label>
          <input
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            dir="ltr"
            className="field h-11 rounded-xl text-left text-[13px]"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[12px] font-bold text-plum-800">موضوع</label>
          <select
            value={form.subject}
            onChange={(event) => update("subject", event.target.value)}
            className="field h-11 cursor-pointer rounded-xl text-[13px]"
          >
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-[12px] font-bold text-plum-800">متن پیام *</label>
          <textarea
            value={form.body}
            onChange={(event) => update("body", event.target.value)}
            rows={5}
            className="field resize-none rounded-xl text-[13px] leading-7"
            placeholder="پیام خود را بنویسید…"
          />
        </div>
      </div>

      {state === "error" && message && (
        <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-2.5 text-[12.5px] font-bold text-rose-600">
          {message}
        </p>
      )}

      <button type="submit" disabled={state === "loading"} className="btn btn-primary mt-5 h-12 px-8 text-sm">
        {state === "loading" ? "در حال ارسال…" : "ارسال پیام"}
      </button>
    </form>
  );
}
