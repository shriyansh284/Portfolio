"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { setTheme, syncThemeColor, useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Switches between the dark and light themes. The choice is remembered on this device. */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";

  useEffect(() => {
    syncThemeColor(theme);
  }, [theme]);

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-strong bg-tint/[0.03] text-fg transition-colors hover:border-tint/25 hover:bg-tint/[0.07]",
        className,
      )}
    >
      {theme === "dark" ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
    </button>
  );
}
