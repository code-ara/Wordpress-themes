"use client";

import { useEffect, useState } from "react";
import { Check, Star } from "lucide-react";
import type { ReviewItem } from "@/lib/queries";
import { faDecimal, faNum, formatJalaliDate } from "@/lib/format";
import { IS_STATIC, apiUrl } from "@/lib/paths";

const LOCAL_KEY = (slug: string) => `nohas_reviews_${slug}`;

function readLocalReviews(slug: string): ReviewItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY(slug));
    return raw ? (JSON.parse(raw) as ReviewItem[]) : [];
  } catch {
    return [];
  }
}

export function ReviewsPanel({
  productSlug,
  initialReviews,
}: {
  productSlug: string;
  initialReviews: ReviewItem[];
}) {
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);

  // تازه‌سازی دیدگاه‌ها: از دیتابیس (فول‌استک) یا حافظهٔ مرورگر (نسخهٔ استاتیک)
  useEffect(() => {
    let cancelled = false;
    const local = readLocalReviews(productSlug);
    if (IS_STATIC) {
      if (local.length) setReviews([...local, ...initialReviews]);
      return;
    }
    (async () => {
      try {
        const res = await fetch(apiUrl(`/api/reviews?slug=${encodeURIComponent(productSlug)}`));
        const data = (await res.json()) as { reviews?: ReviewItem[] };
        if (!cancelled && res.ok && data.reviews && data.reviews.length) setReviews(data.reviews);
      } catch {
        /* نسخهٔ سرور در دسترس نیست؛ دیدگاه‌های اولیه نمایش داده می‌شوند */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productSlug, initialReviews]);
  const [author, setAuthor] = useState("");
  const [city, setCity] = useState("");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const avg =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 5;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg(null);

    if (IS_STATIC) {
      if (author.trim().length < 2 || comment.trim().length < 8) {
        setMsg({ ok: false, text: "لطفاً نام و دیدگاهی حداقل ۸ نویسه بنویسید." });
        setSubmitting(false);
        return;
      }
      const item: ReviewItem = {
        id: Date.now(),
        productSlug,
        author: author.trim(),
        city: city.trim() || "ایران",
        rating,
        title: title.trim() || "دیدگاه خریدار",
        comment: comment.trim(),
        verified: false,
        createdAt: new Date().toISOString(),
      };
      const next = [item, ...readLocalReviews(productSlug)];
      try {
        localStorage.setItem(LOCAL_KEY(productSlug), JSON.stringify(next));
      } catch {}
      setReviews([...next, ...initialReviews]);
      setAuthor("");
      setCity("");
      setTitle("");
      setComment("");
      setRating(5);
      setMsg({ ok: true, text: "دیدگاه شما ثبت و در همین مرورگر ذخیره شد. سپاس از همراهی شما!" });
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch(apiUrl("/api/reviews"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: productSlug, author, city, title, comment, rating }),
      });
      const data = (await res.json()) as {
        reviews?: ReviewItem[];
        error?: string;
      };
      if (res.ok && data.reviews) {
        setReviews(data.reviews);
        setAuthor("");
        setCity("");
        setTitle("");
        setComment("");
        setRating(5);
        setMsg({ ok: true, text: "دیدگاه شما با موفقیت ثبت و منتشر شد. سپاس از همراهی شما!" });
      } else {
        setMsg({ ok: false, text: data.error ?? "ثبت دیدگاه انجام نشد." });
      }
    } catch {
      setMsg({ ok: false, text: "خطای شبکه؛ لطفاً اتصال اینترنت را بررسی کنید." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid items-start gap-12 lg:grid-cols-12">
      {/* لیست دیدگاه‌ها */}
      <div className="lg:col-span-7">
        <div className="flex flex-wrap items-center gap-4 border border-ink bg-paper p-5">
          <div className="text-center pl-5 sm:border-l sm:border-ink/20">
            <p className="font-serif text-5xl font-bold text-clay">{faDecimal(avg)}</p>
            <p className="mt-1 text-xs text-ink-soft">از {faNum(reviews.length)} دیدگاه</p>
          </div>
          <div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`h-5 w-5 ${s <= Math.round(avg) ? "text-clay" : "text-ink/20"}`}
                  fill="currentColor"
                />
              ))}
            </div>
            <p className="mt-2 text-xs text-ink-soft">امتیاز خریدارانی که این کالا را به خانه برده‌اند</p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {reviews.length === 0 ? (
            <p className="border border-ink/20 bg-paper p-8 text-center text-sm text-ink-soft">
              هنوز دیدگاهی ثبت نشده؛ اولین نفر باشید!
            </p>
          ) : (
            reviews.map((r) => (
              <article key={r.id} className="border border-ink bg-paper p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="font-serif text-xl font-bold">{r.title}</h4>
                    <p className="mt-1 text-xs text-ink-soft">
                      {r.author} از {r.city} • {formatJalaliDate(r.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1" aria-label={`امتیاز ${r.rating} از 5`}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-4 w-4 ${s <= r.rating ? "text-clay" : "text-ink/15"}`}
                        fill="currentColor"
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-4 text-sm leading-8 text-ink">{r.comment}</p>
                {r.verified && (
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-sage-deep">
                    <Check className="h-3.5 w-3.5" />
                    خریدار این محصول
                  </p>
                )}
              </article>
            ))
          )}
        </div>
      </div>

      {/* فرم ثبت دیدگاه */}
      <div className="lg:col-span-5">
        <form onSubmit={onSubmit} className="border border-ink bg-paper p-6 hard-shadow-sm">
          <h3 className="font-serif text-2xl font-bold">تجربه‌ی شما چطور بود؟</h3>
          <p className="mt-2 text-xs leading-6 text-ink-soft">
            نظرات پس از ثبت بلافاصله در همین بخش ذخیره و نمایش داده می‌شوند.
          </p>

          <div className="mt-5">
            <span className="block text-xs font-bold">امتیاز شما</span>
            <div className="mt-2 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  aria-label={`امتیاز ${faNum(s)}`}
                  className="p-1"
                >
                  <Star
                    className={`h-7 w-7 transition-transform hover:scale-110 ${s <= rating ? "text-clay" : "text-ink/20"}`}
                    fill={s <= rating ? "currentColor" : "none"}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold">نام شما *</label>
              <input
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full border border-ink bg-paper px-3 py-2.5 text-xs outline-none focus:border-clay"
                placeholder="مثلاً مریم"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold">شهر</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full border border-ink bg-paper px-3 py-2.5 text-xs outline-none focus:border-clay"
                placeholder="تهران"
              />
            </div>
          </div>

          <div className="mt-3">
            <label className="mb-1.5 block text-xs font-bold">عنوان دیدگاه</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-ink bg-paper px-3 py-2.5 text-xs outline-none focus:border-clay"
              placeholder="مثلاً کیفیت عالی و بسته‌بندی تمیز"
            />
          </div>

          <div className="mt-3">
            <label className="mb-1.5 block text-xs font-bold">متن دیدگاه *</label>
            <textarea
              required
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full border border-ink bg-paper px-3 py-2.5 text-xs leading-6 outline-none focus:border-clay"
              placeholder="از جنس، بسته‌بندی، ظاهر یا عملکرد آن برایمان بنویسید..."
            />
          </div>

          {msg && (
            <p
              className={`mt-4 border px-3 py-2.5 text-xs leading-6 ${
                msg.ok ? "border-sage-deep bg-sage/20 text-sage-deep" : "border-clay bg-clay/10 text-clay"
              }`}
            >
              {msg.text}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 w-full border border-ink bg-clay py-3.5 text-xs font-bold text-paper transition-colors hover:bg-ink disabled:opacity-60"
          >
            {submitting ? "در حال ارسال..." : "ثبت و انتشار دیدگاه"}
          </button>
        </form>
      </div>
    </div>
  );
}
