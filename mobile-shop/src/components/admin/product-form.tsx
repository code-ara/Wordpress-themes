"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ProductSpec } from "@/db/schema";

export type ProductFormValues = {
  id?: number;
  name: string;
  slug: string;
  brand: string;
  categoryId: number;
  price: number;
  salePrice: number | null;
  stock: number;
  badge: string;
  imageUrl: string;
  shortDescription: string;
  description: string;
  colors: string[];
  specs: ProductSpec[];
  isFeatured: boolean;
  isActive: boolean;
};

const imageOptions = [
  { value: "/images/phone-black.jpg", label: "گوشی مشکی" },
  { value: "/images/phone-gold.jpg", label: "گوشی طلایی" },
  { value: "/images/phone-blue.jpg", label: "گوشی آبی" },
  { value: "/images/phone-green.jpg", label: "گوشی سبز" },
  { value: "/images/accessory-earbuds.jpg", label: "ایرباد" },
  { value: "/images/accessory-watch.jpg", label: "ساعت هوشمند" },
  { value: "/images/accessory-charger.jpg", label: "شارژر" },
];

export function ProductForm({
  categories,
  initial,
  brands,
}: {
  categories: { id: number; name: string; icon: string }[];
  initial?: ProductFormValues;
  brands: string[];
}) {
  const router = useRouter();
  const [values, setValues] = useState<ProductFormValues>(
    initial ?? {
      name: "",
      slug: "",
      brand: brands[0] ?? "اپل",
      categoryId: categories[0]?.id ?? 1,
      price: 0,
      salePrice: null,
      stock: 10,
      badge: "",
      imageUrl: imageOptions[0].value,
      shortDescription: "",
      description: "",
      colors: [],
      specs: [],
      isFeatured: false,
      isActive: true,
    },
  );
  const [colorsText, setColorsText] = useState((initial?.colors ?? []).join("، "));
  const [specs, setSpecs] = useState<ProductSpec[]>(
    initial?.specs?.length ? initial.specs : [{ label: "", value: "" }],
  );
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const setField = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    const payload = {
      ...values,
      colors: colorsText
        .split(/[،,]/)
        .map((color) => color.trim())
        .filter(Boolean),
      specs: specs.filter((spec) => spec.label.trim() && spec.value.trim()),
    };

    try {
      const response = await fetch(
        values.id ? `/api/admin/products/${values.id}` : "/api/admin/products",
        {
          method: values.id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setError(data.error ?? "ذخیره محصول انجام نشد.");
        setSaving(false);
        return;
      }
      setMessage(values.id ? "تغییرات ذخیره شد." : "محصول جدید با موفقیت ایجاد شد.");
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink-900">
            {values.id ? "ویرایش محصول" : "افزودن محصول جدید"}
          </h1>
          <p className="mt-1 text-[11px] text-ink-600/50">
            اطلاعات محصول را وارد کنید؛ فیلدهای ستاره‌دار الزامی هستند.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/products"
            className="rounded-xl border border-ink-100 bg-white px-4 py-2.5 text-xs font-bold text-ink-700 transition hover:border-brand-400"
          >
            انصراف
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-brand-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-60"
          >
            {saving ? "در حال ذخیره..." : values.id ? "ذخیره تغییرات" : "انتشار محصول"}
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
          {message}
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-3xl border border-ink-100 bg-white p-5">
            <h2 className="text-sm font-extrabold text-ink-900">اطلاعات پایه</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-ink-700 sm:col-span-2">
                نام محصول *
                <input
                  required
                  minLength={3}
                  value={values.name}
                  onChange={(event) => setField("name", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                  placeholder="گوشی سامسونگ Galaxy S25 Ultra ظرفیت ۵۱۲ گیگابایت"
                />
              </label>
              <label className="text-xs font-semibold text-ink-700">
                نامک (slug)
                <input
                  value={values.slug}
                  onChange={(event) => setField("slug", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-left text-xs font-normal outline-none focus:border-brand-400"
                  placeholder="galaxy-s25-ultra-512"
                  dir="ltr"
                />
              </label>
              <label className="text-xs font-semibold text-ink-700">
                برند *
                <input
                  required
                  list="brand-list"
                  value={values.brand}
                  onChange={(event) => setField("brand", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                />
                <datalist id="brand-list">
                  {brands.map((brand) => (
                    <option key={brand} value={brand} />
                  ))}
                </datalist>
              </label>
              <label className="text-xs font-semibold text-ink-700">
                دسته‌بندی *
                <select
                  value={values.categoryId}
                  onChange={(event) => setField("categoryId", Number(event.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-white px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold text-ink-700">
                برچسب ویژه (اختیاری)
                <input
                  value={values.badge}
                  onChange={(event) => setField("badge", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                  placeholder="پرفروش‌ترین"
                />
              </label>
              <label className="text-xs font-semibold text-ink-700 sm:col-span-2">
                توضیح کوتاه
                <input
                  value={values.shortDescription}
                  onChange={(event) => setField("shortDescription", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                  placeholder="تراشه A18 Pro و دوربین ۴۸ مگاپیکسلی"
                />
              </label>
              <label className="text-xs font-semibold text-ink-700 sm:col-span-2">
                توضیحات کامل
                <textarea
                  rows={5}
                  value={values.description}
                  onChange={(event) => setField("description", event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal leading-6 outline-none focus:border-brand-400"
                />
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-ink-100 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-ink-900">مشخصات فنی</h2>
              <button
                type="button"
                onClick={() => setSpecs((current) => [...current, { label: "", value: "" }])}
                className="rounded-xl border border-ink-100 px-3 py-1.5 text-[11px] font-semibold text-brand-600 transition hover:border-brand-400"
              >
                ➕ افزودن ردیف
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {specs.map((spec, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    value={spec.label}
                    onChange={(event) =>
                      setSpecs((current) =>
                        current.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, label: event.target.value } : row,
                        ),
                      )
                    }
                    placeholder="عنوان (مثلاً نمایشگر)"
                    className="w-1/3 rounded-xl border border-ink-100 px-3 py-2.5 text-xs outline-none focus:border-brand-400"
                  />
                  <input
                    value={spec.value}
                    onChange={(event) =>
                      setSpecs((current) =>
                        current.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, value: event.target.value } : row,
                        ),
                      )
                    }
                    placeholder="مقدار (مثلاً ۶.۹ اینچ AMOLED)"
                    className="flex-1 rounded-xl border border-ink-100 px-3 py-2.5 text-xs outline-none focus:border-brand-400"
                  />
                  <button
                    type="button"
                    onClick={() => setSpecs((current) => current.filter((_, i) => i !== index))}
                    className="rounded-xl px-2.5 py-2 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    حذف
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-3xl border border-ink-100 bg-white p-5">
            <h2 className="text-sm font-extrabold text-ink-900">قیمت و موجودی</h2>
            <div className="mt-4 space-y-4">
              <label className="block text-xs font-semibold text-ink-700">
                قیمت اصلی (تومان) *
                <input
                  required
                  type="number"
                  min={1000}
                  step={1000}
                  value={values.price || ""}
                  onChange={(event) => setField("price", Number(event.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                />
              </label>
              <label className="block text-xs font-semibold text-ink-700">
                قیمت فروش ویژه (اختیاری)
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={values.salePrice ?? ""}
                  onChange={(event) =>
                    setField("salePrice", event.target.value ? Number(event.target.value) : null)
                  }
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                />
                {values.salePrice && values.salePrice < values.price ? (
                  <span className="mt-1.5 block text-[11px] font-semibold text-emerald-600">
                    {Math.round(((values.price - values.salePrice) / values.price) * 100)}٪ تخفیف
                  </span>
                ) : null}
              </label>
              <label className="block text-xs font-semibold text-ink-700">
                موجودی انبار *
                <input
                  required
                  type="number"
                  min={0}
                  value={values.stock}
                  onChange={(event) => setField("stock", Number(event.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                />
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-ink-100 bg-white p-5">
            <h2 className="text-sm font-extrabold text-ink-900">تصویر محصول</h2>
            <div className="mt-4 flex items-center gap-4">
              <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-ink-50">
                <Image
                  src={values.imageUrl || imageOptions[0].value}
                  alt="پیش‌نمایش"
                  fill
                  sizes="80px"
                  className="object-contain p-2"
                />
              </span>
              <div className="flex-1 space-y-2">
                <select
                  value={imageOptions.some((option) => option.value === values.imageUrl) ? values.imageUrl : "custom"}
                  onChange={(event) => {
                    if (event.target.value !== "custom") setField("imageUrl", event.target.value);
                  }}
                  className="w-full rounded-xl border border-ink-100 bg-white px-3 py-2.5 text-xs outline-none focus:border-brand-400"
                >
                  {imageOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                  <option value="custom">آدرس دلخواه تصویر</option>
                </select>
                <input
                  value={values.imageUrl}
                  onChange={(event) => setField("imageUrl", event.target.value)}
                  dir="ltr"
                  className="w-full rounded-xl border border-ink-100 px-3 py-2.5 text-left text-xs outline-none focus:border-brand-400"
                  placeholder="/images/phone-black.jpg"
                />
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-ink-100 bg-white p-5">
            <h2 className="text-sm font-extrabold text-ink-900">تنظیمات انتشار</h2>
            <div className="mt-4 space-y-3">
              <label className="rounded-xl border border-ink-100 p-3 text-xs font-semibold text-ink-700">
                رنگ‌بندی‌ها (با کاما جدا کنید)
                <input
                  value={colorsText}
                  onChange={(event) => setColorsText(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-normal outline-none focus:border-brand-400"
                  placeholder="مشکی، نقره‌ای، آبی"
                />
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-ink-100 p-3 text-xs font-semibold text-ink-700">
                <input
                  type="checkbox"
                  checked={values.isFeatured}
                  onChange={(event) => setField("isFeatured", event.target.checked)}
                  className="h-4 w-4 accent-brand-500"
                />
                نمایش در بخش «پیشنهاد ویژه» صفحه اصلی
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-ink-100 p-3 text-xs font-semibold text-ink-700">
                <input
                  type="checkbox"
                  checked={values.isActive}
                  onChange={(event) => setField("isActive", event.target.checked)}
                  className="h-4 w-4 accent-brand-500"
                />
                منتشر شده (نمایش در فروشگاه)
              </label>
            </div>
          </section>
        </div>
      </div>
    </form>
  );
}
