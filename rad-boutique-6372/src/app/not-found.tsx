import Link from "next/link";
import { Tape } from "@/components/tape";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-16">
      <div className="max-w-xl text-center">
        <Link href="/" className="display text-5xl font-bold">
          راد
        </Link>
        <p className="display mt-10 text-[110px] leading-none font-bold text-ink/90">۴۰۴</p>
        <Tape thin className="mx-auto mt-4 max-w-xs" />
        <h1 className="display mt-8 text-4xl">این صفحه پیدا نشد</h1>
        <p className="mx-auto mt-3 max-w-md text-[15.5px] leading-8 text-muted">
          نشانی را بررسی کنید یا از صفحهٔ نخست شروع کنید.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-ink">
            صفحهٔ نخست
          </Link>
          <Link href="/shop" className="btn btn-outline">
            فروشگاه
          </Link>
        </div>
      </div>
    </main>
  );
}
