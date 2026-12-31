import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { getBestSellers, getCategories, getPosts, getProducts, getRate } from "@/lib/data";
import { formatDate, formatToman, toFaDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

const SORTS = [
  { value: "featured", label: "پیش‌فرض (ویژه)" },
  { value: "cheap", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "popular", label: "پرفروش‌ترین" },
  { value: "rating", label: "بهترین امتیاز" },
  { value: "weight", label: "سنگین‌ترین" },
];

const PRICE_BUCKETS = [
  { label: "تا ۵۰ میلیون تومان", min: 0, max: 50_000_000 },
  { label: "۵۰ تا ۱۰۰ میلیون تومان", min: 50_000_000, max: 100_000_000 },
  { label: "۱۰۰ تا ۲۰۰ میلیون تومان", min: 100_000_000, max: 200_000_000 },
  { label: "بالای ۲۰۰ میلیون تومان", min: 200_000_000, max: 0 },
];

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const category = first(params.category) ?? "";
  const karat = Number(first(params.karat) ?? 0);
  const search = first(params.q) ?? "";
  const tag = first(params.tag) ?? "";
  const sort = first(params.sort) ?? "featured";
  const minPrice = Number(first(params.min) ?? 0);
  const maxPrice = Number(first(params.max) ?? 0);
  const page = Number(first(params.page) ?? 1) || 1;

  const [categories, rate, bestSellers, posts, result] = await Promise.all([
    getCategories(),
    getRate(),
    getBestSellers(4),
    getPosts(3),
    getProducts({
      category: category || undefined,
      karat: karat || undefined,
      search: search || undefined,
      tag: tag || undefined,
      sort,
      minPrice,
      maxPrice,
      page,
      perPage: 9,
    }),
  ]);

  const activeCategory = categories.find((row) => row.slug === category);
  const allTags = Array.from(
    new Set(result.items.flatMap((item) => item.tags).slice(0, 12)),
  );

  const buildHref = (overrides: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams();
    const base: Record<string, string> = {};
    if (category) base.category = category;
    if (karat) base.karat = String(karat);
    if (search) base.q = search;
    if (tag) base.tag = tag;
    if (sort !== "featured") base.sort = sort;
    if (minPrice) base.min = String(minPrice);
    if (maxPrice) base.max = String(maxPrice);
    if (page > 1) base.page = String(page);
    Object.entries({ ...base, ...overrides }).forEach(([key, value]) => {
      if (value !== undefined && value !== "" && value !== 0 && value !== "0") {
        next.set(key, String(value));
      }
    });
    const query = next.toString();
    return query ? `/shop?${query}` : "/shop";
  };

  return (
    <div className="container-shop py-8">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-[12px] text-ink-soft/70">
        <Link href="/" className="hover:text-gold-600">
          خانه
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-gold-600">
          فروشگاه
        </Link>
        {activeCategory ? (
          <>
            <span>/</span>
            <span className="font-bold text-ink">{activeCategory.name}</span>
          </>
        ) : null}
      </nav>

      <div className="mb-8 card overflow-hidden">
        <div className="bg-gradient-to-l from-gold-800 to-ink p-6 text-cream">
          <h1 className="text-2xl font-black">
            {search
              ? `نتایج جستجو برای «${search}»`
              : activeCategory
                ? `${activeCategory.icon} ${activeCategory.name}`
                : "همه‌ی محصولات فروشگاه"}
          </h1>
          <p className="mt-2 text-sm text-cream/80">
            {activeCategory?.description ??
              "قیمت‌ها بر اساس نرخ لحظه‌ای طلا محاسبه می‌شوند و هنگام ثبت سفارش نهایی می‌گردند."}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
          <span className="text-ink-soft">
            نمایش <b className="text-gold-700">{toFaDigits(result.items.length)}</b> از{" "}
            <b className="text-gold-700">{toFaDigits(result.total)}</b> محصول
          </span>
          <div className="flex flex-wrap gap-2">
            {SORTS.map((option) => (
              <Link
                key={option.value}
                href={buildHref({ sort: option.value, page: 1 })}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-bold transition ${
                  sort === option.value
                    ? "bg-gold-500 text-white"
                    : "border border-cream-dark bg-white text-ink-soft hover:bg-cream"
                }`}
              >
                {option.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-6">
          <form action="/shop" method="get" className="widget">
            <div className="widget-title">🔎 جستجوی پیشرفته</div>
            <div className="space-y-3">
              <input
                name="q"
                defaultValue={search}
                placeholder="نام محصول…"
                className="form-input"
              />
              <select name="category" defaultValue={category} className="form-input">
                <option value="">همه دسته‌ها</option>
                {categories.map((row) => (
                  <option key={row.slug} value={row.slug}>
                    {row.name}
                  </option>
                ))}
              </select>
              <select name="karat" defaultValue={karat ? String(karat) : ""} className="form-input">
                <option value="">همه عیارها</option>
                <option value="18">۱۸ عیار</option>
                <option value="21">۲۱ عیار</option>
                <option value="24">۲۴ عیار</option>
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  name="min"
                  defaultValue={minPrice || ""}
                  placeholder="حداقل قیمت"
                  inputMode="numeric"
                  className="form-input"
                />
                <input
                  name="max"
                  defaultValue={maxPrice || ""}
                  placeholder="حداکثر قیمت"
                  inputMode="numeric"
                  className="form-input"
                />
              </div>
              <input type="hidden" name="sort" value={sort} />
              <button type="submit" className="btn btn-gold w-full">
                اعمال فیلتر
              </button>
              <Link href="/shop" className="btn btn-outline w-full">
                حذف فیلترها
              </Link>
            </div>
          </form>

          <div className="widget">
            <div className="widget-title">🏷️ برچسب‌های محبوب</div>
            <div className="flex flex-wrap gap-2">
              {["هدیه", "پرفروش", "مینیمال", "روزمره", "سنتی", "الماس", "عقیق", "مجلس"].map((row) => (
                <Link
                  key={row}
                  href={buildHref({ tag: row, page: 1 })}
                  className={`rounded-full border px-3 py-1 text-[12px] font-bold ${
                    tag === row
                      ? "border-gold-400 bg-gold-50 text-gold-700"
                      : "border-cream-dark bg-cream text-ink-soft hover:border-gold-300"
                  }`}
                >
                  #{row}
                </Link>
              ))}
            </div>
            {allTags.length ? (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-dashed border-cream-dark pt-3">
                {allTags.map((row) => (
                  <Link
                    key={row}
                    href={buildHref({ tag: row, page: 1 })}
                    className="text-[11px] text-gold-700 hover:underline"
                  >
                    #{row}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          <div className="widget">
            <div className="widget-title">💰 نرخ لحظه‌ای طلا</div>
            <ul className="divide-y divide-cream-dark text-[13px]">
              {[
                { label: "طلای ۱۸ عیار", value: rate.gram18 },
                { label: "طلای ۲۱ عیار", value: rate.gram21 },
                { label: "طلای ۲۴ عیار", value: rate.gram24 },
                { label: "سکه تمام", value: rate.coin },
              ].map((row) => (
                <li key={row.label} className="flex items-center justify-between py-2">
                  <span className="text-ink-soft">{row.label}</span>
                  <span className="price">{formatToman(row.value)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="widget">
            <div className="widget-title">🔥 پرفروش‌ترین‌ها</div>
            <ul className="space-y-4">
              {bestSellers.map((product) => (
                <li key={product.id} className="flex gap-3">
                  <img
                    src={product.images[0] ?? ""}
                    alt={product.title}
                    loading="lazy"
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                  <Link href={`/product/${product.slug}`} className="flex-1">
                    <div className="line-clamp-2 text-[13px] font-bold leading-6 hover:text-gold-600">
                      {product.title}
                    </div>
                    <div className="text-[12px] font-bold text-gold-700">
                      {formatToman(product.price)} تومان
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="widget">
            <div className="widget-title">📚 مقالات تازه</div>
            <ul className="space-y-3 text-[13px]">
              {posts.map((post) => (
                <li key={post.id}>
                  <Link href={`/blog/${post.slug}`} className="font-bold hover:text-gold-600">
                    {post.title}
                  </Link>
                  <div className="text-[11px] text-ink-soft/70">
                    {formatDate(post.publishedAt)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div>
          <div className="mb-5 flex flex-wrap gap-2">
            <Link
              href={buildHref({ category: undefined, page: 1 })}
              className={`rounded-lg px-3 py-1.5 text-[13px] font-bold ${
                !category ? "bg-ink text-gold-200" : "border border-cream-dark bg-white"
              }`}
            >
              همه
            </Link>
            {categories.map((row) => (
              <Link
                key={row.slug}
                href={buildHref({ category: row.slug, page: 1 })}
                className={`rounded-lg px-3 py-1.5 text-[13px] font-bold ${
                  category === row.slug ? "bg-ink text-gold-200" : "border border-cream-dark bg-white"
                }`}
              >
                {row.icon} {row.name}
              </Link>
            ))}
          </div>

          {result.items.length === 0 ? (
            <div className="card p-10 text-center">
              <div className="text-4xl">🔍</div>
              <h2 className="mt-4 text-lg font-black">محصولی با این فیلترها پیدا نشد</h2>
              <p className="mt-2 text-sm text-ink-soft/80">
                فیلترها را ساده‌تر کنید یا از جستجوی ساده استفاده کنید.
              </p>
              <Link href="/shop" className="btn btn-gold mt-5">
                نمایش همه محصولات
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={{
                      id: product.id,
                      slug: product.slug,
                      title: product.title,
                      price: product.price,
                      karat: product.karat,
                      weight: product.weight,
                      image: product.images[0] ?? "",
                      stock: product.stock,
                      isNew: product.isNew,
                      rating: product.rating,
                      ratingCount: product.ratingCount,
                      sales: product.sales,
                      shortDesc: product.shortDesc,
                    }}
                  />
                ))}
              </div>

              {result.pages > 1 ? (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                  {Array.from({ length: result.pages }).map((_, index) => (
                    <Link
                      key={index}
                      href={buildHref({ page: index + 1 })}
                      className={`grid h-10 w-10 place-items-center rounded-lg text-sm font-black ${
                        page === index + 1
                          ? "bg-gold-500 text-white"
                          : "border border-cream-dark bg-white text-ink-soft hover:bg-cream"
                      }`}
                    >
                      {toFaDigits(index + 1)}
                    </Link>
                  ))}
                </div>
              ) : null}
            </>
          )}

          <div className="card mt-8 p-6">
            <h2 className="text-base font-black text-gold-800">دسته‌بندی قیمت</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {PRICE_BUCKETS.map((bucket) => (
                <Link
                  key={bucket.label}
                  href={buildHref({ min: bucket.min, max: bucket.max, page: 1 })}
                  className="rounded-xl border border-cream-dark bg-cream px-4 py-3 text-[13px] font-bold hover:border-gold-300"
                >
                  {bucket.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
