import { desc } from "drizzle-orm";
import { db } from "@/db";
import { goldRates } from "@/db/schema";
import { RateForm } from "@/components/admin-forms";
import { getRate } from "@/lib/data";
import { formatDateTime, formatToman, toFaDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminRatePage() {
  const rate = await getRate();

  let history: typeof goldRates.$inferSelect[] = [];
  try {
    history = await db.select().from(goldRates).orderBy(desc(goldRates.id)).limit(12);
  } catch (error) {
    console.error("rate history failed", error);
  }

  return (
    <>
      <div className="card p-5">
        <h1 className="text-lg font-black text-ink">مدیریت نرخ طلا</h1>
        <p className="mt-1 text-[12px] text-ink-soft/75">
          نرخ جاری: گرم ۱۸ عیار {formatToman(rate.gram18)} تومان — {formatDateTime(rate.updatedAt)}
        </p>
      </div>

      <RateForm
        gram18={rate.gram18}
        coin={rate.coin}
        changePercent={rate.changePercent}
        source={rate.source}
      />

      <div className="card overflow-hidden">
        <div className="border-b border-cream-dark bg-cream px-5 py-3">
          <h2 className="text-base font-black text-gold-800">تاریخچه‌ی نرخ‌ها</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead className="bg-white text-ink-soft">
              <tr>
                <th className="p-3 text-right">تاریخ</th>
                <th className="p-3 text-center">۱۸ عیار</th>
                <th className="p-3 text-center">۲۱ عیار</th>
                <th className="p-3 text-center">۲۴ عیار</th>
                <th className="p-3 text-center">مثقال</th>
                <th className="p-3 text-center">سکه</th>
                <th className="p-3 text-center">تغییر</th>
                <th className="p-3 text-center">منبع</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-dark">
              {history.map((row) => (
                <tr key={row.id} className="hover:bg-cream/50">
                  <td className="p-3">{formatDateTime(row.updatedAt)}</td>
                  <td className="p-3 text-center font-bold">{formatToman(row.gram18)}</td>
                  <td className="p-3 text-center">{formatToman(row.gram21)}</td>
                  <td className="p-3 text-center">{formatToman(row.gram24)}</td>
                  <td className="p-3 text-center">{formatToman(row.mesghal)}</td>
                  <td className="p-3 text-center">{formatToman(row.coin)}</td>
                  <td className="p-3 text-center">
                    <span
                      className={
                        Number(row.changePercent) >= 0 ? "text-emerald-700" : "text-rose-700"
                      }
                    >
                      {Number(row.changePercent) >= 0 ? "▲" : "▼"}{" "}
                      {toFaDigits(Math.abs(Number(row.changePercent)))}٪
                    </span>
                  </td>
                  <td className="p-3 text-center">{row.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
