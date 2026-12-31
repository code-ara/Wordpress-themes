"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2200);
        } catch {}
      }}
      className="inline-flex items-center gap-1.5 border border-ink bg-paper px-3 py-1.5 text-[11px] font-bold text-ink hover:bg-ink hover:text-paper"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "کپی شد!" : "کپی"}
    </button>
  );
}
