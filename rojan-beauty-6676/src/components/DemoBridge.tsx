"use client";

import { useEffect } from "react";

import { IS_STATIC } from "@/lib/static";

/**
 * پل دمو برای نسخه‌ی استاتیک GitHub Pages.
 * در این حالت سروری وجود ندارد؛ درخواست‌های `/api/*` در مرورگر شبیه‌سازی می‌شوند
 * تا کد تخفیف، ثبت سفارش، دیدگاه، خبرنامه و فرم تماس بدون بک‌اند هم کار کنند.
 */
const DEMO_COUPONS: Record<string, { percent: number; maxDiscount: number }> = {
  ROJAN10: { percent: 10, maxDiscount: 300000 },
  GOLAB20: { percent: 20, maxDiscount: 800000 },
  FIRST15: { percent: 15, maxDiscount: 500000 },
};

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export function DemoBridge() {
  useEffect(() => {
    if (!IS_STATIC) return;
    const flag = window as Window & { __rojanDemoBridge?: boolean };
    if (flag.__rojanDemoBridge) return;
    flag.__rojanDemoBridge = true;

    const original = window.fetch.bind(window);

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      const path = url.replace(/^[a-z]+:\/\/[^/]+/i, "").replace(/^\/Wordpress-themes\/[^/]+/, "");
      if (!path.startsWith("/api/")) return original(input, init);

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
        const coupon = DEMO_COUPONS[code];
        return coupon
          ? json({ ok: true, coupon: { code, ...coupon } })
          : json({ ok: false, message: "این کد تخفیف معتبر نیست یا اعتبار آن به پایان رسیده است." });
      }

      if (path.startsWith("/api/orders")) {
        const code = `RJ-${Math.floor(100000 + Math.random() * 899999)}`;
        try {
          const key = "rojan-demo-orders";
          const prev: unknown = JSON.parse(window.localStorage.getItem(key) ?? "[]");
          const list = Array.isArray(prev) ? prev : [];
          list.unshift({ code, createdAt: new Date().toISOString() });
          window.localStorage.setItem(key, JSON.stringify(list.slice(0, 10)));
        } catch {
          /* ذخیره‌سازی مرورگر در دسترس نیست */
        }
        return json({ ok: true, code });
      }

      if (path.startsWith("/api/reviews")) {
        return json({ ok: true });
      }

      return json({ ok: true, demo: true });
    };

    return () => {
      window.fetch = original;
    };
  }, []);

  return null;
}
