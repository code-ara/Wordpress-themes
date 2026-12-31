import type { Metadata } from "next";
import { TrackForm } from "@/components/track-form";
import { STORE } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: "پیگیری سفارش",
  description: "وضعیت سفارش خود را با کد سفارش و شمارهٔ موبایل ببینید.",
};

export default function TrackPage() {
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:pt-16">
      <div>
        <h1 className="display text-[40px] sm:text-[52px]">پیگیری سفارش</h1>
        <p className="mt-4 max-w-md text-[15.5px] leading-8 text-graphite">
          کد سفارش بعد از ثبت خرید روی صفحهٔ رسید نمایش داده شده و با RD شروع می‌شود. آن را همراه با شمارهٔ موبایلی
          که هنگام خرید نوشته‌اید وارد کنید.
        </p>
        <p className="mt-6 max-w-md border-s-2 border-tape ps-4 text-sm leading-7 text-muted">
          کد را گم کرده‌اید؟ با شمارهٔ{" "}
          <a href={STORE.phoneHref} dir="ltr" className="font-medium text-ink">
            {STORE.phone}
          </a>{" "}
          تماس بگیرید ({STORE.hours}).
        </p>
      </div>
      <TrackForm />
    </div>
  );
}
