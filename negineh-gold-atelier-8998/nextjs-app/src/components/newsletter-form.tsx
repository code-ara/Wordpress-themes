"use client";

import { useState } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.includes("@")) {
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
      const data = (await res.json()) as { ok: boolean; message: string };
      setState(data.ok ? "done" : "error");
      setMessage(data.message);
      if (data.ok) setEmail("");
    } catch {
      setState("error");
      setMessage("ارتباط با سرور برقرار نشد.");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="flex gap-2">
        <input
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="ایمیل شما"
          dir="ltr"
          className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-gold-300 focus:outline-none"
        />
        <button type="submit" disabled={state === "loading"} className="btn btn-gold !px-4">
          {state === "loading" ? "…" : "عضویت"}
        </button>
      </div>
      {message ? (
        <p className={`text-xs font-bold ${state === "done" ? "text-gold-200" : "text-rose-300"}`}>
          {message}
        </p>
      ) : null}
    </form>
  );
}
