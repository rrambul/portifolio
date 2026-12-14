"use client";

import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { FiSun, FiMoon } from "react-icons/fi";
import { focusRing } from "@/lib/ui";

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const t = useTranslations("theme");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // The theme is unknown until mount. A same-size placeholder keeps the
  // header controls from shifting when the real button arrives.
  if (!mounted) {
    return <span className="inline-block h-9 w-9" aria-hidden="true" />;
  }

  const isDark = theme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      // Named for what it does, not for a state: "Dark" read as the current theme.
      aria-label={isDark ? t("switchToLight") : t("switchToDark")}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 text-zinc-600 transition-colors hover:border-emerald-500/50 hover:text-emerald-600 dark:border-white/10 dark:text-zinc-400 dark:hover:text-emerald-400 ${focusRing}`}
    >
      {isDark ? (
        <FiSun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <FiMoon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
