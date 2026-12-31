"use client";

import { useState } from "react";
import { IconCheck, IconCopy } from "@/components/icons";

export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // clipboard unavailable
        }
      }}
      className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-gold-500/60 bg-cream-100 px-5 py-2.5 font-mono text-lg font-bold tracking-widest text-ink-900 transition-colors hover:border-gold-500"
      dir="ltr"
      aria-label="کپی کد سفارش"
    >
      {code}
      {copied ? (
        <IconCheck className="h-4.5 w-4.5 text-emerald-600" />
      ) : (
        <IconCopy className="h-4.5 w-4.5 text-ink-400" />
      )}
    </button>
  );
}