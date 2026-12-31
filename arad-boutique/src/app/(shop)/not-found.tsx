import Link from "next/link";

export default function ShopNotFound() {
  return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <p className="font-serif text-8xl font-bold text-brand-200">۴۰۴</p>
      <h1 className="mt-4 text-2xl font-extrabold">صفحه مورد نظر یافت نشد!</h1>
      <p className="mt-3 text-stone-500">ممکن است این صفحه حذف شده یا آدرس آن تغییر کرده باشد.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn btn-dark">
          بازگشت به خانه
        </Link>
        <Link href="/shop" className="btn btn-outline">
          رفتن به فروشگاه
        </Link>
      </div>
    </div>
  );
}
