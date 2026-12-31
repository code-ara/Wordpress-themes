"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveProductAction, type ProductFormState } from "@/app/admin/actions";
import { PlusIcon, TrashIcon } from "@/components/icons";
import { toFa } from "@/lib/format";

type Props = {
  initial: Record<string, string>;
  categories: { id: number; name: string }[];
  isEdit: boolean;
};

type ColorRow = { hex: string; name: string };

function parseColorRows(value: string): ColorRow[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split("|").map((part) => part.trim());
      const hex = parts.find((part) => /^#[0-9a-fA-F]{6}$/.test(part)) ?? "#22252b";
      const name = parts.find((part) => part && part !== hex) ?? "";
      return { hex: hex.toLowerCase(), name };
    });
}

/** Colour swatch + name rows; submitted as one "#hex | name" line per colour. */
function ColorsField({ initial, error }: { initial: string; error?: string }) {
  const [rows, setRows] = useState<ColorRow[]>(() => parseColorRows(initial));
  const serialized = rows.map((row) => `${row.hex} | ${row.name.trim()}`).join("\n");
  const update = (index: number, change: Partial<ColorRow>) =>
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, ...change } : row)));

  return (
    <fieldset aria-describedby={error ? "pf-colors-error" : "pf-colors-hint"}>
      <legend className="field-label">رنگ‌ها</legend>
      <input type="hidden" name="colors" value={serialized} />
      {rows.length > 0 && (
        <ul className="mb-2 space-y-2">
          {rows.map((row, i) => (
            <li key={i} className="flex items-center gap-2">
              <input
                type="color"
                value={row.hex}
                onChange={(e) => update(i, { hex: e.target.value })}
                aria-label={`انتخاب رنگ ${toFa(i + 1)}`}
                className="h-12 w-12 shrink-0 cursor-pointer rounded-[3px] border border-line bg-white p-1"
              />
              <input
                value={row.name}
                onChange={(e) => update(i, { name: e.target.value })}
                aria-label={`نام رنگ ${toFa(i + 1)}`}
                placeholder="نام رنگ، مثل سرمه‌ای"
                maxLength={30}
                className="field min-w-0"
              />
              <button
                type="button"
                onClick={() => setRows((prev) => prev.filter((_, index) => index !== i))}
                aria-label={`حذف رنگ ${row.name || toFa(i + 1)}`}
                className="grid h-12 w-10 shrink-0 cursor-pointer place-items-center rounded-[3px] text-muted transition-colors hover:bg-wine/10 hover:text-wine"
              >
                <TrashIcon className="h-[18px] w-[18px]" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={() => setRows((prev) => [...prev, { hex: "#22252b", name: "" }])}
        disabled={rows.length >= 8}
        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[3px] border border-dashed border-ink/30 px-3 text-sm font-medium transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50"
      >
        <PlusIcon className="h-4 w-4" />
        افزودن رنگ
      </button>
      {error ? (
        <p id="pf-colors-error" className="field-error">
          {error}
        </p>
      ) : (
        <p id="pf-colors-hint" className="mt-1.5 text-[13px] leading-6 text-muted">
          مشتری از بین همین رنگ‌ها انتخاب می‌کند. اگر کالا انتخاب رنگ ندارد، خالی بگذارید.
        </p>
      )}
    </fieldset>
  );
}

export function ProductForm({ initial, categories, isEdit }: Props) {
  const [state, formAction, pending] = useActionState<ProductFormState, FormData>(saveProductAction, {});
  const values = state.values ?? initial;
  const fe = state.fieldErrors ?? {};

  const err = (key: string) =>
    fe[key] ? (
      <p id={`pf-${key}-error`} className="field-error">
        {fe[key]}
      </p>
    ) : null;
  const HINTED = ["slug", "images", "specs", "sizes"];
  const aria = (key: string) => ({
    "aria-invalid": fe[key] ? true : undefined,
    "aria-describedby": fe[key] ? `pf-${key}-error` : HINTED.includes(key) ? `pf-${key}-hint` : undefined,
  });
  const hint = (key: string, text: string) => (
    <p id={`pf-${key}-hint`} className="mt-1.5 text-[13px] leading-6 text-muted">
      {text}
    </p>
  );

  return (
    // The key remounts the fields with the submitted values after a failed save.
    <form action={formAction} key={JSON.stringify(values)} className="mt-7 grid gap-8 xl:grid-cols-12">
      <input type="hidden" name="id" value={values.id ?? ""} />

      <div className="space-y-5 border border-line bg-white p-5 sm:p-6 xl:col-span-8">
        <div>
          <label htmlFor="pf-name" className="field-label">
            نام محصول
          </label>
          <input id="pf-name" name="name" defaultValue={values.name} maxLength={120} required className="field" {...aria("name")} />
          {err("name")}
        </div>

        <div>
          <label htmlFor="pf-slug" className="field-label">
            نامک (نشانی صفحه)
          </label>
          <input
            id="pf-slug"
            name="slug"
            dir="ltr"
            defaultValue={values.slug}
            maxLength={80}
            placeholder="navy-wool-suit"
            className="field text-left"
            {...aria("slug")}
          />
          {err("slug") ?? hint("slug", "حروف کوچک انگلیسی، عدد و خط تیره. اگر خالی بماند خودکار ساخته می‌شود.")}
        </div>

        <div>
          <label htmlFor="pf-description" className="field-label">
            توضیح محصول
          </label>
          <textarea
            id="pf-description"
            name="description"
            defaultValue={values.description}
            rows={5}
            maxLength={2000}
            className="field h-auto py-3 leading-7"
          />
        </div>

        <div>
          <label htmlFor="pf-images" className="field-label">
            تصاویر
          </label>
          <textarea
            id="pf-images"
            name="images"
            dir="ltr"
            defaultValue={values.images}
            rows={4}
            placeholder="https://example.com/photo-1.jpg"
            className="field h-auto py-3 text-left text-sm leading-7"
            {...aria("images")}
          />
          {err("images") ?? hint("images", "نشانی هر تصویر در یک خط. تصویر اول روی کارت محصول دیده می‌شود؛ نسبت ۳ به ۴ بهترین نتیجه را می‌دهد.")}
        </div>

        <div>
          <label htmlFor="pf-specs" className="field-label">
            مشخصات
          </label>
          <textarea
            id="pf-specs"
            name="specs"
            defaultValue={values.specs}
            rows={4}
            placeholder={"جنس: ۱۰۰٪ پشم\nنگهداری: خشک‌شویی"}
            className="field h-auto py-3 leading-7"
            {...aria("specs")}
          />
          {err("specs") ?? hint("specs", "هر مشخصه در یک خط، به شکل «عنوان: مقدار».")}
        </div>
      </div>

      <div className="space-y-5 xl:col-span-4">
        <div className="space-y-5 border border-line bg-white p-5 sm:p-6">
          <div>
            <label htmlFor="pf-categoryId" className="field-label">
              دسته‌بندی
            </label>
            <select id="pf-categoryId" name="categoryId" defaultValue={values.categoryId} className="field" {...aria("categoryId")}>
              <option value="">انتخاب کنید</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {err("categoryId")}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pf-price" className="field-label">
                قیمت (تومان)
              </label>
              <input
                id="pf-price"
                name="price"
                dir="ltr"
                inputMode="numeric"
                defaultValue={values.price}
                className="field text-left"
                {...aria("price")}
              />
            </div>
            <div>
              <label htmlFor="pf-salePrice" className="field-label">
                قیمت حراج
              </label>
              <input
                id="pf-salePrice"
                name="salePrice"
                dir="ltr"
                inputMode="numeric"
                defaultValue={values.salePrice}
                placeholder="اختیاری"
                className="field text-left placeholder:text-right"
                {...aria("salePrice")}
              />
            </div>
            <div className="col-span-2 -mt-1.5">
              {err("price")}
              {err("salePrice")}
            </div>
          </div>

          <div>
            <label htmlFor="pf-stock" className="field-label">
              موجودی انبار
            </label>
            <input
              id="pf-stock"
              name="stock"
              dir="ltr"
              inputMode="numeric"
              defaultValue={values.stock}
              className="field text-left"
              {...aria("stock")}
            />
            {err("stock")}
          </div>

          <div>
            <label htmlFor="pf-sizes" className="field-label">
              سایزها
            </label>
            <input
              id="pf-sizes"
              name="sizes"
              defaultValue={values.sizes}
              placeholder="S، M، L یا ۴۸، ۵۰، ۵۲"
              className="field"
              {...aria("sizes")}
            />
            {hint("sizes", "با ویرگول جدا کنید. برای کالای تک‌سایز خالی بگذارید.")}
          </div>

          <ColorsField initial={values.colors ?? ""} error={fe.colors} />
        </div>

        <div className="space-y-3 border border-line bg-white p-5 sm:p-6">
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" name="isActive" defaultChecked={values.isActive === "1"} className="mt-1 h-[18px] w-[18px] accent-ink" />
            <span>
              <span className="block text-[15px] font-medium">نمایش در فروشگاه</span>
              <span className="block text-[13px] text-muted">اگر خاموش باشد، مشتری‌ها این محصول را نمی‌بینند.</span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" name="featured" defaultChecked={values.featured === "1"} className="mt-1 h-[18px] w-[18px] accent-ink" />
            <span>
              <span className="block text-[15px] font-medium">منتخب راد</span>
              <span className="block text-[13px] text-muted">در بخش «منتخب راد» صفحهٔ نخست دیده می‌شود.</span>
            </span>
          </label>
        </div>

        {state.error && (
          <p role="alert" className="border border-wine/25 bg-wine/5 px-4 py-3 text-sm leading-7 text-wine">
            {state.error}
          </p>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={pending} className="btn btn-tape flex-1">
            {pending ? "در حال ذخیره…" : isEdit ? "ذخیرهٔ تغییرات" : "افزودن محصول"}
          </button>
          <Link href="/admin/products" className="btn btn-outline">
            انصراف
          </Link>
        </div>
      </div>
    </form>
  );
}
