import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminPassword, buildToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let payload: { password?: string };
  try {
    payload = (await request.json()) as { password?: string };
  } catch {
    return Response.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  if ((payload.password ?? "") !== adminPassword()) {
    return Response.json({ ok: false, error: "رمز عبور نادرست است." }, { status: 401 });
  }

  const store = await cookies();
  store.set(ADMIN_COOKIE, buildToken(adminPassword()), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return Response.json({ ok: true });
}
