"use client";

import { useState } from "react";

import { useCart } from "@/components/CartContext";
import { CheckIcon, SparkleIcon } from "@/components/Icons";

export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const { toast } = useCart();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState("error");
      setMessage("ایمیل معتبر وارد کنید.");
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setState("done");
      setMessage(data.duplicate ? "قبلاً عضو شده‌اید 🌸" : "عضویت شما با موفقیت ثبت شد.");
      toast(data.duplicate ? "این ایمیل قبلاً ثبت شده است" : "عضویت در خبرنامه ثبت شد");
      setEmail("");
    } catch {
      setState("error");
      setMessage("خطایی رخ داد، دوباره تلاش کنید.");
    }
  };

  const dark = tone === "dark";

  if (state === "done") {
    return (
      <div
        className={`flex items-center gap-2 rounded-2xl px-4 py-3.5 text-[13px] font-bold ${
          dark ? "bg-white/10 text-cream-100" : "bg-emerald-50 text-emerald-700"
        }`}
      >
        <CheckIcon className="size-5" />
        {message}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div
        className={`flex flex-col gap-2 sm:flex-row ${
          dark ? "" : ""
        }`}
      >
        <input
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setState("idle");
          }}
          placeholder="ایمیل شما"
          dir="ltr"
          className={`field h-12 flex-1 rounded-2xl text-[13px] ${
            dark ? "border-white/15 bg-white/10 text-white placeholder:text-cream-100/50" : ""
          }`}
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className={`btn h-12 shrink-0 gap-1.5 px-6 text-[13px] ${
            dark ? "bg-brand-500 text-white hover:bg-brand-400" : "btn-primary"
          }`}
        >
          <SparkleIcon className="size-4" />
          {state === "loading" ? "در حال ثبت…" : "عضویت"}
        </button>
      </div>
      {state === "error" && <p className="mt-2 text-[12px] font-semibold text-rose-500">{message}</p>}
    </form>
  );
}
