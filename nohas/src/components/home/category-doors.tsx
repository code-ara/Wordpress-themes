"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { CategoryData } from "@/data/catalog-data";
import { faNum } from "@/lib/format";
import { Reveal } from "@/components/reveal";
import { prefersReducedMotion } from "@/components/shop-provider";

const plaqueColors = [
  "bg-clay text-paper",
  "bg-sage-deep text-paper",
  "bg-ink text-paper",
  "bg-paper text-ink",
  "bg-clay-deep text-paper",
  "bg-sage text-night",
];

export function CategoryDoors({ categories }: { categories: CategoryData[] }) {
  return (
    <section id="doors" className="border-b border-ink bg-paper py-20 md:py-28">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <Reveal>
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold tracking-widest text-clay">درب‌های فروشگاه</p>
              <h2 className="mt-3 font-serif text-4xl font-bold leading-tight text-ink md:text-6xl">
                به هر اتاقی که دوست داری، وارد شو
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-ink-soft">
              شش درِ قوسی به شش دنیای متفاوت در آشپزخانه‌ی ما؛ از اتاق مس‌های تیره و مسی تا اتاق لعاب‌های آرام و کاغذی.
            </p>
          </div>
        </Reveal>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
          {categories.map((cat, idx) => (
            <DoorCard
              key={cat.slug}
              cat={cat}
              idx={idx}
              colorClass={plaqueColors[idx % plaqueColors.length]}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function DoorCard({
  cat,
  idx,
  colorClass,
}: {
  cat: CategoryData;
  idx: number;
  colorClass: string;
}) {
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    const el = innerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-py * 11).toFixed(2)}deg) rotateY(${(px * 12).toFixed(2)}deg) translateY(-6px)`;
  };

  const onLeave = () => {
    setHovered(false);
    if (innerRef.current) {
      innerRef.current.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)";
    }
  };

  return (
    <Reveal delay={(idx % 3) * 120}>
      <div onMouseEnter={() => setHovered(true)} onMouseLeave={onLeave} onMouseMove={onMove}>
        <div
          ref={innerRef}
          className={`group border border-ink transition-[transform,box-shadow] duration-300 ease-out ${
            hovered ? "hard-shadow-clay" : "hard-shadow-sm"
          } ${colorClass}`}
        >
          <Link href={`/shop?category=${cat.slug}`} className="block p-4 pb-0 sm:p-5 sm:pb-0">
            <div className="relative overflow-hidden rounded-t-[190px] border border-ink bg-paper-2">
              <div className="aspect-[4/4.6] w-full overflow-hidden rounded-t-[188px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover photo-warm transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              {/* درگیره برنجی در */}
              <span className="absolute bottom-6 right-4 h-3.5 w-3.5 rounded-full border border-ink bg-gold transition-transform group-hover:scale-125" />
            </div>
          </Link>

          <div className="flex items-center justify-between px-6 py-6">
            <div>
              <span className="text-[11px] font-medium opacity-80">درب {faNum(idx + 1)} • {faNum(4)} محصول</span>
              <h3 className="mt-1 font-serif text-3xl font-bold">{cat.name}</h3>
              <p className="mt-1 text-xs opacity-85">{cat.tagline}</p>
            </div>
            <Link
              href={`/shop?category=${cat.slug}`}
              aria-label={`ورود به دسته ${cat.name}`}
              className="flex h-12 w-12 items-center justify-center border border-ink bg-paper text-ink transition-colors group-hover:bg-ink group-hover:text-paper"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
