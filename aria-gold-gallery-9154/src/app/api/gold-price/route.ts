import { NextResponse } from "next/server";

// شبیه‌سازی قیمت لحظه‌ای طلا با حرکت تصادفی حول قیمت پایه
const BASE = {
  gold18: 7850000,
  gold24: 10466000,
  coin: 93500000,
  halfCoin: 47200000,
  dollar: 912000,
  ounce: 2650,
};

function walk(base: number, volatility: number) {
  const drift = (Math.random() - 0.5) * 2 * volatility;
  return Math.round(base + drift);
}

export async function GET() {
  const data = {
    gold18: walk(BASE.gold18, 45000),
    gold24: walk(BASE.gold24, 60000),
    coin: walk(BASE.coin, 600000),
    halfCoin: walk(BASE.halfCoin, 350000),
    dollar: walk(BASE.dollar, 6000),
    ounce: Math.round((BASE.ounce + (Math.random() - 0.5) * 30) * 100) / 100,
    updatedAt: new Date().toISOString(),
  };
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}
