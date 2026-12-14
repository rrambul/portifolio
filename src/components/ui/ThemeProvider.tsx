"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { ReactNode, useEffect } from "react";
import { THEME_COLORS } from "@/lib/ui";

/**
 * Keeps `<meta name="theme-color">` on the theme the page is actually in. The
 * site defaults to dark and ignores the OS setting, so a media-query theme
 * color painted a light browser bar over a dark page on a light-mode phone.
 */
function ThemeColorSync() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const color = resolvedTheme === "light" ? THEME_COLORS.light : THEME_COLORS.dark;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
  }, [resolvedTheme]);

  return null;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <ThemeColorSync />
      {children}
    </NextThemesProvider>
  );
}
