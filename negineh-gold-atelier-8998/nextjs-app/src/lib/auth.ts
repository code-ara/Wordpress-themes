import { cookies } from "next/headers";

const COOKIE_NAME = "negin_admin";

export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "negin1404";

export async function isAdmin() {
  const store = await cookies();
  return store.get(COOKIE_NAME)?.value === "granted";
}

export async function login(password: string) {
  if (password !== ADMIN_PASSWORD) return false;
  const store = await cookies();
  store.set(COOKIE_NAME, "granted", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return true;
}

export async function logout() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
