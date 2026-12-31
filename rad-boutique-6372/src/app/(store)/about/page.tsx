import type { Metadata } from "next";
import Link from "next/link";
import { ClockIcon, PhoneIcon, PinIcon } from "@/components/icons";
import { Tape } from "@/components/tape";
import { formatPrice } from "@/lib/format";
import { sized } from "@/lib/images";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_METHODS, STORE } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: "درباره راد",
  description: "بوتیک مردانه راد: فروشگاه، آتلیهٔ اصلاح سایز، شرایط ارسال و مرجوعی و راه‌های تماس.",
};

const tailor = "https://images.pexels.com/photos/6765652/pexels-photo-6765652.jpeg";
const studio = "https://images.pexels.com/photos/6765639/pexels-photo-6765639.jpeg";

export default function AboutPage() {
  return (
    <>
      <section className="on-dark relative overflow-hidden bg-flannel text-chalk">
        <div className="pinstripe absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-24">
          <p className="text-sm text-tape">درباره راد</p>
          <h1 className="display mt-4 max-w-3xl text-[44px] leading-[1.15] sm:text-6xl lg:text-7xl">
            لباسی می‌فروشیم که خودمان اندازه‌اش می‌کنیم.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-white/75 lg:text-[17px]">
            راد یک بوتیک مردانه در خیابان ولیعصر تهران است، با یک آتلیهٔ کوچک خیاطی در طبقهٔ بالای فروشگاه. هر
            چه در این سایت می‌بینید همان چیزی است که روی رگال فروشگاه آویزان است.
          </p>
        </div>
        <Tape className="relative" />
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 pt-16 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pt-24">
        <div className="lg:col-span-5">
          <h2 className="display text-4xl sm:text-5xl">چه چیزی را انتخاب می‌کنیم</h2>
          <div className="mt-5 space-y-4 text-[15.5px] leading-8 text-graphite">
            <p>
              کلکسیون راد کوچک است و عمداً کوچک می‌ماند: چند مدل کت‌وشلوار، پیراهن‌هایی که هر روز می‌شود پوشید،
              پالتو برای فصل سرد، و کفش و کمربندی که با آنها جور باشد.
            </p>
            <p>
              پیش از اینکه مدلی وارد فروشگاه شود، آن را می‌پوشیم، می‌شوییم و اتو می‌کنیم. اگر بعد از چند بار
              پوشیدن فرمش را نگه نداشت، آن را نمی‌فروشیم.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-7">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={sized(studio, 700, 900)}
            alt="کت‌های دوخته‌شده روی مانکن در آتلیه"
            loading="lazy"
            className="aspect-[7/9] w-full object-cover"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={sized(tailor, 700, 900)}
            alt="خیاط در حال اندازه‌گیری کت روی تن مشتری"
            loading="lazy"
            className="mt-10 aspect-[7/9] w-full object-cover"
          />
        </div>
      </section>

      <section id="atelier" className="on-dark mt-16 scroll-mt-24 bg-ink text-chalk lg:mt-24">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-2">
          <div className="relative min-h-[280px] lg:min-h-[520px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/atelier.jpg"
              alt="خط‌کشی پارچهٔ پشمی با صابون خیاطی"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="px-4 py-12 sm:px-6 lg:px-14 lg:py-20">
            <h2 className="display text-4xl sm:text-5xl">آتلیهٔ اصلاح سایز</h2>
            <p className="mt-5 max-w-lg leading-8 text-white/75">
              اصلاح سایز برای هر خریدی از راد رایگان است، چه حضوری و چه اینترنتی.
            </p>
            <ol className="mt-7 max-w-lg space-y-5 text-[15px]">
              <li className="border-s-2 border-tape ps-4">
                <p className="font-semibold">خرید حضوری</p>
                <p className="mt-1 leading-7 text-white/70">
                  همان‌جا در اتاق پرو اندازه می‌گیریم و سنجاق می‌زنیم. لباس سه روز بعد آماده است.
                </p>
              </li>
              <li className="border-s-2 border-tape ps-4">
                <p className="font-semibold">خرید اینترنتی</p>
                <p className="mt-1 leading-7 text-white/70">
                  قد آستین، قد شلوار یا دور کمرِ دلخواه را در «توضیح سفارش» بنویسید. پیش از ارسال اصلاح می‌شود و
                  یک تا دو روز به زمان تحویل اضافه می‌کند.
                </p>
              </li>
              <li className="border-s-2 border-tape ps-4">
                <p className="font-semibold">بعد از تحویل</p>
                <p className="mt-1 leading-7 text-white/70">
                  اگر لباس رسید و باز هم اندازه نبود، تا ۷ روز آن را پس بفرستید تا دوباره اصلاح یا تعویض شود.
                </p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section id="shipping" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <h2 className="display text-4xl sm:text-5xl">ارسال و مرجوعی</h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="overflow-x-auto border border-line bg-white">
              <table className="w-full min-w-[420px] text-[15px]">
                <thead>
                  <tr className="border-b border-line text-right text-[13px] text-muted">
                    <th scope="col" className="px-4 py-3 font-medium">
                      روش ارسال
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      زمان تحویل
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      هزینه
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {SHIPPING_METHODS.map((m) => (
                    <tr key={m.id}>
                      <th scope="row" className="px-4 py-3.5 text-right font-semibold">
                        {m.name}
                        {m.tehranOnly && <span className="block text-xs font-normal text-muted">فقط استان تهران</span>}
                      </th>
                      <td className="px-4 py-3.5 text-graphite">{m.eta}</td>
                      <td className="px-4 py-3.5">
                        {formatPrice(m.cost)}
                        {m.freeEligible && (
                          <span className="block text-xs text-pine">
                            رایگان بالای {formatPrice(FREE_SHIPPING_THRESHOLD)}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm leading-7 text-muted">
              سفارش‌هایی که تا ساعت ۱۴ ثبت شوند همان روز کاری بسته‌بندی می‌شوند. کت‌وشلوار و پالتو با کاور پارچه‌ای
              و جعبهٔ سخت فرستاده می‌شود.
            </p>
          </div>
          <div className="space-y-5 text-[15.5px] leading-8 text-graphite lg:col-span-5">
            <div>
              <h3 className="font-semibold text-ink">تعویض و مرجوعی</h3>
              <p className="mt-1">
                تا ۷ روز بعد از تحویل، کالای استفاده‌نشده را با برچسب و بسته‌بندی اصلی پس بفرستید. هزینهٔ پست
                برگشت، اگر ایراد از کالا یا ارسال اشتباه باشد، با فروشگاه است.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-ink">بازگشت وجه</h3>
              <p className="mt-1">
                بعد از رسیدن کالا به فروشگاه و بررسی آن، مبلغ ظرف ۳ روز کاری به کارت شما برمی‌گردد.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-ink">چه چیزهایی پس گرفته نمی‌شود</h3>
              <p className="mt-1">لباسی که به سفارش شما اصلاح سایز شده، فقط در صورت ایراد دوخت تعویض می‌شود.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div className="grid gap-px border border-line bg-line md:grid-cols-3">
          <div className="bg-white p-6">
            <PinIcon className="h-6 w-6 text-tape-deep" />
            <h2 className="mt-3 font-semibold">فروشگاه حضوری</h2>
            <p className="mt-1 text-[15px] leading-7 text-graphite">{STORE.address}</p>
          </div>
          <div className="bg-white p-6">
            <PhoneIcon className="h-6 w-6 text-tape-deep" />
            <h2 className="mt-3 font-semibold">تماس</h2>
            <p className="mt-1 text-[15px] leading-7 text-graphite">
              <a href={STORE.phoneHref} dir="ltr" className="hover:text-ink">
                {STORE.phone}
              </a>
              <br />
              <a href={`mailto:${STORE.email}`} dir="ltr" className="hover:text-ink">
                {STORE.email}
              </a>
            </p>
          </div>
          <div className="bg-white p-6">
            <ClockIcon className="h-6 w-6 text-tape-deep" />
            <h2 className="mt-3 font-semibold">ساعت کار</h2>
            <p className="mt-1 text-[15px] leading-7 text-graphite">
              {STORE.hours}
              <br />
              جمعه‌ها تعطیل
            </p>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/shop" className="btn btn-ink">
            دیدن محصولات
          </Link>
          <Link href="/track" className="btn btn-outline">
            پیگیری سفارش
          </Link>
        </div>
      </section>
    </>
  );
}
