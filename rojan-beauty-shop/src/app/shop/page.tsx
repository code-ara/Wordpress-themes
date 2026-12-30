import type { Metadata } from "next";

import { ShopView, type ShopParams, type SortKey } from "@/components/ShopView";
import { getBrands, getCategories, getPriceBounds, getTagOptions, searchProducts } from "@/lib/queries";
import { toProductData } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "فروشگاه لوازم آرایشی و بهداشتی",
  description:
    "خرید آنلاین محصولات آرایشی، مراقبت پوست و مو، عطر و ادکلن اصل با فیلتر برند، قیمت و ویژگی در فروشگاه رُژان بیوتی.",
};

type SearchParamValue = string | string[] | undefined;

const firstValue = (value: SearchParamValue) => (Array.isArray(value) ? value[0] ?? "" : value ?? "");
const allValues = (value: SearchParamValue) =>
  Array.isArray(value) ? value.filter(Boolean) : value ? [value] : [];

const SORT_KEYS: SortKey[] = [
  "newest",
  "bestselling",
  "cheapest",
  "expensive",
  "popular",
  "discount",
];

const parseSort = (value: SearchParamValue): SortKey => {
  const raw = firstValue(value);
  return SORT_KEYS.includes(raw as SortKey) ? (raw as SortKey) : "bestselling";
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, SearchParamValue>>;
}) {
  const sp = await searchParams;

  const params: ShopParams = {
    q: firstValue(sp.q),
    category: firstValue(sp.category) || "all",
    brands: allValues(sp.brand),
    tags: allValues(sp.tag),
    min: firstValue(sp.min),
    max: firstValue(sp.max),
    sort: parseSort(sp.sort),
    inStock: firstValue(sp.inStock) === "1",
    page: Math.max(1, Number(firstValue(sp.page)) || 1),
  };

  const [result, categories, brands, tags, bounds] = await Promise.all([
    searchProducts({
      q: params.q,
      category: params.category,
      brands: params.brands.length ? params.brands : undefined,
      tags: params.tags.length ? params.tags : undefined,
      min: params.min ? Number(params.min) : undefined,
      max: params.max ? Number(params.max) : undefined,
      sort: params.sort as ShopParams["sort"],
      inStock: params.inStock,
      page: params.page,
      perPage: 12,
    }),
    getCategories(),
    getBrands(),
    getTagOptions(),
    getPriceBounds(),
  ]);

  return (
    <>
      <ShopView
        products={result.items.map(toProductData)}
        params={params}
        total={result.total}
        pages={result.pages}
        categories={categories.map((category) => ({ name: category.name, slug: category.slug }))}
        brands={brands}
        tags={tags}
        bounds={bounds}
      />

      <section className="container-x pb-16">
        <div className="card p-6 md:p-8">
          <h2 className="text-[15px] font-extrabold text-plum-950">
            راهنمای خرید لوازم آرایشی از فروشگاه اینترنتی رُژان
          </h2>
          <div className="mt-3 grid gap-5 text-[12.5px] leading-7 text-plum-600 md:grid-cols-2">
            <p>
              انتخاب محصول آرایشی مناسب، پیش از هر چیز به شناخت نوع پوست و نیاز واقعی آن بستگی دارد.
              اگر پوست چرب و مستعد جوش دارید، به دنبال محصولات فاقد چربی (Oil-Free) و غیرکومدوژنیک
              باشید؛ برای پوست خشک، فرمولاسیون‌های حاوی هیالورونیک اسید، سرامید و شی‌باتر انتخاب
              بهتری هستند و پوست‌های حساس باید از عطر، الکل و رنگ‌های مصنوعی دوری کنند.
            </p>
            <p>
              در فروشگاه رُژان می‌توانید محصولات را بر اساس دسته‌بندی، برند، بازه قیمت و ویژگی‌هایی
              مثل ضدآب بودن، وگان بودن یا مناسب پوست حساس فیلتر کنید. تمام کالاها اصل و دارای بچ‌کد
              هستند، ارسال سفارش‌های بالای ۱٬۵۰۰٬۰۰۰ تومان رایگان است و در صورت مغایرت، امکان
              بازگشت کالا تا ۷ روز وجود دارد.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
