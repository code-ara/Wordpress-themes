"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { IS_STATIC } from "@/lib/format";
import { useStore } from "./store-context";

export function NewsletterForm() {
  const { notify } = useStore();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      notify("لطفاً یک ایمیل معتبر وارد کنید.", "error");
      return;
    }
    if (IS_STATIC) {
      notify("عضویت شما در خبرنامه آراد با موفقیت ثبت شد. 🎉");
      setEmail("");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "خطا در ثبت ایمیل");
      notify(data.message || "عضویت شما در خبرنامه با موفقیت ثبت شد.");
      setEmail("");
    } catch (err) {
      notify(err instanceof Error ? err.message : "خطا در ثبت ایمیل", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex w-full max-w-md overflow-hidden rounded-full bg-white/10 p-1 ring-1 ring-white/15">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="ایمیل خود را وارد کنید"
        dir="ltr"
        className="min-w-0 flex-1 bg-transparent px-4 text-left text-sm text-white outline-none placeholder:text-right placeholder:text-stone-400"
        aria-label="ایمیل"
      />
      <button
        disabled={loading}
        className="flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
      >
        <Send size={15} />
        {loading ? "…" : "عضویت"}
      </button>
    </form>
  );
}
