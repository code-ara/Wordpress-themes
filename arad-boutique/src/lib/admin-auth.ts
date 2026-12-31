import { createHash } from "crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "arad_admin_session";

export function getAdminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME || "admin",
    password: process.env.ADMIN_PASSWORD || "admin123",
  };
}

export function adminSessionToken(): string {
  const { username, password } = getAdminCredentials();
  return createHash("sha256").update(`${username}:${password}:arad-boutique-session`).digest("hex");
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === adminSessionToken();
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }
}

/**
 * Cookie options that also work when the store is embedded in an iframe over HTTPS
 * (SameSite=None + Secure), while falling back to Lax on plain HTTP.
 */
export async function adminCookieOptions() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "";
  const isHttps = proto.split(",")[0].trim() === "https";
  return {
    httpOnly: true,
    path: "/",
    sameSite: isHttps ? ("none" as const) : ("lax" as const),
    secure: isHttps,
    partitioned: isHttps,
  };
}
