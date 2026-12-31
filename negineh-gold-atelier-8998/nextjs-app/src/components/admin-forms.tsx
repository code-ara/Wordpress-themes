"use client";

import { useActionState } from "react";
import {
  createProductAction,
  updateRateAction,
  updateOrderStatusAction,
} from "@/app/admin/actions";
import { ORDER_STATUSES } from "@/lib/pricing";

type State = { ok: boolean; message: string } | null;

function Message({ state }: { state: State }) {
  if (!state) return null;
  return (
    <p
      className={`mt-3 rounded-xl p-3 text-[12px] font-bold ${
        state.ok
          ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border border-rose-200 bg-rose-50 text-rose-700"
      }`}
    >
      {state.message}
    </p>
  );
}

export function RateForm({
  gram18,
  coin,
  changePercent,
  source,
}: {
  gram18: number;
  coin: number;
  changePercent: string;
  source: string;
}) {
  const [state, formAction, pending] = useActionState<State, FormData>(
    async (_prev, formData) => updateRateAction(formData),
    null,
  );

  return (
    <form action={formAction} className="card p-6">
      <h2 className="mb-1 text-base font-black text-gold-800">به‌روزرسانی نرخ روز طلا</h2>
      <p className="mb-4 text-[12px] text-ink-soft/75">
        با تغییر نرخ گرم ۱۸ عیار، قیمت تمام محصولات فروشگاه به‌صورت خودکار بازمحاسبه می‌شود.
      </p>
      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label className="form-label">گرم ۱۸ عیار (تومان)</label>
          <input name="gram18" defaultValue={gram18} className="form-input" inputMode="numeric" />
        </div>
        <div>
          <label className="form-label">سکه تمام (تومان)</label>
          <input name="coin" defaultValue={coin} className="form-input" inputMode="numeric" />
        </div>
        <div>
          <label className="form-label">تغییر روزانه (٪)</label>
          <input
            name="changePercent"
            defaultValue={changePercent}
            className="form-input"
            inputMode="decimal"
          />
        </div>
        <div>
          <label className="form-label">منبع نرخ</label>
          <input name="source" defaultValue={source} className="form-input" />
        </div>
      </div>
      <button type="submit" disabled={pending} className="btn btn-gold mt-5">
        {pending ? "در حال ذخیره…" : "ثبت نرخ جدید"}
      </button>
      <Message state={state} />
    </form>
  );
}

export function ProductForm({ categories }: { categories: { slug: string; name: string }[] }) {
  const [state, formAction, pending] = useActionState<State, FormData>(
    async (_prev, formData) => createProductAction(formData),
    null,
  );

  return (
    <form action={formAction} className="card p-6">
      <h2 className="mb-4 text-base font-black text-gold-800">افزودن محصول جدید</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="form-label">عنوان محصول *</label>
          <input name="title" className="form-input" placeholder="مثلاً انگشتر مدل نگین رُز" />
        </div>
        <div>
          <label className="form-label">نامک (slug)</label>
          <input name="slug" dir="ltr" className="form-input" placeholder="angoshtar-rose" />
        </div>
        <div>
          <label className="form-label">دسته‌بندی</label>
          <select name="categorySlug" className="form-input">
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label">عیار</label>
          <select name="karat" defaultValue="18" className="form-input">
            <option value="18">۱۸ عیار</option>
            <option value="21">۲۱ عیار</option>
            <option value="24">۲۴ عیار</option>
          </select>
        </div>
        <div>
          <label className="form-label">وزن (گرم)</label>
          <input name="weight" className="form-input" inputMode="decimal" placeholder="3.40" />
        </div>
        <div>
          <label className="form-label">اجرت ساخت (٪)</label>
          <input name="wagePercent" defaultValue="10" className="form-input" inputMode="decimal" />
        </div>
        <div>
          <label className="form-label">قیمت نگین (تومان)</label>
          <input name="stonePrice" defaultValue="0" className="form-input" inputMode="numeric" />
        </div>
        <div>
          <label className="form-label">دستمزد ثابت (تومان)</label>
          <input name="makingFee" defaultValue="0" className="form-input" inputMode="numeric" />
        </div>
        <div>
          <label className="form-label">موجودی انبار</label>
          <input name="stock" defaultValue="5" className="form-input" inputMode="numeric" />
        </div>
        <div className="flex items-end gap-4 text-[13px] font-bold">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isFeatured" className="accent-gold-600" />
            محصول ویژه
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isNew" className="accent-gold-600" />
            برچسب «جدید»
          </label>
        </div>
        <div className="sm:col-span-2">
          <label className="form-label">آدرس تصاویر (هر خط یک آدرس)</label>
          <textarea
            name="images"
            rows={3}
            dir="ltr"
            className="form-input"
            placeholder="https://images.pexels.com/photos/..."
          />
        </div>
        <div className="sm:col-span-2">
          <label className="form-label">توضیح کوتاه</label>
          <input name="shortDesc" className="form-input" placeholder="یک خط توضیح ویترین" />
        </div>
        <div className="sm:col-span-2">
          <label className="form-label">توضیحات کامل</label>
          <textarea name="description" rows={4} className="form-input" />
        </div>
        <div className="sm:col-span-2">
          <label className="form-label">برچسب‌ها (با کاما جدا کنید)</label>
          <input name="tags" className="form-input" placeholder="هدیه, مینیمال" />
        </div>
      </div>
      <button type="submit" disabled={pending} className="btn btn-gold mt-5">
        {pending ? "در حال ثبت…" : "ثبت محصول"}
      </button>
      <Message state={state} />
    </form>
  );
}

export function OrderStatusForm({ id, status }: { id: number; status: string }) {
  const [state, formAction, pending] = useActionState<State, FormData>(
    async (_prev, formData) => updateOrderStatusAction(formData),
    null,
  );

  return (
    <form action={formAction} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <select name="status" defaultValue={status} className="form-input !w-auto !py-1.5 !text-[12px]">
        {ORDER_STATUSES.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <button type="submit" disabled={pending} className="btn btn-dark !px-3 !py-1.5 !text-[12px]">
        {pending ? "…" : "ذخیره"}
      </button>
      {state && !state.ok ? <span className="text-[11px] text-rose-600">{state.message}</span> : null}
    </form>
  );
}
