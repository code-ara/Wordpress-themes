"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, { error: "" });
  return (
    <>
      {state.error && (
        <div className="wp-notice wp-notice-error mb-5">
          <b>خطا:</b> {state.error}
        </div>
      )}
      <form action={formAction} className="wp-box space-y-4 p-6 pb-7">
        <div>
          <label htmlFor="user_login" className="mb-1 block text-sm">
            نام کاربری
          </label>
          <input id="user_login" name="username" autoComplete="username" required dir="ltr" className="wp-input min-h-10 text-base" />
        </div>
        <div>
          <label htmlFor="user_pass" className="mb-1 block text-sm">
            رمز عبور
          </label>
          <input
            id="user_pass"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            dir="ltr"
            className="wp-input min-h-10 text-base"
          />
        </div>
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" defaultChecked className="h-4 w-4" />
            مرا به خاطر بسپار
          </label>
          <button disabled={pending} className="wp-btn wp-btn-primary min-h-9 px-4 text-sm">
            {pending ? "در حال ورود…" : "ورود"}
          </button>
        </div>
      </form>
    </>
  );
}
