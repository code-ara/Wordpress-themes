import Link from "next/link";

import { ArrowLeft, SearchIcon, SparkleIcon } from "@/components/Icons";

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-16">
      <div className="max-w-lg text-center">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-brand-50 text-brand-500">
          <SearchIcon className="size-9" />
        </span>
        <p className="mt-6 font-display text-6xl font-black text-plum-200">404</p>
        <h1 className="mt-2 text-2xl font-black text-plum-950">این صفحه پیدا نشد</h1>
        <p className="mt-3 text-[13.5px] leading-8 text-plum-600">
          ممکن است آدرس را اشتباه وارد کرده باشید یا محصول موردنظر از فروشگاه حذف شده باشد. بیایید
          از مسیر درست شروع کنیم.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary h-12 px-7 text-sm">
            بازگشت به صفحه اصلی
            <ArrowLeft className="size-4.5" />
          </Link>
          <Link href="/shop" className="btn btn-ghost h-12 px-6 text-[13px]">
            <SparkleIcon className="size-4" />
            مشاهده فروشگاه
          </Link>
        </div>
      </div>
    </div>
  );
}
