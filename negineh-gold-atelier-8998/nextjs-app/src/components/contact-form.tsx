"use client";

import { useState } from "react";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", subject: "", body: "" });
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (form.name.trim().length < 2 || form.body.trim().length < 10) {
      setState("error");
      setMessage("نام و متن پیام را کامل وارد کنید.");
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { ok: boolean; message: string };
      setState(data.ok ? "done" : "error");
      setMessage(data.message);
      if (data.ok) {
        setForm({ name: "", phone: "", email: "", subject: "", body: "" });
      }
    } catch {
      setState("error");
      setMessage("ارتباط با سرور برقرار نشد.");
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <h2 className="text-base font-black text-gold-800">فرم تماس با فروشگاه</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="form-label">نام و نام خانوادگی *</label>
          <input
            className="form-input"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="نام شما"
          />
        </div>
        <div>
          <label className="form-label">شماره‌ی تماس</label>
          <input
            className="form-input"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            placeholder="۰۹۱۲۳۴۵۶۷۸۹"
            inputMode="tel"
          />
        </div>
        <div>
          <label className="form-label">ایمیل</label>
          <input
            className="form-input"
            dir="ltr"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            placeholder="name@example.com"
          />
        </div>
        <div>
          <label className="form-label">موضوع</label>
          <select
            className="form-input"
            value={form.subject}
            onChange={(event) => update("subject", event.target.value)}
          >
            <option value="">انتخاب کنید…</option>
            <option value="مشاوره خرید">مشاوره خرید</option>
            <option value="سفارش ساخت سفارشی">سفارش ساخت سفارشی</option>
            <option value="پیگیری سفارش">پیگیری سفارش</option>
            <option value="فروش طلا و معاوضه">فروش طلا و معاوضه</option>
            <option value="سایر">سایر</option>
          </select>
        </div>
      </div>
      <div>
        <label className="form-label">متن پیام *</label>
        <textarea
          className="form-input"
          rows={5}
          value={form.body}
          onChange={(event) => update("body", event.target.value)}
          placeholder="سؤال یا درخواست خود را بنویسید…"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={state === "loading"} className="btn btn-gold">
          {state === "loading" ? "در حال ارسال…" : "ارسال پیام"}
        </button>
        {message ? (
          <span
            className={`text-[12px] font-bold ${
              state === "done" ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            {message}
          </span>
        ) : null}
      </div>
    </form>
  );
}
