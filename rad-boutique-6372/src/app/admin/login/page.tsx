import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Tape } from "@/components/tape";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ورود مدیر", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <main className="on-dark relative grid min-h-screen place-items-center bg-flannel px-4 py-12">
      <div className="pinstripe absolute inset-0" aria-hidden="true" />
      <div className="on-light relative w-full max-w-sm overflow-hidden bg-chalk text-ink shadow-2xl">
        <Tape thin />
        <div className="p-7 sm:p-8">
          <p className="display text-5xl font-bold">راد</p>
          <h1 className="mt-4 text-lg font-semibold">پیشخوان مدیریت فروشگاه</h1>
          <p className="mt-1 text-sm leading-7 text-muted">برای مدیریت سفارش‌ها، محصولات و دیدگاه‌ها وارد شوید.</p>
          <LoginForm />
          <Link href="/" className="mt-5 block text-center text-sm text-muted underline underline-offset-4 hover:text-ink">
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    </main>
  );
}
