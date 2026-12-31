"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BoltIcon, ShieldIcon } from "@/components/icons";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!data.ok) {
        setError(data.error ?? "ورود ناموفق بود");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-950 text-accent-300">
            <BoltIcon className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-xl font-black text-ink">پنل مدیریت فروشگاه</h1>
          <p className="mt-2 text-[12.5px] leading-7 text-ink-soft">
            مدیریت محصولات، سفارش‌ها، پیام‌های مشتریان و گزارش فروش برقام.
          </p>
        </div>

        <form onSubmit={submit} className="card-soft p-5">
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-bold text-ink">رمز عبور مدیر</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field h-11 text-[13px]"
              dir="ltr"
              placeholder="••••••••"
              required
            />
          </label>
          {error && (
            <p className="mt-3 rounded-xl bg-rose-50 p-3 text-[12px] font-semibold text-rose-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary mt-4 h-11 w-full text-[13.5px]"
          >
            <ShieldIcon className="h-4 w-4" />
            {loading ? "در حال ورود…" : "ورود به پنل"}
          </button>
          <p className="mt-3 rounded-xl bg-sand-100 p-3 text-[11.5px] leading-6 text-ink-soft">
            رمز پیش‌فرض محیط نمایشی: <span dir="ltr" className="font-bold">barqam1404</span>{" "}
            (قابل تغییر با متغیر محیطی ADMIN_PASSWORD).
          </p>
        </form>

        <Link href="/" className="btn btn-ghost mt-4 h-10 w-full text-[12.5px]">
          بازگشت به فروشگاه
        </Link>
      </div>
    </div>
  );
}
