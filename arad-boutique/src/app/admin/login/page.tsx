import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getAdminCredentials, isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ورود" };

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");
  const creds = getAdminCredentials();
  const usingDefaults = !process.env.ADMIN_PASSWORD;

  return (
    <div className="flex min-h-screen flex-col items-center bg-[#f0f0f1] px-4 pt-[8vh]">
      <div className="w-full max-w-[340px]">
        <Link href="/" className="mb-6 flex flex-col items-center text-[#1d2327]">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#1d2327] font-serif text-2xl font-bold tracking-widest text-white">
            A
          </span>
          <span className="mt-3 text-sm font-semibold">پیشخوان بوتیک آراد</span>
        </Link>

        {usingDefaults && (
          <div className="wp-notice wp-notice-info mb-5 leading-7">
            حساب آزمایشی مدیر:
            <br />
            نام کاربری: <b dir="ltr">{creds.username}</b> — رمز عبور: <b dir="ltr">{creds.password}</b>
          </div>
        )}

        <LoginForm />

        <p className="mt-6 px-6 text-[13px]">
          <Link href="/" className="text-[#50575e] hover:text-[#135e96]">
            → بازگشت به بوتیک آراد
          </Link>
        </p>
      </div>
    </div>
  );
}
