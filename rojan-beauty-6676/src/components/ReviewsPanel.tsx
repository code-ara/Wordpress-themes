"use client";

import { useState } from "react";

import { CheckIcon, SparkleIcon, StarIcon } from "@/components/Icons";
import { Rating } from "@/components/Rating";
import type { ReviewData } from "@/lib/types";
import { relativeDate } from "@/lib/utils";

export function ReviewsPanel({
  slug,
  initialReviews,
  summary,
}: {
  slug: string;
  initialReviews: ReviewData[];
  summary: { avg: number; count: number; distribution: number[] };
}) {
  const [reviews, setReviews] = useState<ReviewData[]>(initialReviews);
  const [count, setCount] = useState(summary.count);
  const [avg, setAvg] = useState(summary.avg);
  const [distribution, setDistribution] = useState(summary.distribution);

  const [open, setOpen] = useState(false);
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (author.trim().length < 2) return setMessage("نام خود را وارد کنید."), setState("error");
    if (rating < 1) return setMessage("امتیاز محصول را انتخاب کنید."), setState("error");
    if (body.trim().length < 10) return setMessage("متن نظر کوتاه است."), setState("error");

    setState("loading");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productSlug: slug, author, rating, title, body }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setReviews((prev) => [data.review, ...prev]);
      setCount(data.reviewCount);
      setAvg(data.rating);
      setDistribution((prev) => {
        const next = [...prev];
        next[5 - rating] = (next[5 - rating] ?? 0) + 1;
        return next;
      });
      setState("done");
      setMessage("نظر شما با موفقیت ثبت شد. ممنون از همراهی‌تان 🌸");
      setAuthor("");
      setTitle("");
      setBody("");
      setRating(0);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "خطا در ثبت نظر.");
    }
  };

  return (
    <section id="reviews" className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">نظرات خریداران</p>
          <h2 className="section-title mt-2">تجربه دیگران از این محصول</h2>
        </div>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="btn btn-primary h-11 px-6 text-[13px]"
        >
          <SparkleIcon className="size-4" />
          {open ? "بستن فرم نظر" : "ثبت نظر و امتیاز"}
        </button>
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-[19rem_1fr]">
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <p className="text-5xl font-black text-plum-950">
              {avg.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}
            </p>
            <div>
              <Rating value={avg} size="md" />
              <p className="mt-1 text-[12px] text-plum-500">
                از {count.toLocaleString("fa-IR")} نظر ثبت‌شده
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            {distribution.map((value, index) => {
              const stars = 5 - index;
              const percent = count ? Math.round((value / count) * 100) : 0;
              return (
                <div key={stars} className="flex items-center gap-2">
                  <span className="flex w-10 items-center gap-0.5 text-[11px] font-bold text-plum-600">
                    {stars.toLocaleString("fa-IR")}
                    <StarIcon className="size-3.5 text-gold-500" filled />
                  </span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-plum-100">
                    <span
                      className="block h-full rounded-full bg-gold-400 transition-all duration-700"
                      style={{ width: `${percent}%` }}
                    />
                  </span>
                  <span className="w-8 text-left text-[11px] text-plum-400">
                    {value.toLocaleString("fa-IR")}
                  </span>
                </div>
              );
            })}
          </div>

          {open && (
            <form onSubmit={submit} className="animate-fade-up mt-6 space-y-3 border-t border-plum-100 pt-5">
              <div>
                <label className="mb-1.5 block text-[12px] font-bold text-plum-800">امتیاز شما</label>
                <div className="flex items-center gap-1" dir="ltr">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onMouseEnter={() => setHover(value)}
                      onMouseLeave={() => setHover(0)}
                      onClick={() => {
                        setRating(value);
                        setState("idle");
                      }}
                      aria-label={`${value} ستاره`}
                      className={`transition ${
                        value <= (hover || rating) ? "text-gold-500" : "text-plum-200"
                      }`}
                    >
                      <StarIcon className="size-7" filled={value <= (hover || rating)} />
                    </button>
                  ))}
                </div>
              </div>

              <input
                value={author}
                onChange={(event) => setAuthor(event.target.value)}
                placeholder="نام و نام خانوادگی"
                className="field h-11 rounded-xl text-[13px]"
              />
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="عنوان نظر (اختیاری)"
                className="field h-11 rounded-xl text-[13px]"
              />
              <textarea
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="تجربه‌تان از این محصول را بنویسید…"
                rows={4}
                className="field resize-none rounded-xl text-[13px] leading-7"
              />

              {state !== "idle" && message && (
                <p
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-bold ${
                    state === "error"
                      ? "bg-rose-50 text-rose-600"
                      : state === "done"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-cream-200 text-plum-600"
                  }`}
                >
                  {state === "done" && <CheckIcon className="size-4" />}
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={state === "loading"}
                className="btn btn-dark h-11 w-full text-[13px]"
              >
                {state === "loading" ? "در حال ارسال…" : "ثبت نظر"}
              </button>
            </form>
          )}
        </div>

        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-cream-200 text-plum-400">
                <StarIcon className="size-6" />
              </span>
              <p className="text-[14px] font-extrabold text-plum-900">هنوز نظری ثبت نشده است</p>
              <p className="max-w-sm text-[12.5px] leading-6 text-plum-500">
                اگر این محصول را خریده‌اید، تجربه‌تان را بنویسید تا دیگران انتخاب بهتری داشته باشند.
              </p>
            </div>
          ) : (
            reviews.map((review) => (
              <article key={review.id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-full bg-brand-50 text-[14px] font-black text-brand-700">
                      {review.author.slice(0, 1)}
                    </span>
                    <div>
                      <p className="text-[13px] font-extrabold text-plum-900">{review.author}</p>
                      <p className="text-[11px] text-plum-400">
                        خریدار رُژان • {relativeDate(review.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Rating value={review.rating} size="md" />
                    <span className="chip bg-emerald-50 text-emerald-700">
                      <CheckIcon className="size-3" />
                      خرید تأییدشده
                    </span>
                  </div>
                </div>

                {review.title && (
                  <h3 className="mt-4 text-[13.5px] font-extrabold text-plum-900">{review.title}</h3>
                )}
                <p className="mt-1.5 text-[13px] leading-7 text-plum-600">{review.body}</p>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
