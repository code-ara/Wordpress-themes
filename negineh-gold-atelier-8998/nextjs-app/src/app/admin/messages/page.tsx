import { desc } from "drizzle-orm";
import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { getMessages } from "@/lib/data";
import { formatDateTime, toFaDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const messages = await getMessages(50);

  let emails: { id: number; email: string; createdAt: Date }[] = [];
  try {
    emails = await db
      .select()
      .from(subscribers)
      .orderBy(desc(subscribers.id))
      .limit(50);
  } catch (error) {
    console.error("subscribers failed", error);
  }

  return (
    <>
      <div className="card p-5">
        <h1 className="text-lg font-black text-ink">پیام‌ها و خبرنامه</h1>
        <p className="mt-1 text-[12px] text-ink-soft/75">
          {toFaDigits(messages.length)} پیام دریافتی — {toFaDigits(emails.length)} عضو خبرنامه
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="card overflow-hidden">
          <div className="border-b border-cream-dark bg-cream px-5 py-3">
            <h2 className="text-base font-black text-gold-800">صندوق پیام‌ها</h2>
          </div>
          {messages.length === 0 ? (
            <p className="p-8 text-center text-[13px] text-ink-soft/80">
              پیامی دریافت نشده است. از فرم «تماس با ما» پیام آزمایشی بفرستید.
            </p>
          ) : (
            <ul className="divide-y divide-cream-dark">
              {messages.map((message) => (
                <li key={message.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-black text-ink">
                      {message.name}
                      <span className="mr-2 text-[11px] font-normal text-ink-soft/70">
                        {message.subject}
                      </span>
                    </span>
                    <span className="text-[11px] text-ink-soft/60">
                      {formatDateTime(message.createdAt)}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3 text-[11px] text-ink-soft/75">
                    {message.phone ? <span dir="ltr">{message.phone}</span> : null}
                    {message.email ? <span dir="ltr">{message.email}</span> : null}
                  </div>
                  <p className="mt-2 text-[13px] leading-7 text-ink-soft">{message.body}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card overflow-hidden">
          <div className="border-b border-cream-dark bg-cream px-5 py-3">
            <h2 className="text-base font-black text-gold-800">اعضای خبرنامه</h2>
          </div>
          {emails.length === 0 ? (
            <p className="p-8 text-center text-[13px] text-ink-soft/80">عضوی ثبت نشده است.</p>
          ) : (
            <ul className="divide-y divide-cream-dark text-[12px]">
              {emails.map((row) => (
                <li key={row.id} className="flex items-center justify-between gap-2 p-3">
                  <span dir="ltr" className="font-bold">
                    {row.email}
                  </span>
                  <span className="text-[11px] text-ink-soft/60">
                    {formatDateTime(row.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
