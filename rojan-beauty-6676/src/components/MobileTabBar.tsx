"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useCart } from "@/components/CartContext";
import { CartIcon, HeartIcon, SearchIcon, SparkleIcon } from "@/components/Icons";

export function MobileTabBar() {
  const { count, openCart, wishlist } = useCart();
  const pathname = usePathname();

  const links = [
    { href: "/", label: "خانه", icon: SparkleIcon, badge: 0 },
    { href: "/shop", label: "فروشگاه", icon: SearchIcon, badge: 0 },
    { href: "/wishlist", label: "علاقه‌مندی", icon: HeartIcon, badge: wishlist.length },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-plum-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <div className="grid grid-cols-4">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`relative flex flex-col items-center gap-1 py-2.5 text-[10.5px] font-bold transition ${
              isActive(link.href) ? "text-brand-700" : "text-plum-500"
            }`}
          >
            <link.icon className="size-5.5" />
            {link.label}
            {link.badge > 0 && (
              <span className="absolute right-[22%] top-1 grid size-4 place-items-center rounded-full bg-brand-500 text-[9px] text-white">
                {link.badge.toLocaleString("fa-IR")}
              </span>
            )}
          </Link>
        ))}

        <button
          type="button"
          onClick={openCart}
          className="relative flex flex-col items-center gap-1 py-2.5 text-[10.5px] font-bold text-plum-500 transition active:text-brand-700"
        >
          <CartIcon className="size-5.5" />
          سبد خرید
          {count > 0 && (
            <span className="absolute right-[22%] top-1 grid min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[9px] text-white">
              {count.toLocaleString("fa-IR")}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
