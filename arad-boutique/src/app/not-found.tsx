import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
      <p dir="ltr" className="font-serif text-3xl font-semibold tracking-[0.35em] text-ink">
        ARAD
      </p>
      <p className="mt-8 font-serif text-8xl font-bold text-brand-300">۴۰۴</p>
      <h1 className="mt-4 text-2xl font-extrabold">صفحه مورد نظر یافت نشد!</h1>
      <p className="mt-3 text-stone-500">ممکن است این صفحه حذف شده یا آدرس آن تغییر کرده باشد.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn btn-dark">
          بازگشت به خانه
        </Link>
        <Link href="/shop" className="btn btn-outline">
          رفتن به فروشگاه
        </Link>
      </div>
    </div>
  );
}
