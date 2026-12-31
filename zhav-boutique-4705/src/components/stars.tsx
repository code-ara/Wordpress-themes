import { IconStar } from "@/components/icons";
import { faNum } from "@/lib/utils";

export function Stars({
  rating,
  reviews,
  size = "h-3.5 w-3.5",
}: {
  rating: number;
  reviews?: number;
  size?: string;
}) {
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
  return (
    <div className="flex items-center gap-1.5">
      <span className="relative inline-flex" dir="rtl" aria-label={`امتیاز ${rating} از ۵`}>
        <span className="flex text-cream-300">
          {[...Array(5)].map((_, i) => (
            <IconStar key={i} className={size} />
          ))}
        </span>
        <span
          className="absolute inset-y-0 start-0 flex overflow-hidden text-gold-500"
          style={{ width: `${pct}%` }}
        >
          {[...Array(5)].map((_, i) => (
            <IconStar key={i} className={`${size} shrink-0`} />
          ))}
        </span>
      </span>
      {reviews !== undefined && (
        <span className="text-xs text-ink-400">({faNum(reviews)} دیدگاه)</span>
      )}
    </div>
  );
}