import { toFa } from "@/lib/format";

/** A strip of tailor's measuring tape: the visual signature of the shop. */
export function Tape({ className = "", thin = false }: { className?: string; thin?: boolean }) {
  return (
    <div aria-hidden="true" className={`tape flex overflow-hidden ${thin ? "h-5" : "h-7"} ${className}`}>
      {Array.from({ length: 48 }, (_, i) => (
        <span
          key={i}
          className={`flex w-20 shrink-0 items-end justify-end pe-1.5 font-bold leading-none text-ink/85 ${
            thin ? "pb-px text-[9px]" : "pb-[3px] text-[10px]"
          }`}
        >
          {toFa((i + 1) * 10)}
        </span>
      ))}
    </div>
  );
}
