import { createHash } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "barqam_admin";

export function adminToken() {
  const secret = process.env.ADMIN_PASSWORD ?? "barqam1404";
  return createHash("sha256").update(secret).digest("hex");
}

export async function isAdmin() {
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === adminToken();
}

export function requireAdmin() {
  return isAdmin();
}
