"use client";

import { useState, type ReactNode } from "react";

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [""];
  const current = list[Math.min(active, list.length - 1)];

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl border border-cream-dark bg-white">
        <img src={current} alt={title} className="h-[420px] w-full object-cover" />
        <span className="absolute bottom-3 right-3 rounded-lg bg-black/60 px-3 py-1 text-[12px] font-bold text-gold-100">
          تصویر {active + 1} از {list.length}
        </span>
      </div>
      <div className="flex gap-3 overflow-x-auto no-scrollbar">
        {list.map((image, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setActive(index)}
            className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
              index === active ? "border-gold-400" : "border-cream-dark hover:border-gold-200"
            }`}
          >
            <img src={image} alt={`${title} ${index + 1}`} className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProductTabs({ tabs }: { tabs: { id: string; label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.id ?? "");
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap gap-1 border-b border-cream-dark bg-cream p-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={`rounded-lg px-4 py-2 text-[13px] font-black transition ${
              active === tab.id ? "bg-ink text-gold-200" : "text-ink-soft hover:bg-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="p-6">{current?.content}</div>
    </div>
  );
}
