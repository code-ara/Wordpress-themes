import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-cream p-6">
      <div className="card max-w-md p-10 text-center">
        <div className="text-5xl">💎</div>
        <h1 className="mt-4 text-2xl font-black text-ink">صفحه پیدا نشد</h1>
        <p className="mt-3 text-sm leading-7 text-ink-soft/85">
          آدرس مورد نظر شما در فروشگاه وجود ندارد یا محصول حذف شده است. از منوی زیر مسیر خود را
          انتخاب کنید.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn btn-gold">
            صفحه‌ی اصلی
          </Link>
          <Link href="/shop" className="btn btn-outline">
            فروشگاه
          </Link>
          <Link href="/blog" className="btn btn-outline">
            مجله طلا
          </Link>
        </div>
      </div>
    </div>
  );
}
