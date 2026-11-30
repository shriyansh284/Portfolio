"use client";

import { useSyncExternalStore } from "react";
import { THEME_COLORS, THEME_KEY } from "./theme-script";

export type Theme = "dark" | "light";

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

/**
 * The active theme. "dark" on the server and during hydration (the HTML is the same for
 * everyone), then the real value, so nothing mismatches when a visitor uses the light theme.
 */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, readTheme, () => "dark");
}

/** Keeps the browser's address-bar colour in step with the page. */
export function syncThemeColor(theme: Theme) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
}

export function setTheme(theme: Theme) {
  const html = document.documentElement;
  // Colours cross-fade briefly while switching (skipped for reduced motion in CSS).
  html.classList.add("theme-switching");
  window.setTimeout(() => html.classList.remove("theme-switching"), 450);
  if (theme === "light") html.dataset.theme = "light";
  else delete html.dataset.theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage may be unavailable (private mode): the choice lasts for this page only */
  }
  syncThemeColor(theme);
}
