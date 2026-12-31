import { seedDatabase } from "@/db/seed";
import { isAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST() {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const result = await seedDatabase({ force: true });
  return Response.json({ ok: true, ...result });
}
