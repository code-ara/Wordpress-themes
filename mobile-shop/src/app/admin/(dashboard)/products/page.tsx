import Image from "next/image";
import Link from "next/link";
import { DeleteProductButton } from "@/components/admin/delete-product-button";
import { faDigits, formatNumber, formatToman } from "@/lib/format";
import { getAdminProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await getAdminProducts();
  const activeCount = products.filter((product) => product.isActive).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink-900">مدیریت محصولات</h1>
          <p className="mt-1 text-[11px] text-ink-600/50">
            {faDigits(products.length)} محصول ثبت شده · {faDigits(activeCount)} محصول منتشر شده
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
        >
          ➕ افزودن محصول جدید
        </Link>
      </div>

      <div className="overflow-hidden rounded-3xl border border-ink-100 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[54rem] text-right text-xs">
            <thead className="bg-ink-50 text-[11px] text-ink-600/60">
              <tr>
                <th className="px-4 py-3 font-semibold">محصول</th>
                <th className="px-4 py-3 font-semibold">دسته‌بندی</th>
                <th className="px-4 py-3 font-semibold">قیمت</th>
                <th className="px-4 py-3 font-semibold">موجودی</th>
                <th className="px-4 py-3 font-semibold">وضعیت</th>
                <th className="px-4 py-3 font-semibold">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {products.map((product) => {
                const price = product.salePrice ?? product.price;
                return (
                  <tr key={product.id} className="transition hover:bg-ink-50/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-ink-50">
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            sizes="48px"
                            className="object-contain p-1"
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="line-clamp-1 block max-w-[18rem] font-semibold text-ink-900">
                            {product.name}
                          </span>
                          <span className="mt-0.5 block text-[10px] text-ink-600/50">
                            {product.brand} · {product.slug}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-700">{product.categoryName}</td>
                    <td className="px-4 py-3">
                      <span className="block font-semibold text-ink-900">{formatNumber(price)}</span>
                      {product.salePrice && (
                        <span className="block text-[10px] text-ink-600/40 line-through">
                          {formatNumber(product.price)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                          product.stock <= 5
                            ? "bg-amber-50 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {faDigits(product.stock)} عدد
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                          product.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-ink-100 text-ink-600"
                        }`}
                      >
                        {product.isActive ? "منتشر شده" : "پیش‌نویس"}
                      </span>
                      {product.isFeatured && (
                        <span className="ms-1 rounded-lg bg-brand-50 px-2 py-1 text-[10px] font-bold text-brand-700">
                          ویژه
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-brand-600 transition hover:bg-brand-50"
                        >
                          ویرایش
                        </Link>
                        <Link
                          href={`/products/${product.slug}`}
                          className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-ink-600 transition hover:bg-ink-50"
                        >
                          مشاهده
                        </Link>
                        <DeleteProductButton productId={product.id} productName={product.name} />
                      </div>
                    </td>
                  </tr>
                );
              })}
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-ink-600/50">
                    محصولی ثبت نشده است. با دکمه «افزودن محصول جدید» شروع کنید.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11px] text-ink-600/50">
        نکته: قیمت‌ها به تومان ذخیره می‌شوند و در فروشگاه به‌صورت خودکار با جداکننده هزارگان نمایش
        داده می‌شوند. مجموع ارزش انبار: {formatToman(
          products.reduce(
            (sum, product) => sum + product.stock * (product.salePrice ?? product.price),
            0,
          ),
        )}
      </p>
    </div>
  );
}
