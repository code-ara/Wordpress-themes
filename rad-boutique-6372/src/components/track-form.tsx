"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { findOrder } from "@/app/actions";

export function TrackForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const res = await findOrder(code, phone);
        if (res.ok) router.push(res.url);
        else setError(res.error);
      } catch {
        setError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="border border-line bg-white p-5 sm:p-7">
      <div>
        <label htmlFor="track-code" className="field-label">
          کد سفارش
        </label>
        <input
          id="track-code"
          dir="ltr"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="RD12345678"
          maxLength={20}
          className="field text-left uppercase placeholder:normal-case"
        />
      </div>
      <div className="mt-4">
        <label htmlFor="track-phone" className="field-label">
          شمارهٔ موبایلِ ثبت‌شده در سفارش
        </label>
        <input
          id="track-phone"
          type="tel"
          dir="ltr"
          inputMode="numeric"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          autoComplete="tel"
          placeholder="09123456789"
          maxLength={16}
          className="field text-left"
        />
      </div>
      <p role="alert" className="field-error min-h-5">
        {error}
      </p>
      <button type="submit" disabled={pending} className="btn btn-ink mt-2 w-full">
        {pending ? "در حال جست‌وجو…" : "نمایش وضعیت سفارش"}
      </button>
    </form>
  );
}
