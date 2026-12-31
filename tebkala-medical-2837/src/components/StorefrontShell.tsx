"use client";

import React from "react";
import { usePathname } from "next/navigation";
import StoreHeader from "./StoreHeader";
import StoreFooter from "./StoreFooter";
import CartDrawer from "./CartDrawer";

export default function StorefrontShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <StoreHeader />
      <main className="flex-1">{children}</main>
      <StoreFooter />
      <CartDrawer />
    </div>
  );
}
