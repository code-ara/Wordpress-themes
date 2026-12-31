import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-4 py-16">
      <div className="w-full rounded-[2rem] border border-ink-100 bg-white p-10 text-center shadow-sm">
        <p className="text-6xl font-extrabold text-brand-500">۴۰۴</p>
        <h1 className="mt-4 text-xl font-extrabold text-ink-900">صفحه مورد نظر پیدا نشد</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-ink-600/70">
          ممکن است آدرس را اشتباه وارد کرده باشید یا این محصول از فروشگاه حذف شده باشد. از منوی
          بالا یا دکمه‌های زیر مسیر خود را ادامه دهید.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-2xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
          >
            صفحه اصلی
          </Link>
          <Link
            href="/products"
            className="rounded-2xl border border-ink-100 px-6 py-3 text-sm font-bold text-ink-700 transition hover:border-brand-400"
          >
            فروشگاه
          </Link>
          <Link
            href="/cart"
            className="rounded-2xl border border-ink-100 px-6 py-3 text-sm font-bold text-ink-700 transition hover:border-brand-400"
          >
            سبد خرید
          </Link>
        </div>
      </div>
    </div>
  );
}
