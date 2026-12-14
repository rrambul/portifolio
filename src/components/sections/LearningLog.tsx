"use client";

import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { m } from "framer-motion";
import {
  FiArrowUpRight,
  FiFileText,
  FiPlayCircle,
  FiMic,
  FiBookOpen,
  FiAward,
  FiHeadphones,
  FiFile,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { education, type EducationEntry } from "@/data/education";
import {
  getInProgress,
  getLearningByMonth,
  getUndated,
  type LearningEntry,
  type LearningType,
} from "@/data/learning";
import { localeTag } from "@/i18n/config";
import { staggerContainer, fadeInUp } from "@/lib/animations";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Section } from "@/components/ui/Section";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { LiveStatus } from "@/components/ui/Status";
import { ForgeProgress } from "@/components/sections/ForgeProgress";
import { focusRing } from "@/lib/ui";
import { formatPeriod } from "@/lib/period";

const TYPE_ICONS: Record<LearningType, IconType> = {
  article: FiFileText,
  video: FiPlayCircle,
  talk: FiMic,
  book: FiBookOpen,
  course: FiAward,
  podcast: FiHeadphones,
  paper: FiFile,
};

/**
 * Every entry row is the same grid: day, type, title, link arrow. Fixed
 * columns, so every title starts on one left edge whatever the type label's
 * length or whether the entry has a date; an empty day cell still holds its
 * column. A flex row let the titles start at four different places.
 */
const ENTRY_ROW =
  "grid grid-cols-[1.5rem_5.5rem_minmax(0,1fr)_auto] items-baseline gap-x-3 py-3";
const META = "font-accent-mono text-xs text-zinc-500 dark:text-zinc-400";

/** Localized "Month Year" label for a "YYYY-MM" group key, e.g. "June 2026". */
function monthLabel(key: string, locale: string): string {
  const [year, month] = key.split("-").map(Number);
  return new Intl.DateTimeFormat(localeTag(locale), {
    month: "long",
    year: "numeric",
  }).format(new Date(year!, month! - 1, 1));
}

/** One titled group of the log: a mono eyebrow over a hairline-separated list. */
function LogGroup({
  label,
  tone = "muted",
  className = "",
  children,
}: {
  label: string;
  tone?: "muted" | "accent";
  className?: string;
  children: ReactNode;
}) {
  return (
    <m.div variants={fadeInUp} className={className}>
      <Eyebrow as="h2" tone={tone} className="mb-2">
        {label}
      </Eyebrow>
      <ul className="divide-y divide-zinc-200 dark:divide-white/10">{children}</ul>
    </m.div>
  );
}

/** A degree as a single line: period, degree and school, and the live marker if still running. */
function EducationRow({
  entry,
  degree,
  inProgress,
  period,
}: {
  entry: EducationEntry;
  degree: string;
  inProgress: string;
  /** Already formatted for the locale, or undefined when the entry has none. */
  period?: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-3">
      {period ? <span className={`shrink-0 ${META}`}>{period}</span> : null}
      <span className="flex-1 text-zinc-700 dark:text-zinc-300">
        {degree}
        {/* Under the degree on a phone, so "Full Cycle" never splits across lines. */}
        <span className="block font-accent-mono text-xs text-zinc-500 sm:ml-2 sm:inline dark:text-zinc-400">
          {entry.institution}
        </span>
      </span>
      {entry.status === "in-progress" && (
        <LiveStatus className="self-center">{inProgress}</LiveStatus>
      )}
    </div>
  );
}

/**
 * One row of the log. Entries with a canonical link render as an external
 * anchor; the rest (most books) render as plain text rather than a dead link.
 */
