"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/admin/actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, null);

  return (
    <form action={formAction} className="mt-7">
      <label htmlFor="admin-password" className="field-label">
        رمز عبور مدیر
      </label>
      <input
        id="admin-password"
        name="password"
        type="password"
        dir="ltr"
        required
        autoFocus
        autoComplete="current-password"
        aria-describedby="admin-login-error"
        className="field text-left"
      />
      <p id="admin-login-error" role="alert" className="field-error min-h-5">
        {state?.error}
      </p>
      <button type="submit" disabled={pending} className="btn btn-tape mt-2 w-full">
        {pending ? "در حال ورود…" : "ورود به پیشخوان"}
      </button>
    </form>
  );
}
