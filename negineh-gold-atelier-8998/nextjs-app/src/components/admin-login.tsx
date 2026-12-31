"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";

type State = { ok: boolean; message: string } | null;

export function AdminLogin() {
  const [state, formAction, pending] = useActionState<State, FormData>(
    async (_prev, formData) => loginAction(formData),
    null,
  );

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-ink via-gold-900 to-ink p-4">
      <form
        action={formAction}
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/95 p-8 shadow-2xl"
      >
        <div className="mb-6 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-600 text-2xl font-black text-[#241a09]">
            ن
          </span>
          <h1 className="mt-4 text-lg font-black text-ink">ورود به پیشخوان نگین</h1>
          <p className="mt-1 text-[12px] text-ink-soft/70">مدیریت محصولات، سفارش‌ها و نرخ طلا</p>
        </div>
        <label className="form-label">رمز عبور مدیر</label>
        <input
          type="password"
          name="password"
          dir="ltr"
          className="form-input"
          placeholder="••••••••"
          autoFocus
        />
        {state && !state.ok ? (
          <p className="mt-3 text-[12px] font-bold text-rose-700">{state.message}</p>
        ) : null}
        <button type="submit" disabled={pending} className="btn btn-gold mt-5 w-full">
          {pending ? "در حال بررسی…" : "ورود"}
        </button>
        <p className="mt-4 rounded-xl bg-cream p-3 text-center text-[11px] leading-6 text-ink-soft/80">
          رمز پیش‌فرض دمو: <b dir="ltr">negin1404</b>
          <br />
          (قابل تغییر با متغیر محیطی ADMIN_PASSWORD)
        </p>
      </form>
    </div>
  );
}