function LearningRow({ entry, label }: { entry: LearningEntry; label: string }) {
  const Icon = TYPE_ICONS[entry.type];

  const body = (
    <>
      {/* The month is the group heading, so a row only needs its day. */}
      {entry.date ? (
        <time dateTime={entry.date} className={`${META} tabular-nums`}>
          {entry.date.slice(8, 10)}
        </time>
      ) : (
        <span aria-hidden="true" />
      )}
      {/* Plain mono text in its own column: the bordered 10px chip was both
          below the legibility floor and the one box in a page without boxes. */}
      <span className={`inline-flex items-center gap-1.5 ${META}`}>
        <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
        {label}
      </span>
      <span className="text-zinc-700 transition-colors group-hover:text-emerald-700 dark:text-zinc-300 dark:group-hover:text-emerald-400">
        {entry.title}
        {entry.source ? (
          <span className="ml-2 font-accent-mono text-xs text-zinc-500 dark:text-zinc-400">
            {entry.source}
          </span>
        ) : null}
      </span>
      {entry.url ? (
        <FiArrowUpRight
          className="mt-0.5 h-4 w-4 shrink-0 self-center text-zinc-400 transition-colors group-hover:text-emerald-700 dark:text-zinc-500 dark:group-hover:text-emerald-400"
          aria-hidden="true"
        />
      ) : (
        <span aria-hidden="true" />
      )}
    </>
  );

  if (!entry.url) return <div className={ENTRY_ROW}>{body}</div>;

  return (
    <a
      href={entry.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`group rounded-sm transition-colors ${ENTRY_ROW} ${focusRing}`}
    >
      {body}
    </a>
  );
}

export function LearningLog() {
  const t = useTranslations("learning");
  const tEducation = useTranslations("education");
  const tExperience = useTranslations("experience");
  const locale = useLocale();

  const inProgress = getInProgress();
  const undated = getUndated();
  const months = getLearningByMonth();

  const dated = months.reduce((sum, group) => sum + group.entries.length, 0);
  const total = inProgress.length + undated.length + dated;

  const rows = (entries: LearningEntry[]) =>
    entries.map((entry) => (
      <li key={entry.url ?? entry.title}>
        <LearningRow entry={entry} label={t(`types.${entry.type}`)} />
      </li>
    ));

  return (
    <Section id="learning" spacing="normal">
      <m.div initial="hidden" animate="show" variants={staggerContainer}>
        <SectionHeading
          label="learning"
          title={t("title")}
          subtitle={t("subtitle")}
          meta={t("count", { count: total })}
          as="h1"
        />

        {/* Formal study first, then the curriculum I set myself, then what I
            read. The degrees are not log entries, so they stay out of the
            count in the heading. */}
        {education.length > 0 && (
          <LogGroup label={tEducation("title")} className="mb-10">
            {education.map((entry) => (
              <li key={entry.id}>
                <EducationRow
                  entry={entry}
                  degree={tEducation(`entries.${entry.id}.degree`)}
                  inProgress={tEducation("inProgress")}
                  period={
                    entry.period
                      ? formatPeriod(entry.period, locale, tExperience("present"))
                      : undefined
                  }
                />
              </li>
            ))}
          </LogGroup>
        )}

        <div className="mb-10">
          <ForgeProgress />
        </div>

        {total === 0 ? (
          <p className="font-accent-mono text-sm text-zinc-500 dark:text-zinc-400">
            {t("empty")}
          </p>
        ) : (
          <div className="space-y-10">
            {inProgress.length > 0 && (
              <LogGroup label={t("reading")} tone="accent">
                {rows(inProgress)}
              </LogGroup>
            )}

            {months.map((month) => (
              <LogGroup key={month.key} label={monthLabel(month.key, locale)}>
                {rows(month.entries)}
              </LogGroup>
            ))}

            {/* Last: undated means read a while ago, and putting it above the
                newest month buried what is recent. */}
            {undated.length > 0 && (
              <LogGroup label={t("undated")}>{rows(undated)}</LogGroup>
            )}
          </div>
        )}
      </m.div>
    </Section>
  );
}
