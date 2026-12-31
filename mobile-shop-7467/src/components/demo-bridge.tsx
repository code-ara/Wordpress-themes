"use client";

import { useEffect } from "react";

import { IS_STATIC } from "@/lib/static";

/**
 * پل دمو برای نسخه‌ی استاتیک GitHub Pages.
 *
 * در حالت استاتیک سروری وجود ندارد؛ این کامپوننت فقط در همان حالت
 * درخواست‌های `/api/*` را در مرورگر شبیه‌سازی می‌کند تا سبد خرید،
 * کد تخفیف، ثبت سفارش و دیدگاه‌ها بدون بک‌اند هم کار کنند.
 */
const DEMO_COUPONS: Record<string, number> = {
  WELCOME10: 10,
  NOWRUZ15: 15,
};

type OrderRecord = {
  code: string;
  createdAt: string;
  total: number;
  itemCount: number;
};

const STORAGE_KEY = "mobile-shop-demo-orders";

function readOrders(): OrderRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

function writeOrder(order: OrderRecord) {
  try {
    const orders = readOrders();
    orders.unshift(order);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders.slice(0, 10)));
  } catch {
    /* ذخیره‌سازی مرورگر در دسترس نیست */
  }
}

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export function DemoBridge() {
  useEffect(() => {
    if (!IS_STATIC) return;
    const flag = window as Window & { __mobileShopDemoBridge?: boolean };
    if (flag.__mobileShopDemoBridge) return;
    flag.__mobileShopDemoBridge = true;

    const original = window.fetch.bind(window);

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      const path = url.replace(/^[a-z]+:\/\/[^/]+/i, "").replace(/^\/Wordpress-themes\/[^/]+/, "");
      if (!path.startsWith("/api/")) return original(input, init);

      const method = (init?.method ?? "GET").toUpperCase();
      let body: Record<string, unknown> = {};
      if (typeof init?.body === "string") {
        try {
          body = JSON.parse(init.body) as Record<string, unknown>;
        } catch {
          body = {};
        }
      }

      if (path.startsWith("/api/coupons")) {
        const code = String(body.code ?? "").trim().toUpperCase();
        const percent = DEMO_COUPONS[code];
        return percent
          ? json({ ok: true, coupon: { code, percent } })
          : json({ ok: false, error: "این کد تخفیف در نسخه‌ی دمو فعال نیست. WELCOME10 را امتحان کنید." });
      }

      if (path.startsWith("/api/orders") && method === "POST") {
        const code = `DEMO-${Math.floor(10000 + Math.random() * 89999)}`;
        const items = Array.isArray(body.items) ? (body.items as unknown[]) : [];
        writeOrder({
          code,
          createdAt: new Date().toISOString(),
          total: Number(body.total ?? 0),
          itemCount: items.length,
        });
        return json({ ok: true, code });
      }

      if (path.startsWith("/api/reviews")) {
        return json({ ok: true, message: "دیدگاه شما در نسخه‌ی دمو ثبت شد." });
      }

      return json({ ok: true, demo: true });
    };

    return () => {
      window.fetch = original;
    };
  }, []);

  return null;
}
