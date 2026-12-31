"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toFaDigits } from "@/lib/format";

export function ReviewForm({ productId }: { productId: number }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (name.trim().length < 2 || comment.trim().length < 5) {
      setState("error");
      setMessage("نام و متن دیدگاه را کامل وارد کنید.");
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, name, rating, comment }),
      });
      const data = (await res.json()) as { ok: boolean; message: string };
      if (data.ok) {
        setState("done");
        setMessage(data.message);
        setName("");
        setComment("");
        setRating(5);
        router.refresh();
      } else {
        setState("error");
        setMessage(data.message);
      }
    } catch {
      setState("error");
      setMessage("خطا در ارسال دیدگاه.");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-cream-dark bg-cream p-5">
      <h3 className="text-sm font-black text-gold-800">ثبت دیدگاه شما</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="form-label">نام شما</label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="form-input"
            placeholder="مثلاً مریم صادقی"
          />
        </div>
        <div>
          <label className="form-label">امتیاز</label>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                className={`h-10 w-10 rounded-lg border text-lg font-black ${
                  rating >= value
                    ? "border-gold-400 bg-gold-100 text-gold-700"
                    : "border-cream-dark bg-white text-ink-soft/40"
                }`}
                aria-label={`${value} ستاره`}
              >
                ★
              </button>
            ))}
            <span className="self-center pr-2 text-xs text-ink-soft/70">
              {toFaDigits(rating)} از ۵
            </span>
          </div>
        </div>
      </div>
      <div>
        <label className="form-label">متن دیدگاه</label>
        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={3}
          className="form-input"
          placeholder="تجربه‌ی خود از این محصول را بنویسید…"
        />
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={state === "loading"} className="btn btn-gold">
          {state === "loading" ? "در حال ارسال…" : "ارسال دیدگاه"}
        </button>
        {message ? (
          <span
            className={`text-xs font-bold ${state === "done" ? "text-emerald-700" : "text-rose-700"}`}
          >
            {message}
          </span>
        ) : null}
      </div>
    </form>
  );
}
