"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ReviewForm({ productId }: { productId: number }) {
  const router = useRouter();
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, author, rating, body }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error ?? "ثبت دیدگاه انجام نشد.");
        return;
      }
      setStatus("done");
      setMessage("دیدگاه شما ثبت شد. سپاس از همراهی!");
      setAuthor("");
      setBody("");
      setRating(5);
      router.refresh();
    } catch {
      setStatus("error");
      setMessage("ارتباط با سرور برقرار نشد.");
    }
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-ink-100 bg-white p-5"
    >
      <p className="text-sm font-bold text-ink-900">دیدگاه خود را ثبت کنید</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
          required
          minLength={2}
          placeholder="نام و نام خانوادگی"
          className="rounded-xl border border-ink-100 px-3 py-2.5 text-xs outline-none focus:border-brand-400"
        />
        <div className="flex items-center gap-2 rounded-xl border border-ink-100 px-3 py-2">
          <span className="text-xs text-ink-600/60">امتیاز:</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`امتیاز ${star}`}
                className={`text-lg transition ${
                  star <= rating ? "text-accent-500" : "text-ink-100 hover:text-accent-500"
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>
      </div>
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        required
        minLength={10}
        rows={3}
        placeholder="تجربه خود از این محصول را بنویسید..."
        className="mt-3 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs leading-6 outline-none focus:border-brand-400"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={status === "saving"}
          className="rounded-2xl bg-ink-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-brand-600 disabled:opacity-60"
        >
          {status === "saving" ? "در حال ارسال..." : "ارسال دیدگاه"}
        </button>
        {message && (
          <span
            className={`text-[11px] font-semibold ${
              status === "error" ? "text-rose-600" : "text-emerald-600"
            }`}
          >
            {message}
          </span>
        )}
      </div>
    </form>
  );
}
