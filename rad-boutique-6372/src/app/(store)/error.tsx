"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function StoreError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="display text-5xl">این صفحه باز نشد</p>
      <p className="mx-auto mt-4 max-w-md text-[15.5px] leading-8 text-muted">
        هنگام خواندن اطلاعات فروشگاه مشکلی پیش آمد. سبد خرید شما سر جایش است؛ یک بار دیگر تلاش کنید.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => reset()} className="btn btn-ink">
          تلاش دوباره
        </button>
        <Link href="/" className="btn btn-outline">
          صفحهٔ نخست
        </Link>
      </div>
    </div>
  );
}
