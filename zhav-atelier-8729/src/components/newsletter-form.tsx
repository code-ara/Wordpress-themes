"use client";

import { useState, type FormEvent } from "react";
import { IconCheck, IconLoader, IconMail } from "@/components/icons";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "ok" | "dup" | "error">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || state === "loading") return;
    setState("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok?: boolean; duplicate?: boolean; error?: string };
      if (!res.ok || !data.ok) setState("error");
      else if (data.duplicate) setState("dup");
      else {
        setState("ok");
        setEmail("");
      }
    } catch {
      setState("error");
    }
  };

  return (
    <div>
      <form onSubmit={submit} className="flex gap-2">
        <div className="relative flex-1">
          <IconMail className="absolute start-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-400" />
          <input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setState("idle");
            }}
            placeholder="you@example.com"
            aria-label="ایمیل برای خبرنامه"
            className="field ps-10 text-left"
          />
        </div>
        <button type="submit" disabled={state === "loading"} className="btn-dark shrink-0 px-5">
          {state === "loading" ? <IconLoader className="h-4.5 w-4.5 animate-spin" /> : "عضویت"}
        </button>
      </form>
      {state === "ok" && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-emerald-600">
          <IconCheck className="h-4 w-4" />
          عضویت شما ثبت شد؛ منتظر خبرهای خوب ژاو باشید ✨
        </p>
      )}
      {state === "dup" && (
        <p className="mt-2 text-xs text-ink-500">این ایمیل قبلاً در خبرنامه ثبت شده است.</p>
      )}
      {state === "error" && (
        <p className="mt-2 text-xs font-medium text-blush-600">
          ثبت ایمیل انجام نشد؛ لطفاً نشانی را بررسی و دوباره تلاش کنید.
        </p>
      )}
    </div>
  );
}