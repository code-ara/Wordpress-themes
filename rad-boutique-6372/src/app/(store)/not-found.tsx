import Link from "next/link";
import { Tape } from "@/components/tape";

export default function StoreNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:py-28">
      <p className="display text-[110px] leading-none font-bold text-ink/90">۴۰۴</p>
      <Tape thin className="mx-auto mt-4 max-w-xs" />
      <h1 className="display mt-8 text-4xl">این صفحه در رگال ما نیست</h1>
      <p className="mx-auto mt-3 max-w-md text-[15.5px] leading-8 text-muted">
        شاید محصول از فروشگاه برداشته شده یا نشانی صفحه اشتباه نوشته شده باشد.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-ink">
          رفتن به فروشگاه
        </Link>
        <Link href="/track" className="btn btn-outline">
          پیگیری سفارش
        </Link>
      </div>
    </div>
  );
}
