import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "mobileshop_admin";
const SECRET = process.env.ADMIN_SECRET ?? "mobileshop-admin-secret";

export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "admin123";
}

export function buildToken(password: string): string {
  return crypto.createHmac("sha256", SECRET).update(password).digest("hex");
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value === buildToken(adminPassword());
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

export const ADMIN_COOKIE = COOKIE_NAME;
