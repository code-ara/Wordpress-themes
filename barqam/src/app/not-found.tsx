import Link from "next/link";
import { BoltIcon, CartIcon, SearchIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="container-x grid place-items-center py-20">
      <div className="max-w-xl text-center">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-brand-950 text-accent-300">
          <BoltIcon className="h-10 w-10" />
        </span>
        <p className="mt-6 text-6xl font-black text-brand-900 tabular-nums">۴۰۴</p>
        <h1 className="mt-3 text-xl font-extrabold text-ink">صفحه‌ای که دنبالش بودید پیدا نشد</h1>
        <p className="mt-3 text-[13px] leading-8 text-ink-soft">
          ممکن است آدرس صفحه تغییر کرده یا محصول از فهرست فروشگاه حذف شده باشد. از جستجوی
          زیر یا دسته‌بندی‌های اصلی استفاده کنید.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn btn-primary h-11 px-5 text-[13px]">
            صفحه اصلی
          </Link>
          <Link href="/products" className="btn btn-ghost h-11 gap-2 px-5 text-[13px]">
            <SearchIcon className="h-4 w-4" />
            جستجو در فروشگاه
          </Link>
          <Link href="/cart" className="btn btn-ghost h-11 gap-2 px-5 text-[13px]">
            <CartIcon className="h-4 w-4" />
            سبد خرید
          </Link>
        </div>
      </div>
    </div>
  );
}
