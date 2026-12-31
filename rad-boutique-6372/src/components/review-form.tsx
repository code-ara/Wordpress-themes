"use client";

import { useState, useTransition, type FormEvent } from "react";
import { submitReview } from "@/app/actions";
import { toFa } from "@/lib/format";

const RATING_LABELS = ["", "ضعیف", "متوسط", "خوب", "خیلی خوب", "عالی"];

export function ReviewForm({ productId }: { productId: number }) {
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        const res = await submitReview({ productId, author, rating, body });
        if (res.ok) {
          setResult({ ok: true, text: res.message });
          setAuthor("");
          setRating(0);
          setBody("");
        } else {
          setResult({ ok: false, text: res.error });
        }
      } catch {
        setResult({ ok: false, text: "ثبت دیدگاه انجام نشد. دوباره تلاش کنید." });
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="border border-line bg-white p-5 sm:p-6">
      <h3 className="display text-2xl">دیدگاه شما</h3>
      <p className="mt-1 text-[13px] text-muted">دیدگاه‌ها بعد از بررسی منتشر می‌شوند.</p>

      <fieldset className="mt-5">
        <legend className="field-label">
          امتیاز {rating > 0 && <span className="font-normal text-muted">({RATING_LABELS[rating]})</span>}
        </legend>
        <div className="flex gap-1" role="radiogroup" aria-label="امتیاز از ۱ تا ۵">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${toFa(n)} ستاره`}
              onClick={() => setRating(n)}
              className="grid h-11 w-10 cursor-pointer place-items-center rounded-[3px] transition-colors hover:bg-cloth"
            >
              <svg viewBox="0 0 20 20" className={`h-7 w-7 ${n <= rating ? "fill-tape-deep" : "fill-line"}`}>
                <path d="m10 1.8 2.5 5.3 5.7.7-4.200 4 1.1 5.7L10 14.7l-5.1 2.8L6 11.800l-4.200-4 5.7-.7L10 1.8Z" />
              </svg>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-4">
        <label htmlFor="review-author" className="field-label">
          نام
        </label>
        <input
          id="review-author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          maxLength={60}
          autoComplete="name"
          className="field"
        />
      </div>

      <div className="mt-4">
        <label htmlFor="review-body" className="field-label">
          متن دیدگاه
        </label>
        <textarea
          id="review-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
          maxLength={1000}
          placeholder="سایز، جنس و دوخت چطور بود؟"
          className="field h-auto py-3 leading-7"
        />
      </div>

      <p role="status" className={`mt-3 min-h-5 text-[13.5px] ${result?.ok ? "text-pine" : "text-wine"}`}>
        {result?.text}
      </p>

      <button type="submit" disabled={pending} className="btn btn-ink mt-2 w-full sm:w-auto">
        {pending ? "در حال ارسال…" : "ثبت دیدگاه"}
      </button>
    </form>
  );
}
