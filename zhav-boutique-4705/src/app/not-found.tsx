import Link from "next/link";
import { IconArrowLeft, IconScissors } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="container-shop flex flex-col items-center py-24 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-blush-50 text-blush-600">
        <IconScissors className="h-9 w-9" />
      </span>
      <p className="mt-6 text-6xl font-black text-cream-300">۴۰۴</p>
      <h1 className="mt-3 text-2xl font-extrabold">این صفحه از الگو جا ماند!</h1>
      <p className="mt-3 max-w-sm text-sm leading-7 text-ink-500">
        صفحه‌ای که دنبالش هستید پیدا نشد؛ شاید نشانی تغییر کرده باشد. از فروشگاه دیدن کنید.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn-dark">
          صفحه اصلی
        </Link>
        <Link href="/shop" className="btn-outline">
          فروشگاه
          <IconArrowLeft className="h-4.5 w-4.5" />
        </Link>
      </div>
    </div>
  );
}