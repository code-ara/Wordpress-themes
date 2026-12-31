import { NextRequest, NextResponse } from "next/server";
import {
  clearAdminCookie,
  createAdminCookie,
  isAdminAuthenticated,
} from "@/lib/session";

export const dynamic = "force-dynamic";

const ADMIN_USER = process.env.WP_ADMIN_USER || "admin";
const ADMIN_PASS = process.env.WP_ADMIN_PASS || "tebkala1404";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "").trim();

    if (username !== ADMIN_USER || password !== ADMIN_PASS) {
      return NextResponse.json(
        { error: "نام کاربری یا رمز عبور مدیریت اشتباه است" },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ authenticated: true, username });
    res.cookies.set(createAdminCookie(username));
    return res;
  } catch {
    return NextResponse.json({ error: "درخواست نامعتبر" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(clearAdminCookie());
  return res;
}
