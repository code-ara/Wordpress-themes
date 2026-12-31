import type { CSSProperties } from "react";

const paths = {
  "arrow-left": "M19 12H5m6-6-6 6 6 6",
  "arrow-right": "M5 12h14m-6-6 6 6-6 6",
  "arrow-up-left": "M18 18 6 6m0 10V6h10",
  "chevron-down": "m6 9 6 6 6-6",
  "chevron-left": "m15 6-6 6 6 6",
  x: "m6 6 12 12M6 18 18 6",
  search: "m21 21-4.5-4.5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z",
  heart: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
  bag: "M5 7h14l1 14H4L5 7Zm3 0V5a4 4 0 0 1 8 0v2M8 11v.01M16 11v.01",
  user: "M20 21v-2a7 7 0 0 0-14 0v2M17 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  menu: "M4 6h16M4 12h16M4 18h16",
  truck: "M1 4h14v13H1V4Zm14 5h4l3 4v4h-7M5 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm13 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  rotate: "M3 11a9 9 0 1 1 2.6 7M3 4v7h7",
  shield: "M12 22s9-4.5 9-12V4l-9-3-9 3v6c0 7.5 9 12 9 12Zm-4-11 3 3 5-6",
  sparkles: "m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3ZM21 2v4m-2-2h4",
  check: "m5 12 4 4L19 6",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  leaf: "M20 3c-10-1-17 2-17 9a8 8 0 0 0 8 8c7 0 10-7 9-17ZM3 21l12-12M8 16l-1-5m6 0 5 1",
  instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm9 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1.5-5.5h.01",
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 20 20 0 0 1-8.6-3.1 20 20 0 0 1-6-6A20 20 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z",
  mail: "M3 4h18v16H3V4Zm0 1 9 8 9-8",
  location: "M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 0 1 18 0Zm-6 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  package: "m12 2 10 5v10l-10 5-10-5V7l10-5Zm0 20V12m10-5-10 5L2 7m5-2 10 5",
  ruler: "m16 2 6 6L8 22l-6-6L16 2Zm-3 3 3 3m-6 0 2 2m-5 1 3 3m-6 0 2 2",
  star: "m12 2 3.1 6.3 7 .9-5.1 4.9 1.2 6.9-6.2-3.3-6.2 3.3 1.2-6.9L1.9 9.2l7-.9L12 2Z",
  loader: "M21 12a9 9 0 1 1-9-9",
  filter: "M4 7h16M7 12h10M10 17h4",
  "credit-card": "M2 4h20v16H2V4Zm0 5h20M6 15h4",
  globe: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z",
  send: "m22 2-7 20-4-9L2 9l20-7Zm0 0L11 13",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 22, className = "", style }: { name: IconName; size?: number; className?: string; style?: CSSProperties }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} style={style} aria-hidden="true"><path d={paths[name]} /></svg>;
}
