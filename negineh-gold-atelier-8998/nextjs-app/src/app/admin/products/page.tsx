import Link from "next/link";
import { ProductForm } from "@/components/admin-forms";
import { deleteProductFormAction, updateStockFormAction } from "@/app/admin/actions";
import { getCategories, getProducts } from "@/lib/data";
import { formatToman, formatWeight, toFaDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const category = (Array.isArray(params.category) ? params.category[0] : params.category) ?? "";
  const [categories, result] = await Promise.all([
    getCategories(),
    getProducts({ category: category || undefined, perPage: 100 }),
  ]);

  return (
    <>
      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h1 className="text-lg font-black text-ink">مدیریت محصولات</h1>
          <p className="mt-1 text-[12px] text-ink-soft/75">
            {toFaDigits(result.total)} محصول فعال در فروشگاه — قیمت‌ها بر اساس آخرین نرخ طلا
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/products"
            className={`rounded-lg px-3 py-1.5 text-[12px] font-bold ${
              category ? "border border-cream-dark bg-white" : "bg-ink text-gold-200"
            }`}
          >
            همه
          </Link>
          {categories.map((row) => (
            <Link
              key={row.slug}
              href={`/admin/products?category=${row.slug}`}
              className={`rounded-lg px-3 py-1.5 text-[12px] font-bold ${
                category === row.slug ? "bg-ink text-gold-200" : "border border-cream-dark bg-white"
              }`}
            >
              {row.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead className="bg-cream text-ink-soft">
              <tr>
                <th className="p-3 text-right">محصول</th>
                <th className="p-3 text-center">دسته</th>
                <th className="p-3 text-center">عیار / وزن</th>
                <th className="p-3 text-center">اجرت</th>
                <th className="p-3 text-center">قیمت</th>
                <th className="p-3 text-center">موجودی / فروش</th>
                <th className="p-3 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-dark">
              {result.items.map((product) => (
                <tr key={product.id} className="hover:bg-cream/50">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.images[0] ?? ""}
                        alt={product.title}
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                      <div>
                        <Link
                          href={`/product/${product.slug}`}
                          className="font-black text-ink hover:text-gold-600"
                        >
                          {product.title}
                        </Link>
                        <div className="text-[11px] text-ink-soft/60" dir="ltr">
                          {product.slug}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-center">{product.categorySlug}</td>
                  <td className="p-3 text-center">
                    {toFaDigits(product.karat)} / {formatWeight(Number(product.weight))}
                  </td>
                  <td className="p-3 text-center">{toFaDigits(Number(product.wagePercent))}٪</td>
                  <td className="p-3 text-center font-bold text-gold-700">
                    {formatToman(product.price)}
                  </td>
                  <td className="p-3 text-center">
                    <form action={updateStockFormAction} className="flex items-center gap-1">
                      <input type="hidden" name="id" value={product.id} />
                      <input
                        name="stock"
                        defaultValue={product.stock}
                        className="w-14 rounded-lg border border-cream-dark px-2 py-1 text-center"
                        inputMode="numeric"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-ink px-2 py-1 text-[11px] font-bold text-gold-200"
                      >
                        ذخیره
                      </button>
                    </form>
                    <div className="mt-1 text-[11px] text-ink-soft/60">
                      {toFaDigits(product.sales)} فروش
                    </div>
                  </td>
                  <td className="p-3 text-center">
                    <form action={deleteProductFormAction}>
                      <input type="hidden" name="id" value={product.id} />
                      <button
                        type="submit"
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-700"
                      >
                        حذف
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ProductForm categories={categories.map((row) => ({ slug: row.slug, name: row.name }))} />
    </>
  );
}
