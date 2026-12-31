import type { Metadata } from "next";
import Link from "next/link";
import { deleteProductAction } from "@/app/admin/actions";
import { ConfirmSubmit } from "@/components/admin/controls";
import { EmptyState, Notice, PageHead } from "@/components/admin/ui";
import { PlusIcon, TrashIcon } from "@/components/icons";
import { listAdminProducts } from "@/lib/admin-data";
import { formatNumber, toFa } from "@/lib/format";
import { sized } from "@/lib/images";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "محصولات" };

const SAVED: Record<string, string> = {
  created: "محصول تازه اضافه شد.",
  updated: "تغییرات محصول ذخیره شد.",
  deleted: "محصول حذف شد.",
};

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const sp = await searchParams;
  const rows = await listAdminProducts();
  const notice = sp.saved ? SAVED[sp.saved] : undefined;

  return (
    <>
      <PageHead
        title="محصولات"
        sub={`${toFa(rows.length)} محصول در کاتالوگ`}
        action={
          <Link href="/admin/products/new" className="btn btn-tape">
            <PlusIcon className="h-[18px] w-[18px]" />
            افزودن محصول
          </Link>
        }
      />
      {notice && <Notice>{notice}</Notice>}

      {rows.length === 0 ? (
        <EmptyState
          title="کاتالوگ خالی است"
          text="اولین محصول را با نام، قیمت، موجودی و نشانی تصویرش اضافه کنید تا در فروشگاه دیده شود."
          action={
            <Link href="/admin/products/new" className="btn btn-ink">
              افزودن محصول
            </Link>
          }
        />
      ) : (
        <div className="mt-6 overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[760px] text-right text-[15px]">
            <thead>
              <tr className="border-b border-line text-[13px] text-muted">
                <th scope="col" className="px-4 py-3 font-medium">
                  محصول
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  قیمت (تومان)
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  موجودی
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  فروش
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  وضعیت
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  <span className="sr-only">عملیات</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {rows.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-chalk">
                  <td className="px-4 py-3">
                    <Link href={`/admin/products/${p.id}`} className="group flex items-center gap-3">
                      <span className="block h-14 w-[42px] shrink-0 overflow-hidden bg-line/60">
                        {p.images[0] && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={sized(p.images[0], 120, 160)} alt="" loading="lazy" className="h-full w-full object-cover" />
                        )}
                      </span>
                      <span>
                        <span className="block font-medium underline-offset-4 group-hover:underline">{p.name}</span>
                        <span className="block text-xs text-muted">
                          {p.categoryName}
                          {p.featured && " · منتخب"}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {p.salePrice ? (
                      <>
                        <span className="font-medium text-wine">{formatNumber(p.salePrice)}</span>
                        <s className="block text-xs text-muted">{formatNumber(p.price)}</s>
                      </>
                    ) : (
                      <span className="font-medium">{formatNumber(p.price)}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
                        p.stock === 0 ? "bg-wine/10 text-wine" : p.stock <= 3 ? "bg-tape/35 text-ink" : "bg-line/60 text-ink"
                      }`}
                    >
                      {p.stock === 0 ? "تمام شده" : `${toFa(p.stock)} عدد`}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-graphite">{toFa(p.soldCount)}</td>
                  <td className="px-4 py-3 text-sm">
                    {p.isActive ? <span className="text-pine">نمایش در فروشگاه</span> : <span className="text-muted">پنهان</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="rounded-[3px] px-3 py-2 text-sm font-medium transition-colors hover:bg-ink/5"
                      >
                        ویرایش
                      </Link>
                      <form action={deleteProductAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <ConfirmSubmit
                          message={`«${p.name}» برای همیشه حذف شود؟ سفارش‌های قبلی این محصول سر جایشان می‌مانند.`}
                          label={`حذف ${p.name}`}
                          className="grid h-9 w-9 cursor-pointer place-items-center rounded-[3px] text-muted transition-colors hover:bg-wine/10 hover:text-wine disabled:opacity-50"
                        >
                          <TrashIcon className="h-[18px] w-[18px]" />
                        </ConfirmSubmit>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
