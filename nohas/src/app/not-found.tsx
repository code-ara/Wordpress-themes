import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[72vh] flex-col items-center justify-center overflow-hidden bg-night px-5 py-24 text-center text-paper">
      <p className="font-serif text-[7rem] font-bold leading-none text-gold md:text-[12rem]">۴۰۴</p>
      <h1 className="mt-4 font-serif text-3xl font-bold md:text-5xl">این بشقاب روی سفره ما نیست!</h1>
      <p className="mx-auto mt-5 max-w-md text-sm leading-8 text-paper/75">
        صفحه‌ای که دنبالش بودید جابه‌جا شده، شماره نشانی اشتباه است یا هنوز در کوره‌ی سفالگری است. بهتر است به سفره‌ی اصلی برگردیم.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 border border-paper bg-clay px-7 py-4 text-xs font-bold text-paper hover:bg-paper hover:text-ink"
        >
          <Home className="h-4 w-4" />
          صفحه نخست نُحاس
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 border border-paper/50 px-7 py-4 text-xs font-bold text-paper hover:bg-paper hover:text-ink"
        >
          فروشگاه ۲۴ محصول
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
