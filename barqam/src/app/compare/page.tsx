"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/components/store";
import { CartIcon, CheckIcon, CloseIcon, CompareIcon } from "@/components/icons";
import { EmptyState, Rating } from "@/components/ui";
import { formatNumber, formatToman } from "@/lib/format";
import { fetchProductDetails } from "@/lib/demo-bridge";
import type { ProductDetail } from "@/lib/types";

export default function ComparePage() {
  const { compare, clearCompare, addToCart } = useStore();
  const [details, setDetails] = useState<ProductDetail[] | null>(null);

  const ids = compare.map((c) => c.id).join(",");

  useEffect(() => {
    if (!ids) {
      setDetails(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const items = await fetchProductDetails(ids.split(",").map(Number));
        if (!cancelled) setDetails(items);
      } catch {
        if (!cancelled) setDetails([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ids]);

  if (compare.length === 0) {
    return (
      <div className="container-x py-10">
        <EmptyState
          title="لیست مقایسه خالی است"
          description="تا ۴ محصول را از کارت محصولات به مقایسه اضافه کنید تا مشخصات فنی آن‌ها کنار هم نمایش داده شود."
          icon={<CompareIcon className="h-8 w-8" />}
          action={
            <Link href="/products" className="btn btn-primary mt-2 px-5 py-2.5 text-sm">
              انتخاب محصول برای مقایسه
            </Link>
          }
        />
      </div>
    );
  }

  const specRows = new Map<string, Map<string, string>>();
  const groupOrder: string[] = [];
  (details ?? []).forEach((d) => {
    d.specs.forEach((group) => {
      if (!groupOrder.includes(group.group)) groupOrder.push(group.group);
      group.items.forEach((item) => {
        if (!specRows.has(item.label)) specRows.set(item.label, new Map());
        specRows.get(item.label)!.set(String(d.id), item.value);
      });
    });
  });

  return (
    <div className="container-x py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-ink md:text-2xl">مقایسه محصولات</h1>
          <p className="mt-1.5 text-[12.5px] text-ink-soft">
            {formatNumber(compare.length)} کالا در حال مقایسه · مشخصات فنی، قیمت و خدمات
            گارانتی به‌صورت ردیف‌به‌ردیف مقایسه می‌شود.
          </p>
        </div>
        <button
          type="button"
          onClick={clearCompare}
          className="btn btn-ghost h-10 gap-2 px-4 text-[12.5px] text-rose-700"
        >
          <CloseIcon className="h-4 w-4" />
          پاک کردن لیست مقایسه
        </button>
      </div>

      <div className="card-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] border-collapse text-[12.5px]">
            <thead>
              <tr>
                <th className="w-40 border-b border-sand-200 bg-sand-50 p-3 text-right text-[12px] font-bold text-ink-soft">
                  ویژگی
                </th>
                {compare.map((c) => (
                  <th
                    key={c.id}
                    className="border-b border-l border-sand-200 p-3 text-right align-top"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${c.slug}`}
                        className="block h-24 w-24 overflow-hidden rounded-xl bg-sand-100"
                      >
                        {c.image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={c.image} alt="" className="h-full w-full object-cover" />
                        )}
                      </Link>
                      <button
                        type="button"
                        onClick={() => addToCart(c, 1, c.stock)}
                        className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-700 transition hover:bg-brand-100"
                        aria-label="افزودن به سبد"
                      >
                        <CartIcon className="h-4 w-4" />
                      </button>
                    </div>
                    <Link
                      href={`/product/${c.slug}`}
                      className="mt-2 line-clamp-2 block min-h-[2.5rem] text-[12.5px] font-bold leading-5 text-ink hover:text-brand-700"
                    >
                      {c.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="قیمت">
                {compare.map((c) => (
                  <Cell key={c.id}>
                    <span className="font-black text-brand-800 tabular-nums">
                      {formatToman(c.price)}
                    </span>
                    {c.oldPrice && (
                      <span className="mt-0.5 block text-[11px] text-ink-soft line-through tabular-nums">
                        {formatNumber(c.oldPrice)}
                      </span>
                    )}
                  </Cell>
                ))}
              </Row>
              <Row label="برند">
                {compare.map((c) => (
                  <Cell key={c.id}>{c.brand}</Cell>
                ))}
              </Row>
              <Row label="دسته‌بندی">
                {compare.map((c) => (
                  <Cell key={c.id}>{c.categoryName ?? "—"}</Cell>
                ))}
              </Row>
              <Row label="امتیاز کاربران">
                {compare.map((c) => (
                  <Cell key={c.id}>
                    <Rating value={c.rating} count={c.reviewCount} />
                  </Cell>
                ))}
              </Row>
              <Row label="وضعیت موجودی">
                {compare.map((c) => (
                  <Cell key={c.id}>
                    {c.stock > 0 ? (
                      <span className="chip bg-emerald-50 text-emerald-700">
                        <CheckIcon className="h-3 w-3" />
                        موجود ({formatNumber(c.stock)} عدد)
                      </span>
                    ) : (
                      <span className="chip bg-rose-50 text-rose-600">ناموجود</span>
                    )}
                  </Cell>
                ))}
              </Row>
              <Row label="رده مصرف انرژی">
                {compare.map((c) => (
                  <Cell key={c.id}>{c.energyLabel ?? "—"}</Cell>
                ))}
              </Row>
              <Row label="گارانتی">
                {compare.map((c) => (
                  <Cell key={c.id}>{c.warranty ?? "—"}</Cell>
                ))}
              </Row>
              <Row label="رنگ">
                {compare.map((c) => (
                  <Cell key={c.id}>{c.colorName ?? "—"}</Cell>
                ))}
              </Row>

              {groupOrder.map((group) => (
                <GroupRow key={group} title={group} />
              ))}

              {Array.from(specRows.entries()).map(([label, values]) => (
                <Row key={label} label={label}>
                  {compare.map((c) => (
                    <Cell key={c.id}>{values.get(String(c.id)) ?? "—"}</Cell>
                  ))}
                </Row>
              ))}

              <Row label="">
                {compare.map((c) => (
                  <Cell key={c.id}>
                    <Link href={`/product/${c.slug}`} className="btn btn-primary h-9 w-full text-[12px]">
                      مشاهده محصول
                    </Link>
                  </Cell>
                ))}
              </Row>
            </tbody>
          </table>
        </div>
      </div>

      <section className="mt-10 rounded-3xl bg-brand-950 p-6 text-sand-200 md:p-8">
        <h2 className="text-lg font-extrabold text-sand-50">
          محصول دیگری را به مقایسه اضافه کنید
        </h2>
        <p className="mt-2 max-w-2xl text-[12.5px] leading-7 text-sand-300">
          برای مقایسه دقیق‌تر، حداقل دو کالای هم‌رده را انتخاب کنید؛ مثلاً دو لباسشویی ۹
          کیلوگرمی یا دو کولر گازی ۱۸۰۰۰. جدول بالا تفاوت مصرف انرژی، توان موتور، ظرفیت و
          خدمات گارانتی را نشان می‌دهد.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/products?category=laundry-dishwasher" className="btn btn-accent h-10 px-4 text-[12.5px]">
            مقایسه لباسشویی‌ها
          </Link>
          <Link href="/products?category=heating-cooling" className="btn h-10 border border-white/15 bg-white/8 px-4 text-[12.5px] text-sand-50">
            مقایسه کولر گازی و پکیج
          </Link>
          <Link href="/products" className="btn h-10 px-4 text-[12.5px] text-accent-200">
            همه محصولات
          </Link>
        </div>
      </section>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr>
      <th className="border-b border-l border-sand-200 bg-sand-50 p-3 text-right align-top text-[12px] font-bold text-ink-soft">
        {label}
      </th>
      {children}
    </tr>
  );
}

function Cell({ children }: { children: React.ReactNode }) {
  return (
    <td className="border-b border-l border-sand-200 p-3 align-top text-[12.5px] text-ink">
      {children}
    </td>
  );
}

function GroupRow({ title }: { title: string }) {
  return (
    <tr>
      <td
        colSpan={10}
        className="border-b border-sand-200 bg-brand-900 p-2.5 text-[12px] font-extrabold text-sand-100"
      >
        {title}
      </td>
    </tr>
  );
}
