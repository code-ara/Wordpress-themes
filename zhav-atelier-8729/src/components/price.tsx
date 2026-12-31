import { toman } from "@/lib/utils";

export function Price({
  price,
  salePrice,
  size = "base",
}: {
  price: number;
  salePrice: number | null;
  size?: "base" | "lg";
}) {
  const current = salePrice ?? price;
  const main = size === "lg" ? "text-3xl" : "text-base";
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span
        className={`font-extrabold ${main} ${salePrice ? "text-blush-600" : "text-ink-900"}`}
      >
        {toman(current)}
        <span className="ms-1 text-xs font-medium text-ink-500">تومان</span>
      </span>
      {salePrice !== null && (
        <span className="text-sm text-ink-400 line-through decoration-blush-400/60">
          {toman(price)}
        </span>
      )}
    </div>
  );
}