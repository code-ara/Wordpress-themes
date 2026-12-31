"use client";

import { useState } from "react";
import { toFa } from "@/lib/format";
import { sized } from "@/lib/images";

export function Gallery({ images, name, badge }: { images: string[]; name: string; badge?: string | null }) {
  const [index, setIndex] = useState(0);
  const current = images[Math.min(index, images.length - 1)];

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {images.length > 1 && (
        <div className="flex gap-2.5 sm:w-20 sm:shrink-0 sm:flex-col" role="tablist" aria-label="تصاویر محصول">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`تصویر ${toFa(i + 1)} از ${toFa(images.length)}`}
              onClick={() => setIndex(i)}
              className={`aspect-[3/4] w-16 cursor-pointer overflow-hidden border-2 bg-line/60 transition-colors sm:w-full ${
                i === index ? "border-ink" : "border-transparent hover:border-ink/30"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sized(src, 160, 214)} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-[3/4] min-w-0 flex-1 overflow-hidden bg-line/60">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={current}
            src={sized(current, 1000, 1334)}
            alt={name}
            fetchPriority="high"
            className="rise h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-sm text-muted">تصویری ثبت نشده است</div>
        )}
        {badge && (
          <span className="absolute top-0 right-0 bg-tape px-3 py-1.5 text-[13px] font-bold text-ink">{badge}</span>
        )}
      </div>
    </div>
  );
}
