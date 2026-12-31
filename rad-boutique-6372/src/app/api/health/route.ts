import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`select 1`);
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }

  // Best effort: make sure tables and the starter catalogue exist before the
  // first visitor arrives. Health itself only reports database connectivity.
  try {
    await ensureSeeded();
  } catch (error) {
    console.error("catalogue warm-up failed", error);
  }

  return Response.json({ ok: true });
}
