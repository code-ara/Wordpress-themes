import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, desc, eq, getTableColumns, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { formatDate, formatNumber, toFaDigits } from "@/lib/format";
import { deleteProductAction, toggleFeaturedAction } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "محصولات" };

const PER_PAGE = 20;
type SP = Record<string, string | string[] | undefined>;

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).trim() : "");
  const status = ["publish", "draft"].includes(one("status")) ? one("status") : "";
  const cat = Number(one("cat")) || 0;
  const q = one("s");
  const page = Math.max(1, Number(one("paged")) || 1);

  const conds: SQL[] = [];
  if (status) conds.push(eq(products.status, status));
  if (cat) conds.push(eq(products.categoryId, cat));
  if (q) {
    const c = or(ilike(products.name, `%${q}%`), ilike(products.sku, `%${q}%`));
    if (c) conds.push(c);
  }
  const where = conds.length ? and(...conds) : undefined;

  const [[counts], [{ total }], rows, cats] = await Promise.all([
    db
      .select({
        all: sql<number>`count(*)::int`,
        publish: sql<number>`(count(*) filter (where ${products.status} = 'publish'))::int`,
        draft: sql<number>`(count(*) filter (where ${products.status} = 'draft'))::int`,
      })
      .from(products),
    db.select({ total: sql<number>`count(*)::int` }).from(products).where(where),
    db
      .select({ ...getTableColumns(products), categoryName: categories.name })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(where)
      .orderBy(desc(products.createdAt), desc(products.id))
      .limit(PER_PAGE)
      .offset((page - 1) * PER_PAGE),
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.sortOrder)),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  const qs = (overrides: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    const merged = { status, cat: cat || undefined, s: q, paged: page > 1 ? page : undefined, ...overrides };
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, String(v));
    const s = params.toString();
    return s ? `/admin/products?${s}` : "/admin/products";
  };
  const returnTo = qs({});

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h1 className="wp-h1">محصولات</h1>
        <Link href="/admin/products/new" className="wp-btn">
          افزودن محصول
        </Link>
      </div>

      {one("deleted") && <div className="wp-notice wp-notice-success mb-4">محصول برای همیشه حذف شد.</div>}

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <ul className="wp-subsubsub flex flex-wrap gap-1 text-[13px] text-[#646970]">
          <li>
            <Link href="/admin/products" className={!status ? "current" : ""}>
              همه <span className="text-[#646970]">({toFaDigits(counts.all)})</span>
            </Link>{" "}
            |
          </li>
          <li>
            <Link href="/admin/products?status=publish" className={status === "publish" ? "current" : ""}>
              منتشر شده <span className="text-[#646970]">({toFaDigits(counts.publish)})</span>
            </Link>{" "}
            |
          </li>
          <li>
            <Link href="/admin/products?status=draft" className={status === "draft" ? "current" : ""}>
              پیش‌نویس <span className="text-[#646970]">({toFaDigits(counts.draft)})</span>
            </Link>
          </li>
        </ul>
        <form className="flex flex-wrap gap-2" method="get">
          {status && <input type="hidden" name="status" value={status} />}
          <select name="cat" defaultValue={cat || ""} className="wp-input w-auto">
            <option value="">همه دسته‌ها</option>
            {cats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input name="s" defaultValue={q} placeholder="جستجوی محصولات" className="wp-input w-48" />
          <button className="wp-btn">صافی / جستجو</button>
        </form>
      </div>

      <div className="overflow-x-auto">
        <table className="wp-table">
          <thead>
            <tr>
              <th className="w-14" aria-label="تصویر" />
              <th>نام</th>
              <th>شناسه</th>
              <th>موجودی</th>
              <th>قیمت (تومان)</th>
              <th>دسته‌ها</th>
              <th title="ویژه">★</th>
              <th>تاریخ</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.images[0] ?? "/images/placeholder.svg"} alt="" className="h-12 w-10 rounded-sm object-cover" />
                </td>
                <td className="min-w-56">
                  <Link href={`/admin/products/${p.id}`} className="wp-link text-[14px] font-semibold">
                    {p.name}
                  </Link>
                  {p.status === "draft" && <span className="font-semibold text-[#50575e]"> — پیش‌نویس</span>}
                  <div className="row-actions flex flex-wrap items-center gap-1 text-[#a7aaad]">
                    <span>شناسه: {toFaDigits(p.id)}</span>|
                    <Link href={`/admin/products/${p.id}`} className="wp-link">
                      ویرایش
                    </Link>
                    |
                    <form action={deleteProductAction} className="inline">
                      <input type="hidden" name="id" value={p.id} />
                      <ConfirmButton
                        message={`آیا از حذف همیشگی «${p.name}» اطمینان دارید؟`}
                        className="text-[#b32d2e] hover:underline"
                      >
                        حذف همیشگی
                      </ConfirmButton>
                    </form>
                    |
                    <Link href={`/product/${p.slug}`} target="_blank" className="wp-link">
                      نمایش
                    </Link>
                  </div>
                </td>
                <td dir="ltr" className="text-right text-[#50575e]">
                  {p.sku || "–"}
                </td>
                <td className="whitespace-nowrap">
                  {p.stock > 0 ? (
                    <>
                      <mark className="bg-transparent font-semibold text-[#7ad03a]">موجود</mark> ({toFaDigits(p.stock)})
                    </>
                  ) : (
                    <mark className="bg-transparent font-semibold text-[#a44]">ناموجود</mark>
                  )}
                </td>
                <td className="whitespace-nowrap">
                  {p.salePrice ? (
                    <>
                      <del className="text-[#a7aaad]">{formatNumber(p.price)}</del>
                      <br />
                      <ins className="no-underline">{formatNumber(p.salePrice)}</ins>
                    </>
                  ) : (
                    formatNumber(p.price)
                  )}
                </td>
                <td>
                  {p.categoryName ? (
                    <Link href={qs({ cat: p.categoryId ?? undefined, paged: undefined })} className="wp-link">
                      {p.categoryName}
                    </Link>
                  ) : (
                    "–"
                  )}
                </td>
                <td>
                  <form action={toggleFeaturedAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="returnTo" value={returnTo} />
                    <button
                      className={`text-lg leading-none ${p.featured ? "text-[#dba617]" : "text-[#c3c4c7] hover:text-[#dba617]"}`}
                      title={p.featured ? "حذف از ویژه‌ها" : "افزودن به ویژه‌ها"}
                    >
                      {p.featured ? "★" : "☆"}
                    </button>
                  </form>
                </td>
                <td className="whitespace-nowrap text-[#50575e]">
                  {p.status === "publish" ? "منتشر شده" : "آخرین تغییر"}
                  <br />
                  {formatDate(p.createdAt)}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="py-6 text-center text-[#646970]">
                  محصولی یافت نشد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between text-[13px] text-[#646970]">
        <span>{toFaDigits(total)} مورد</span>
        {pages > 1 && (
          <div className="flex items-center gap-1">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={qs({ paged: n > 1 ? n : undefined })}
                className={`wp-btn min-w-8 justify-center ${n === page ? "wp-btn-primary" : ""}`}
              >
                {toFaDigits(n)}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
