"use client";

import { useSyncExternalStore } from "react";

let currentTime = Date.now();
let timer: number | null = null;
const listeners = new Set<() => void>();

function tick() {
  currentTime = Date.now();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (timer === null) {
    timer = window.setInterval(tick, 30_000);
  }

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0 && timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };
}

function getSnapshot(): number {
  return currentTime;
}

function getServerSnapshot(): null {
  return null;
}

export function useNow(): Date | null {
  const timestamp = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return timestamp === null ? null : new Date(timestamp);
}
