import { cookies } from "next/headers";
import crypto from "crypto";

const CART_COOKIE = "tebkala_session";
const ADMIN_COOKIE = "tebkala_wp_admin";
const SECRET =
  process.env.ADMIN_SESSION_SECRET || "tebkala-medical-wp-secret-key-1404";

export async function getOrCreateCartSession(): Promise<{
  sessionId: string;
  isNew: boolean;
}> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(CART_COOKIE)?.value;
  if (existing && existing.length >= 16) {
    return { sessionId: existing, isNew: false };
  }
  const sessionId = crypto.randomBytes(16).toString("hex");
  return { sessionId, isNew: true };
}

export function cartCookieOptions() {
  return {
    name: CART_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  };
}

function signAdminToken(username: string): string {
  const payload = `${username}:${Date.now()}`;
  const sig = crypto
    .createHmac("sha256", SECRET)
    .update(payload)
    .digest("hex");
  return Buffer.from(`${payload}:${sig}`).toString("base64url");
}

function verifyAdminToken(token: string): boolean {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split(":");
    if (parts.length !== 3) return false;
    const [username, ts, sig] = parts;
    const expected = crypto
      .createHmac("sha256", SECRET)
      .update(`${username}:${ts}`)
      .digest("hex");
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  return verifyAdminToken(token);
}

export function createAdminCookie(username: string) {
  return {
    name: ADMIN_COOKIE,
    value: signAdminToken(username),
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 12,
  };
}

export function clearAdminCookie() {
  return {
    name: ADMIN_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}
