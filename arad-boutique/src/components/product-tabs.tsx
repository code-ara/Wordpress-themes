"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { IS_STATIC, toFaDigits } from "@/lib/format";
import { addStaticReview, getStaticProductReviews } from "@/lib/static-orders";
import { useStore } from "./store-context";
import { Stars } from "./ui";

type ReviewView = { id: number; name: string; rating: number; comment: string; date: string };

export function ProductTabs({
  productId,
  productName,
  description,
  attributes,
  reviews,
  ratingAvg,
}: {
  productId: number;
  productName: string;
  description: string;
  attributes: [string, string][];
  reviews: ReviewView[];
  ratingAvg: number;
}) {
  const { notify } = useStore();
  const [tab, setTab] = useState<"desc" | "info" | "reviews">("desc");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", comment: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState("");
  const [localReviews, setLocalReviews] = useState<ReviewView[] | null>(null);

  useEffect(() => {
    if (!IS_STATIC) return;
    const list = getStaticProductReviews(productId).map((r) => ({
      id: r.id,
      name: r.name,
      rating: r.rating,
      comment: r.comment,
      date: new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "long", day: "numeric" }).format(r.createdAt),
    }));
    setLocalReviews(list);
  }, [productId]);

  useEffect(() => {
    const sync = () => {
      if (window.location.hash === "#reviews") setTab("reviews");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!rating) return notify("لطفاً امتیاز خود را انتخاب کنید.", "error");
    if (IS_STATIC) {
      const created = addStaticReview({ productId, rating, ...form });
      setLocalReviews((prev) => [
        { id: created.id, name: created.name, rating: created.rating, comment: created.comment, date: "هم‌اکنون" },
        ...(prev ?? reviews),
      ]);
      setSent("دیدگاه شما با موفقیت ثبت و نمایش داده شد. سپاس از همراهی شما!");
      setForm({ name: "", email: "", comment: "" });
      setRating(0);
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, ...form }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "خطا در ثبت دیدگاه");
      setSent(data.message || "دیدگاه شما ثبت شد.");
      setForm({ name: "", email: "", comment: "" });
      setRating(0);
    } catch (err) {
      notify(err instanceof Error ? err.message : "خطا در ثبت دیدگاه", "error");
    } finally {
      setSending(false);
    }
  };

  const shownReviews = localReviews ?? reviews;
  const tabs = [
    { id: "desc" as const, label: "توضیحات" },
    { id: "info" as const, label: "اطلاعات بیشتر" },
    { id: "reviews" as const, label: `نظرات (${toFaDigits(shownReviews.length)})` },
  ];

  return (
    <div id="reviews" className="scroll-mt-40 rounded-2xl border border-stone-200 bg-white">
      <div className="no-scrollbar flex overflow-x-auto border-b border-stone-200 px-2 sm:px-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`relative shrink-0 px-4 py-4 text-[15px] font-bold transition sm:px-6 ${
              tab === t.id ? "text-ink" : "text-stone-400 hover:text-ink"
            }`}
          >
            {t.label}
            {tab === t.id && <span className="absolute inset-x-3 -bottom-px h-0.5 bg-brand-500" />}
          </button>
        ))}
      </div>

      <div className="p-6 sm:p-8">
        {tab === "desc" && (
          <div>
            <h2 className="mb-4 text-lg font-bold">نقد و بررسی {productName}</h2>
            <p className="prose-fa text-stone-700">{description || "توضیحاتی برای این محصول ثبت نشده است."}</p>
          </div>
        )}

        {tab === "info" && (
          <table className="w-full max-w-2xl text-sm">
            <tbody>
              {attributes.map(([k, v]) => (
                <tr key={k} className="border-b border-stone-100 last:border-0">
                  <th className="w-40 py-3 text-start font-bold text-stone-600">{k}</th>
                  <td className="py-3 text-stone-800">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === "reviews" && (
          <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
            <div>
              <div className="mb-6 flex items-center gap-4">
                <span className="text-4xl font-black">{toFaDigits(ratingAvg ? ratingAvg.toFixed(1) : "0")}</span>
                <div>
                  <Stars rating={ratingAvg} size={18} />
                  <p className="mt-1 text-xs text-stone-500">بر اساس {toFaDigits(shownReviews.length)} دیدگاه خریداران</p>
                </div>
              </div>
              {shownReviews.length === 0 ? (
                <p className="rounded-xl bg-stone-50 p-6 text-sm text-stone-600">
                  هنوز دیدگاهی ثبت نشده است. اولین نفری باشید که درباره «{productName}» نظر می‌دهد.
                </p>
              ) : (
                <ul className="space-y-4">
                  {shownReviews.map((r) => (
                    <li key={r.id} className="rounded-xl border border-stone-100 bg-stone-50/60 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">
                            {r.name.charAt(0)}
                          </span>
                          <div>
                            <p className="text-sm font-bold">{r.name}</p>
                            <p className="text-xs text-stone-500">{r.date}</p>
                          </div>
                        </div>
                        <Stars rating={r.rating} />
                      </div>
                      <p className="mt-3 text-sm leading-7 text-stone-700">{r.comment}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="h-fit rounded-xl border border-stone-200 p-6">
              <h3 className="text-base font-bold">دیدگاه خود را بنویسید</h3>
              <p className="mt-1 text-xs text-stone-500">نشانی ایمیل شما منتشر نخواهد شد.</p>
              {sent ? (
                <p className="mt-5 rounded-lg bg-green-50 p-4 text-sm leading-7 text-green-800">{sent}</p>
              ) : (
                <form onSubmit={submit} className="mt-5 space-y-4">
                  <div>
                    <span className="label">امتیاز شما *</span>
                    <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
                      {[1, 2, 3, 4, 5].map((i) => (
                        <button
                          type="button"
                          key={i}
                          onMouseEnter={() => setHover(i)}
                          onClick={() => setRating(i)}
                          aria-label={`${i} ستاره`}
                        >
                          <Star
                            size={26}
                            className={
                              i <= (hover || rating) ? "fill-brand-400 text-brand-400" : "fill-stone-200 text-stone-200"
                            }
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="label" htmlFor="rv-comment">
                      دیدگاه شما *
                    </label>
                    <textarea
                      id="rv-comment"
                      required
                      rows={4}
                      value={form.comment}
                      onChange={(e) => setForm({ ...form, comment: e.target.value })}
                      className="field"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="rv-name">
                      نام *
                    </label>
                    <input
                      id="rv-name"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="field"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="rv-email">
                      ایمیل
                    </label>
                    <input
                      id="rv-email"
                      type="email"
                      dir="ltr"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="field"
                    />
                  </div>
                  <button disabled={sending} className="btn btn-dark w-full">
                    {sending ? "در حال ارسال…" : "ثبت دیدگاه"}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
