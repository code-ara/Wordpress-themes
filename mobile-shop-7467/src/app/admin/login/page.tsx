"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { STORE } from "@/lib/config";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setError(data.error ?? "ورود ناموفق بود.");
        setSaving(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
      setSaving(false);
    }
  }

  return (
    <div className="hero-gradient flex min-h-screen items-center justify-center px-4 py-12">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/95 p-8 shadow-2xl"
      >
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-2xl text-white">
            📱
          </span>
          <h1 className="mt-4 text-xl font-extrabold text-ink-900">{STORE.name}</h1>
          <p className="mt-1 text-xs text-ink-600/60">ورود به پیشخوان مدیریت فروشگاه</p>
        </div>

        <label className="mt-7 block text-xs font-semibold text-ink-700">
          نام کاربری
          <input
            value="admin"
            readOnly
            className="mt-1.5 w-full rounded-xl border border-ink-100 bg-ink-50 px-3 py-2.5 text-xs text-ink-600/70 outline-none"
          />
        </label>

        <label className="mt-4 block text-xs font-semibold text-ink-700">
          رمز عبور
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            autoFocus
            placeholder="••••••••"
            className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-xs outline-none focus:border-brand-400"
          />
        </label>

        {error && (
          <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-semibold text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="mt-6 w-full rounded-2xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600 disabled:opacity-60"
        >
          {saving ? "در حال ورود..." : "ورود به پیشخوان"}
        </button>

        <p className="mt-5 rounded-2xl bg-ink-50 p-3 text-center text-[11px] leading-5 text-ink-600/70">
          رمز عبور پیش‌فرض: <span className="font-bold text-ink-900">admin123</span>
          <br />
          (قابل تغییر با متغیر محیطی ADMIN_PASSWORD)
        </p>

        <Link
          href="/"
          className="mt-5 block text-center text-[11px] font-semibold text-brand-600 hover:text-brand-700"
        >
          ← بازگشت به فروشگاه
        </Link>
      </form>
    </div>
  );
}
