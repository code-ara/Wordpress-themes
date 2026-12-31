"use client";

import { useState } from "react";
import { useStore } from "@/components/store";
import { MailIcon } from "@/components/icons";
import { subscribeNewsletter } from "@/lib/demo-bridge";

export function NewsletterForm() {
  const { notify } = useStore();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) {
      notify("لطفاً یک ایمیل معتبر وارد کنید", "error");
      return;
    }
    setState("loading");
    try {
      const data = await subscribeNewsletter(email);
      if (!data.ok) {
        notify(data.error ?? "ثبت انجام نشد", "error");
      } else {
        notify("عضویت شما در خبرنامه ثبت شد");
        setEmail("");
      }
    } catch {
      notify("خطا در ارتباط با سرور", "error");
    } finally {
      setState("idle");
    }
  }

  return (
    <form onSubmit={submit} className="w-full">
      <label
        htmlFor="newsletter-email"
        className="mb-2 block text-[13px] font-bold text-sand-100"
      >
        عضویت در خبرنامه تخفیف‌ها
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <MailIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sand-400" />
          <input
            id="newsletter-email"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="h-11 w-full rounded-xl border border-white/12 bg-white/8 pr-10 pl-3 text-sm text-sand-50 outline-none transition placeholder:text-sand-400/70 focus:border-accent-400/70 focus:bg-white/12"
          />
        </div>
        <button
          type="submit"
          disabled={state === "loading"}
          className="btn btn-accent h-11 px-5 text-sm disabled:opacity-60"
        >
          {state === "loading" ? "در حال ثبت…" : "عضویت"}
        </button>
      </div>
      <p className="mt-2 text-[11px] text-sand-400">
        هفته‌ای یک ایمیل؛ فقط تخفیف‌های واقعی و راهنمای خرید لوازم خانگی.
      </p>
    </form>
  );
}
