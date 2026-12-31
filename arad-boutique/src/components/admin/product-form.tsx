"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { saveProductAction } from "@/app/admin/actions";
import type { ProductInput } from "@/lib/admin-types";
import { toEnDigits } from "@/lib/format";

const SIZE_PRESETS = [
  { label: "لباس (S–XXL)", value: "S, M, L, XL, XXL" },
  { label: "کت و شلوار (۴۶–۵۶)", value: "46, 48, 50, 52, 54, 56" },
  { label: "شلوار (۳۰–۳۶)", value: "30, 31, 32, 33, 34, 36" },
  { label: "کفش (۴۰–۴۵)", value: "40, 41, 42, 43, 44, 45" },
];

export function ProductForm({
  initial,
  categories,
  viewHref,
}: {
  initial: ProductInput;
  categories: { id: number; name: string }[];
  viewHref?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [name, setName] = useState(initial.name);
  const [slug, setSlug] = useState(initial.slug);
  const [shortDescription, setShortDescription] = useState(initial.shortDescription);
  const [description, setDescription] = useState(initial.description);
  const [price, setPrice] = useState(initial.price ? String(initial.price) : "");
  const [salePrice, setSalePrice] = useState(initial.salePrice ? String(initial.salePrice) : "");
  const [sku, setSku] = useState(initial.sku);
  const [stock, setStock] = useState(String(initial.stock ?? 0));
  const [sizes, setSizes] = useState(initial.sizes.join(", "));
  const [colors, setColors] = useState(initial.colors.length ? initial.colors : []);
  const [material, setMaterial] = useState(initial.material);
  const [brand, setBrand] = useState(initial.brand);
  const [images, setImages] = useState(initial.images.join("\n"));
  const [categoryId, setCategoryId] = useState<number | null>(initial.categoryId);
  const [status, setStatus] = useState<"publish" | "draft">(initial.status);
  const [featured, setFeatured] = useState(initial.featured);
  const [tab, setTab] = useState<"general" | "inventory" | "attributes">("general");

  const imageList = images
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const payload: ProductInput = {
      id: initial.id,
      name,
      slug,
      shortDescription,
      description,
      price: Number(toEnDigits(price).replace(/[^0-9]/g, "")),
      salePrice: salePrice.trim() ? Number(toEnDigits(salePrice).replace(/[^0-9]/g, "")) : null,
      categoryId,
      images: imageList,
      sizes: sizes
        .split(/[,،]/)
        .map((s) => s.trim())
        .filter(Boolean),
      colors,
      stock: Number(toEnDigits(stock).replace(/[^0-9]/g, "")) || 0,
      sku,
      material,
      brand,
      featured,
      status,
    };
    startTransition(async () => {
      const res = await saveProductAction(payload);
      if (!res.ok || !res.id) {
        setError(res.error ?? "خطا در ذخیره محصول.");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      router.push(`/admin/products/${res.id}?saved=1`);
      router.refresh();
    });
  };

  const tabBtn = (id: typeof tab, label: string) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`block w-full border-b border-[#dcdcde] px-3 py-2.5 text-start text-[13px] ${
        tab === id ? "bg-[#f0f0f1] font-semibold text-[#1d2327]" : "text-[#2271b1] hover:bg-[#f6f7f7]"
      }`}
    >
      {label}
    </button>
  );

  return (
    <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[1fr_280px]">
      <div className="space-y-5">
        {error && <div className="wp-notice wp-notice-error">{error}</div>}
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="نام محصول"
          className="wp-input min-h-11 text-[1.4em]"
          aria-label="نام محصول"
        />
        <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#646970]">
          <span>پیوند یکتا (نامک انگلیسی):</span>
          <span dir="ltr">/product/</span>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            dir="ltr"
            placeholder="classic-black-suit"
            className="wp-input w-64"
          />
        </div>

        <section className="wp-box">
          <h2 className="wp-box-title">توضیحات محصول</h2>
          <div className="p-3">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={9}
              className="wp-input leading-7"
              placeholder="توضیحات کامل محصول…"
            />
          </div>
        </section>

        <section className="wp-box">
          <h2 className="wp-box-title flex items-center gap-2">
            اطلاعات محصول
            <span className="text-[12px] font-normal text-[#646970]">— محصول ساده</span>
          </h2>
          <div className="grid md:grid-cols-[170px_1fr]">
            <div className="border-e border-[#dcdcde] bg-[#fafafa]">
              {tabBtn("general", "همگانی")}
              {tabBtn("inventory", "انبار")}
              {tabBtn("attributes", "ویژگی‌ها")}
            </div>
            <div className="space-y-4 p-4">
              {tab === "general" && (
                <>
                  <label className="grid items-center gap-1 sm:grid-cols-[150px_1fr]">
                    <span>قیمت عادی (تومان)</span>
                    <input value={price} onChange={(e) => setPrice(e.target.value)} dir="ltr" className="wp-input max-w-xs" inputMode="numeric" />
                  </label>
                  <label className="grid items-center gap-1 sm:grid-cols-[150px_1fr]">
                    <span>قیمت فروش ویژه (تومان)</span>
                    <input
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                      dir="ltr"
                      className="wp-input max-w-xs"
                      inputMode="numeric"
                      placeholder="خالی = بدون تخفیف"
                    />
                  </label>
                  <label className="grid items-center gap-1 sm:grid-cols-[150px_1fr]">
                    <span>برند</span>
                    <input value={brand} onChange={(e) => setBrand(e.target.value)} className="wp-input max-w-xs" />
                  </label>
                  <label className="grid items-center gap-1 sm:grid-cols-[150px_1fr]">
                    <span>جنس</span>
                    <input value={material} onChange={(e) => setMaterial(e.target.value)} className="wp-input" />
                  </label>
                </>
              )}
              {tab === "inventory" && (
                <>
                  <label className="grid items-center gap-1 sm:grid-cols-[150px_1fr]">
                    <span>شناسه محصول (SKU)</span>
                    <input value={sku} onChange={(e) => setSku(e.target.value)} dir="ltr" className="wp-input max-w-xs" />
                  </label>
                  <label className="grid items-center gap-1 sm:grid-cols-[150px_1fr]">
                    <span>تعداد موجودی</span>
                    <input value={stock} onChange={(e) => setStock(e.target.value)} dir="ltr" className="wp-input max-w-[120px]" inputMode="numeric" />
                  </label>
                  <p className="text-[12px] text-[#646970]">
                    وضعیت انبار به‌صورت خودکار از روی تعداد موجودی تعیین می‌شود (۰ = ناموجود).
                  </p>
                </>
              )}
              {tab === "attributes" && (
                <>
                  <div>
                    <label className="mb-1 block font-semibold">سایزها (با کاما جدا کنید)</label>
                    <input value={sizes} onChange={(e) => setSizes(e.target.value)} dir="ltr" className="wp-input" placeholder="S, M, L, XL" />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {SIZE_PRESETS.map((p) => (
                        <button key={p.label} type="button" onClick={() => setSizes(p.value)} className="wp-btn min-h-6 text-[12px]">
                          {p.label}
                        </button>
                      ))}
                      <button type="button" onClick={() => setSizes("")} className="wp-btn min-h-6 text-[12px]">
                        بدون سایز
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">رنگ‌ها</label>
                    <div className="space-y-2">
                      {colors.map((c, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <input
                            type="color"
                            value={c.hex}
                            onChange={(e) => setColors(colors.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))}
                            className="h-8 w-10 cursor-pointer rounded border border-[#8c8f94]"
                            aria-label="کد رنگ"
                          />
                          <input
                            value={c.name}
                            onChange={(e) => setColors(colors.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                            placeholder="نام رنگ، مثلاً سرمه‌ای"
                            className="wp-input max-w-xs"
                          />
                          <button
                            type="button"
                            onClick={() => setColors(colors.filter((_, j) => j !== i))}
                            className="text-[#b32d2e]"
                            aria-label="حذف رنگ"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => setColors([...colors, { name: "", hex: "#1f2a44" }])}
                        className="wp-btn"
                      >
                        <Plus size={14} /> افزودن رنگ
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        <section className="wp-box">
          <h2 className="wp-box-title">توضیحات کوتاه محصول</h2>
          <div className="p-3">
            <textarea
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              rows={3}
              className="wp-input leading-7"
            />
          </div>
        </section>
      </div>

      <div className="space-y-5">
        <section className="wp-box">
          <h2 className="wp-box-title">انتشار</h2>
          <div className="space-y-3 p-3 text-[13px]">
            <label className="flex items-center justify-between gap-2">
              <span>وضعیت:</span>
              <select value={status} onChange={(e) => setStatus(e.target.value === "draft" ? "draft" : "publish")} className="wp-input w-auto">
                <option value="publish">منتشر شده</option>
                <option value="draft">پیش‌نویس</option>
              </select>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-4 w-4" />
              این یک محصول ویژه است ★
            </label>
            {viewHref && (
              <Link href={viewHref} target="_blank" className="wp-link block">
                مشاهده محصول در فروشگاه ↗
              </Link>
            )}
          </div>
          <div className="flex items-center justify-end border-t border-[#dcdcde] bg-[#f6f7f7] p-3">
            <button disabled={pending} className="wp-btn wp-btn-primary">
              {pending ? "در حال ذخیره…" : initial.id ? "به‌روزرسانی" : "انتشار"}
            </button>
          </div>
        </section>

        <section className="wp-box">
          <h2 className="wp-box-title">دسته‌های محصول</h2>
          <div className="max-h-56 space-y-2 overflow-y-auto p-3 text-[13px]">
            <label className="flex items-center gap-2">
              <input type="radio" name="category" checked={categoryId === null} onChange={() => setCategoryId(null)} />
              بدون دسته‌بندی
            </label>
            {categories.map((c) => (
              <label key={c.id} className="flex items-center gap-2">
                <input type="radio" name="category" checked={categoryId === c.id} onChange={() => setCategoryId(c.id)} />
                {c.name}
              </label>
            ))}
          </div>
        </section>

        <section className="wp-box">
          <h2 className="wp-box-title">گالری تصاویر محصول</h2>
          <div className="space-y-2 p-3">
            <textarea
              value={images}
              onChange={(e) => setImages(e.target.value)}
              rows={4}
              dir="ltr"
              className="wp-input text-[12px]"
              placeholder={"https://…/image-1.jpg\nhttps://…/image-2.jpg"}
            />
            <p className="text-[12px] text-[#646970]">هر آدرس تصویر در یک خط. اولین تصویر، تصویر شاخص است.</p>
            {imageList.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {imageList.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={src + i}
                    src={src}
                    alt=""
                    className={`aspect-[3/4] w-full rounded-sm object-cover ${i === 0 ? "ring-2 ring-[#2271b1]" : ""}`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </form>
  );
}
