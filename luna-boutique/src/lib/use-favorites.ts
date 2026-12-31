"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const KEY = "luna-favorites";
const EVENT = "luna-favorites-change";
let memorySnapshot = "[]";

function getSnapshot() {
  try { return window.localStorage.getItem(KEY) || memorySnapshot; } catch { return memorySnapshot; }
}

function getServerSnapshot() { return "[]"; }

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener(EVENT, callback); };
}

function parseSnapshot(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch { return []; }
}

export function useFavorites() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const favorites = useMemo(() => parseSnapshot(snapshot), [snapshot]);
  const setFavorites = useCallback((update: string[] | ((previous: string[]) => string[])) => {
    const previous = parseSnapshot(getSnapshot());
    const next = typeof update === "function" ? update(previous) : update;
    memorySnapshot = JSON.stringify(next);
    try { window.localStorage.setItem(KEY, memorySnapshot); } catch { /* Use the in-memory store when browser storage is unavailable. */ }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [favorites, setFavorites] as const;
}
