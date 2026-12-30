import { StarIcon } from "@/components/Icons";

export function Rating({
  value,
  count,
  size = "sm",
  showValue = false,
}: {
  value: number;
  count?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
}) {
  const clamped = Math.max(0, Math.min(5, value));
  const dim = size === "lg" ? "size-5" : size === "md" ? "size-4" : "size-3.5";

  return (
    <span className="inline-flex items-center gap-1">
      <span className="relative inline-flex" dir="ltr">
        <span className="flex text-plum-200">
          {Array.from({ length: 5 }).map((_, index) => (
            <StarIcon key={index} className={dim} />
          ))}
        </span>
        <span
          className="absolute inset-0 flex overflow-hidden text-gold-500"
          style={{ width: `${(clamped / 5) * 100}%` }}
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <StarIcon key={index} className={`${dim} shrink-0`} filled />
          ))}
        </span>
      </span>
      {showValue && (
        <span className="text-[11.5px] font-bold text-plum-700">
          {clamped.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}
        </span>
      )}
      {typeof count === "number" && (
        <span className="text-[11px] text-plum-400">({count.toLocaleString("fa-IR")})</span>
      )}
    </span>
  );
}
