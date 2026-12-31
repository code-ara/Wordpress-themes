"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { asset } from "@/lib/format";

export function ProductGallery({ images, name, badge }: { images: string[]; name: string; badge?: string | null }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const many = images.length > 1;

  return (
    <div className="lg:sticky lg:top-36 lg:self-start">
      <div
        className="relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-2xl bg-stone-100"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset(images[active])}
          alt={name}
          className="h-full w-full object-cover transition-transform duration-200 ease-out"
          style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
        />
        {badge && (
          <span className="absolute start-4 top-4 rounded-md bg-red-600 px-3 py-1.5 text-xs font-bold text-white">{badge}</span>
        )}
        {many && (
          <>
            <button
              onClick={() => setActive((i) => (i - 1 + images.length) % images.length)}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow transition hover:bg-white"
              aria-label="تصویر قبلی"
            >
              <ChevronRight size={18} />
            </button>
            <button
              onClick={() => setActive((i) => (i + 1) % images.length)}
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow transition hover:bg-white"
              aria-label="تصویر بعدی"
            >
              <ChevronLeft size={18} />
            </button>
          </>
        )}
      </div>
      {many && (
        <div className="mt-4 grid grid-cols-5 gap-3">
          {images.map((src, i) => (
            <button
              key={src + i}
              onClick={() => setActive(i)}
              className={`aspect-square overflow-hidden rounded-lg border-2 transition ${
                i === active ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"
              }`}
              aria-label={`تصویر ${i + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(src)} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
