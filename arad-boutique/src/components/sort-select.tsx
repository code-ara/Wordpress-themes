"use client";

import { useRouter } from "next/navigation";

const OPTIONS = [
  { value: "latest", label: "مرتب‌سازی بر اساس جدیدترین" },
  { value: "popular", label: "مرتب‌سازی بر اساس محبوبیت" },
  { value: "rating", label: "مرتب‌سازی بر اساس امتیاز" },
  { value: "price-asc", label: "مرتب‌سازی بر اساس ارزان‌ترین" },
  { value: "price-desc", label: "مرتب‌سازی بر اساس گران‌ترین" },
];

export function SortSelect({ current, hrefs }: { current: string; hrefs: Record<string, string> }) {
  const router = useRouter();
  return (
    <select
      value={current}
      onChange={(e) => router.push(hrefs[e.target.value] ?? "/shop")}
      className="h-10 rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-brand-500"
      aria-label="مرتب‌سازی"
    >
      {OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export const SORT_KEYS = OPTIONS.map((o) => o.value);
