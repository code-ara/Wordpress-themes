import { ADMIN_COOKIE, adminToken } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { password } = (await request.json().catch(() => ({}))) as { password?: string };
  const secret = process.env.ADMIN_PASSWORD ?? "barqam1404";

  if ((password ?? "") !== secret) {
    return Response.json(
      { ok: false, error: "رمز عبور اشتباه است" },
      { status: 401 },
    );
  }

  const res = Response.json({ ok: true });
  res.headers.set(
    "Set-Cookie",
    `${ADMIN_COOKIE}=${adminToken()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800`,
  );
  return res;
}
