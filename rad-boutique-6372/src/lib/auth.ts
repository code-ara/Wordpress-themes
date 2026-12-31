import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "rad_admin";
const MAX_AGE_SECONDS = 60 * 60 * 12;

/** Used only when ADMIN_PASSWORD is not configured. */
const FALLBACK_PASSWORD = "rad-admin-1405";

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || FALLBACK_PASSWORD;
}

export function usingFallbackPassword(): boolean {
  return !process.env.ADMIN_PASSWORD?.trim();
}

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET?.trim() || `rad-session::${adminPassword()}`;
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function verifyPassword(input: string): boolean {
  return safeEqual(sign(`pw:${input}`), sign(`pw:${adminPassword()}`));
}

async function cookieOptions(maxAge: number) {
  const h = await headers();
  const https = (h.get("x-forwarded-proto") ?? "").split(",")[0].trim() === "https";
  // Over HTTPS the panel may be shown inside an embedded preview, so the cookie
  // has to be usable in a partitioned third-party context.
  return https
    ? ({ httpOnly: true, secure: true, sameSite: "none", partitioned: true, path: "/", maxAge } as const)
    : ({ httpOnly: true, sameSite: "lax", path: "/", maxAge } as const);
}

export async function createAdminSession(): Promise<void> {
  const expires = Date.now() + MAX_AGE_SECONDS * 1000;
  const value = `${expires}.${sign(`session:${expires}`)}`;
  (await cookies()).set(COOKIE_NAME, value, await cookieOptions(MAX_AGE_SECONDS));
}

export async function destroyAdminSession(): Promise<void> {
  (await cookies()).set(COOKIE_NAME, "", await cookieOptions(0));
}

export async function isAdmin(): Promise<boolean> {
  const raw = (await cookies()).get(COOKIE_NAME)?.value;
  if (!raw) return false;
  const [expires, signature] = raw.split(".");
  if (!expires || !signature) return false;
  if (!safeEqual(signature, sign(`session:${expires}`))) return false;
  return Number(expires) > Date.now();
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
