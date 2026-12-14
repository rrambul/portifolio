"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { FiGithub, FiLinkedin, FiMail } from "react-icons/fi";
import type { IconType } from "react-icons";
import { siteConfig } from "@/config/site";
import { homeItem, navItems, navigateTo, type NavItem } from "@/lib/nav";
import { socialLinks, externalLinkProps, type SocialId } from "@/lib/social";
import { StatusDot } from "@/components/ui/Status";
import { columnFrame, focusRing, sectionWidth } from "@/lib/ui";

const SOCIAL_ICONS: Record<SocialId, IconType> = {
  github: FiGithub,
  linkedin: FiLinkedin,
  email: FiMail,
};

/**
 * The commit this build was made from, which Vercel provides at build time
 * (see next.config.ts). It replaced a hardcoded "v4.2.0": on a site whose
 * voice rests on real numbers, an invented version was the one fake one.
 * Local builds have no commit, so the line is simply absent there.
 */
const COMMIT = process.env.NEXT_PUBLIC_COMMIT_SHA;
const REPO = "https://github.com/rrambul/portifolio";

export function Footer() {
  const t = useTranslations("footer");
  const tNav = useTranslations("navigation");
  const locale = useLocale();
  const router = useRouter();
  const currentYear = new Date().getFullYear();

  // The same items, labels and behavior as the nav bar, so the two cannot
  // disagree about where "Projects" goes or what it is called. `navigateTo`
  // keeps the anchors working from a page with no sections, such as /learning.
  const goTo = (item: NavItem) => navigateTo(router, locale, item);

  // `columnFrame` + the text measure: the footer's left edge is the sections' edge.
  const column = `${columnFrame} ${sectionWidth.text}`;

  return (
    <footer className="footer-section relative z-10 border-t border-zinc-200 py-12 dark:border-white/10">
      <div className={`${column} flex flex-col gap-10`}>
        {/* Colophon */}
        <div className="max-w-sm">
          <button
            onClick={() => goTo(homeItem)}
            className={`flex items-center gap-1.5 rounded-sm font-accent-mono text-base font-semibold ${focusRing}`}
          >
            <span className="text-emerald-600 dark:text-emerald-400" aria-hidden="true">
              ❯
            </span>
            {siteConfig.host}
          </button>
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">{t("aboutText")}</p>
        </div>

        {/* Quick links + social */}
        <div className="flex gap-12">
          {/* A plain list, not a second <nav>: it repeats the header's links
              inside the footer landmark, and one nav keeps "the nav" unique. */}
          <div className="flex flex-col gap-1 font-accent-mono text-sm">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => goTo(item)}
                className={`rounded-sm py-1 text-left text-zinc-500 transition-colors hover:text-emerald-700 dark:text-zinc-400 dark:hover:text-emerald-400 ${focusRing}`}
              >
                {tNav(item.id)}
              </button>
            ))}
          </div>
          <div className="flex h-fit gap-2">
            {socialLinks.map(({ id, href, label }) => {
              const Icon = SOCIAL_ICONS[id];
              return (
                <a
                  key={id}
                  href={href}
                  aria-label={label}
                  {...externalLinkProps(href)}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 transition-colors hover:border-emerald-500/50 hover:text-emerald-600 dark:border-white/10 dark:text-zinc-400 dark:hover:text-emerald-400 ${focusRing}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom line: copyright, and the commit this page was built from. */}
      <div className={`${column} mt-10`}>
        <div className="flex flex-col gap-2 border-t border-zinc-200 pt-6 font-accent-mono text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:text-zinc-400">
          <span>
            &copy; {currentYear} {siteConfig.name}. {t("copyright")}
          </span>
          {COMMIT ? (
            <a
              href={`${REPO}/commit/${COMMIT}`}
              {...externalLinkProps(REPO)}
              className={`flex items-center gap-2 rounded-sm transition-colors hover:text-emerald-700 dark:hover:text-emerald-400 ${focusRing}`}
            >
              <StatusDot />
              {t("build", { commit: COMMIT })}
            </a>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
