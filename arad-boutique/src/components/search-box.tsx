"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { asset, IS_STATIC } from "@/lib/format";
import { staticSearchProducts } from "@/lib/static-catalog";
import type { CardProduct } from "@/lib/types";
import { Price } from "./ui";

export function SearchBox({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<CardProduct[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResults([]);
      return;
    }
    if (IS_STATIC) {
      setResults(staticSearchProducts(term, 6));
      setOpen(true);
      return;
    }
    const ctrl = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const data = (await res.json()) as { items?: CardProduct[] };
        setResults((data.items ?? []).map((p) => ({ ...p, image: asset(p.image) })));
        setOpen(true);
      } catch {
        /* aborted or failed */
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setOpen(false);
    onNavigate?.();
    const term = q.trim();
    router.push(term ? `/shop?q=${encodeURIComponent(term)}` : "/shop");
  };

  const close = () => {
    setOpen(false);
    setQ("");
    onNavigate?.();
  };

  return (
    <div ref={boxRef} className="relative w-full max-w-xl">
      <form onSubmit={submit} role="search" className="relative">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="جستجوی محصولات، مثلاً «کت و شلوار»…"
          className="h-11 w-full rounded-full border border-stone-200 bg-stone-50 pe-12 ps-5 text-sm outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-400/20"
          aria-label="جستجو"
        />
        <button
          type="submit"
          className="absolute end-1 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white transition hover:bg-brand-600"
          aria-label="جستجو"
        >
          <Search size={16} />
        </button>
      </form>
      {open && q.trim().length >= 2 && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-2xl">
          {loading && !results.length ? (
            <p className="p-4 text-sm text-stone-500">در حال جستجو…</p>
          ) : results.length ? (
            <>
              <ul className="max-h-96 divide-y divide-stone-100 overflow-y-auto">
                {results.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/product/${p.slug}`}
                      onClick={close}
                      className="flex items-center gap-3 p-3 transition hover:bg-stone-50"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(p.image)} alt={p.name} className="h-14 w-11 rounded object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{p.name}</p>
                        <p className="text-xs text-stone-500">{p.categoryName}</p>
                      </div>
                      <Price price={p.price} salePrice={p.salePrice} size="sm" />
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                onClick={submit}
                className="block w-full bg-stone-50 p-3 text-center text-sm font-semibold text-brand-700 hover:bg-brand-50"
              >
                مشاهده همه نتایج برای «{q.trim()}»
              </button>
            </>
          ) : (
            <p className="p-4 text-sm text-stone-500">محصولی با این عنوان یافت نشد.</p>
          )}
        </div>
      )}
    </div>
  );
}
