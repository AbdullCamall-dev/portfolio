"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60 * 60 * 1000);
  window.addEventListener("focus", onChange);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("focus", onChange);
  };
}

export function CurrentYear() {
  const year = useSyncExternalStore(subscribe, () => String(new Date().getFullYear()), () => "");
  return <time dateTime={year || undefined}>{year}</time>;
}
