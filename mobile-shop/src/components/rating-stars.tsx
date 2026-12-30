import { faDigits } from "@/lib/format";

export function RatingStars({
  rating,
  reviewCount,
  size = "sm",
}: {
  rating: number;
  reviewCount?: number;
  size?: "sm" | "md";
}) {
  const rounded = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`tracking-tight ${size === "sm" ? "text-xs" : "text-sm"}`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={star <= rounded ? "text-accent-500" : "text-ink-100"}>
            ★
          </span>
        ))}
      </span>
      <span className="text-[11px] font-semibold text-ink-700">{faDigits(rating.toFixed(1))}</span>
      {typeof reviewCount === "number" && reviewCount > 0 && (
        <span className="text-[11px] text-ink-600/50">({faDigits(reviewCount)})</span>
      )}
    </span>
  );
}
