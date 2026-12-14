"use client";

import { ReactNode } from "react";
import { m } from "framer-motion";
import { fadeInUp } from "@/lib/animations";
import { measure } from "@/lib/ui";

interface SectionHeadingProps {
  /** Mono path-style label, rendered as "// {label}" — the section's namespace. */
  label: string;
  title: string;
  /** A node rather than a string so it can carry a link (the contact email). */
  subtitle?: ReactNode;
  /** Optional right-aligned mono meta, e.g. a count or filename. */
  meta?: ReactNode;
  /**
   * Heading level for the title. Defaults to "h2" (homepage sections sit under
   * the Hero's h1); standalone pages with no other h1 should pass "h1".
   */
  as?: "h1" | "h2";
}

/**
 * Shared section header in the site's "spec" language: a mono `// label`
 * eyebrow, a display title and an optional subtitle.
 *
 * The title is not the section's name: the eyebrow already says that, so a
 * title that repeated it ("// about" over "About Me") spent the biggest type in
 * the section on a label. Homepage sections pass a `headline` that says
 * something instead; `title` stays the plain name for the CV and the footer.
 *
 * There is deliberately no rule under this. Seven identical hairlines at seven
 * identical positions was the page's strongest "template" tell; the eyebrow and
 * the uneven vertical rhythm (see `sectionSpacing`) do the separating instead.
 * Rules are reserved for separating *items* within a section.
 */
export function SectionHeading({
  label,
  title,
  subtitle,
  meta,
  as: Heading = "h2",
}: SectionHeadingProps) {
  return (
    <m.div className="mb-10" variants={fadeInUp}>
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-accent-mono text-sm text-emerald-700 dark:text-emerald-400">
          {"// "}
          {label}
        </span>
        {meta ? (
          <span className="shrink-0 font-accent-mono text-xs text-zinc-500 dark:text-zinc-400">
            {meta}
          </span>
        ) : null}
      </div>
      <Heading className="mt-3 text-3xl font-bold tracking-[-0.03em] text-balance md:text-4xl">
        {title}
      </Heading>
      {subtitle ? (
        <p className={`mt-3 text-base text-zinc-600 dark:text-zinc-400 ${measure}`}>
          {subtitle}
        </p>
      ) : null}
    </m.div>
  );
}
