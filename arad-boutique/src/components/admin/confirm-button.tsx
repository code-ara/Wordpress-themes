"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Two-step destructive action button (first click arms, second click submits).
 * Avoids window.confirm(), which is silently blocked inside sandboxed iframes.
 */
export function ConfirmButton({
  message,
  className,
  children,
}: {
  message: string;
  className?: string;
  children: ReactNode;
}) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const t = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(t);
  }, [armed]);

  return (
    <button
      type="submit"
      title={message}
      aria-label={armed ? `${message} برای تأیید دوباره کلیک کنید.` : undefined}
      className={className}
      onClick={(e) => {
        if (!armed) {
          e.preventDefault();
          setArmed(true);
        }
      }}
    >
      {armed ? <span className="font-bold">مطمئنید؟ دوباره کلیک کنید</span> : children}
    </button>
  );
}
