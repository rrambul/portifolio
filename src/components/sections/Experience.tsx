"use client";

import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { m } from "framer-motion";
import { experiences as experienceData, type ExperienceData } from "@/data/experiences";
import { staggerContainer, fadeInUp } from "@/lib/animations";
import { formatPeriod, formatPlace } from "@/lib/period";
import { focusRing, measure } from "@/lib/ui";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Section } from "@/components/ui/Section";
import { LiveStatus } from "@/components/ui/Status";
import { InlineList } from "@/components/ui/InlineList";

/**
 * Release notes shown per role before the rest folds away. Twenty-six bullets
 * of equal weight ran to six phone screens; the first ones in each role's
 * copy are its strongest, so the order of `responsibilities` is the ranking.
 */
const VISIBLE_NOTES = 3;

export function Experience() {
  const t = useTranslations("experience");

  return (
    /* The one section that breaks the reading column. It is the strongest
       content on the page and it was shaped exactly like everything else; a
       dated rail beside the notes is also simply the right layout for a
       changelog. Collapses to a single column below `md`. */
    <Section id="experience" width="wide" spacing="normal">
      <m.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        variants={staggerContainer}
      >
        <SectionHeading
          label="experience"
          title={t("headline")}
          meta={t("releases", { count: experienceData.length })}
        />

        {/* Roles as a changelog: each is a release, newest first. */}
        <ol className="space-y-14">
          {experienceData.map((exp) => (
            <Role key={exp.id} exp={exp} />
          ))}
        </ol>
      </m.div>
    </Section>
  );
}

function Role({ exp }: { exp: ExperienceData }) {
  const t = useTranslations("experience");
  const locale = useLocale();
  const [expanded, setExpanded] = useState(false);
  const listId = useId();

  const copy = `companies.${exp.id}`;
  const notes = t.raw(`${copy}.responsibilities`) as string[];
  const skills = t.raw(`${copy}.skills`) as string[];
  const hidden = notes.length - VISIBLE_NOTES;
  const shown = expanded || hidden <= 0 ? notes : notes.slice(0, VISIBLE_NOTES);

  return (
    <m.li variants={fadeInUp} className="grid gap-x-10 gap-y-3 md:grid-cols-[12rem_1fr]">
      {/* Dated rail */}
      <div className="md:pt-1">
        <p className="font-accent-mono text-xs text-zinc-500 dark:text-zinc-400">
          {formatPeriod(exp.period, locale, t("present"))}
        </p>
        <p className="mt-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          {exp.company}
        </p>
        {/* Place and work mode on their own lines, so the narrow rail breaks
            between them rather than inside either. */}
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          {formatPlace(exp.place, locale)}
        </p>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          {t(`modes.${exp.mode}`)}
        </p>
        {exp.current && <LiveStatus className="mt-2">{t("current")}</LiveStatus>}
      </div>

      {/* Release notes */}
      <div>
        <h3 className="text-lg font-semibold">{t(`${copy}.title`)}</h3>
        <p className={`mt-1.5 text-zinc-700 dark:text-zinc-300 ${measure}`}>
          {t(`${copy}.summary`)}
        </p>

        <ul id={listId} className="mt-3 space-y-1.5">
          {shown.map((note, idx) => (
            <li
              key={`${idx}-${note}`}
              className={`flex gap-2.5 text-zinc-600 dark:text-zinc-400 ${measure}`}
            >
              <span
                className="select-none font-accent-mono text-emerald-700 dark:text-emerald-400"
                aria-hidden="true"
              >
                +
              </span>
              <span>{note}</span>
            </li>
          ))}
        </ul>

        {hidden > 0 ? (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={listId}
            onClick={() => setExpanded((open) => !open)}
            className={`mt-2 rounded-sm py-1.5 font-accent-mono text-xs text-zinc-500 transition-colors hover:text-emerald-700 dark:text-zinc-400 dark:hover:text-emerald-400 ${focusRing}`}
          >
            {expanded ? t("showLess") : t("showMore", { count: hidden })}
          </button>
        ) : null}

        {/* Stack */}
        <InlineList
          items={skills}
          className="mt-3 font-accent-mono text-xs text-zinc-500 dark:text-zinc-400"
        />
      </div>
    </m.li>
  );
}
