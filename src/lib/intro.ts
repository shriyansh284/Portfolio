"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny global signal: has the intro (loader) finished?
 * The hero waits for it so its entrance plays as the loader lifts.
 */
let done = false;
const listeners = new Set<() => void>();

export function markIntroDone() {
  if (done) return;
  done = true;
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useIntroDone() {
  return useSyncExternalStore(
    subscribe,
    () => done,
    () => false,
  );
}

export const LOADER_SESSION_KEY = "sb-intro-seen";

/** Runs before first paint: skips the loader on repeat visits within a session. */
export const loaderBootScript = `try{if(sessionStorage.getItem("${LOADER_SESSION_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("no-loader")}}catch(e){}`;
