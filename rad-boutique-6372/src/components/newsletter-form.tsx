"use client";

import { useState, useTransition, type FormEvent } from "react";
import { subscribeNewsletter } from "@/app/actions";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        const res = await subscribeNewsletter(email);
        if (res.ok) {
          setResult({ ok: true, text: res.message });
          setEmail("");
        } else {
          setResult({ ok: false, text: res.error });
        }
      } catch {
        setResult({ ok: false, text: "ثبت ایمیل انجام نشد. دوباره تلاش کنید." });
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor="newsletter-email" className="mb-2 block text-sm text-white/75">
        ایمیل شما
      </label>
      <div className="flex gap-2">
        <input
          id="newsletter-email"
          type="email"
          dir="ltr"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
          aria-describedby="newsletter-status"
          className="h-12 min-w-0 flex-1 rounded-[3px] border border-white/20 bg-white/5 px-3.5 text-left text-[15px] text-chalk placeholder:text-white/35 focus:border-tape focus:ring-2 focus:ring-tape/40 focus:outline-none"
        />
        <button type="submit" disabled={pending} className="btn btn-tape shrink-0 px-5">
          {pending ? "در حال ثبت…" : "عضویت"}
        </button>
      </div>
      <p
        id="newsletter-status"
        role="status"
        className={`mt-2 min-h-5 text-[13px] ${result?.ok ? "text-tape" : "text-[#f0a6ae]"}`}
      >
        {result?.text}
      </p>
    </form>
  );
}
