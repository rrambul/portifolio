"use client";

import { useLocale, useTranslations } from "next-intl";
import { m } from "framer-motion";
import { forge } from "@/data/mindforge";
import { currentModule } from "@/lib/forge";
import { fadeInUp } from "@/lib/animations";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { localeTag } from "@/i18n/config";

/**
 * Curriculum progress, from Mindforge: the app I am building to turn a topic
 * into a curriculum and teach it lesson by lesson.
 *
 * The numbers are a snapshot committed by an export script, not a live read, so
 * the page is honest about its date rather than pretending to be a feed. Two
 * rules come with them from the app and are worth keeping here: a fraction is
 * shown as a fraction and never as a percentage or a bar, and a module with no
 * plan has no number rather than a zero.
 */
/** The export date in the visitor's language: "September 13, 2026", "13 de setembro de 2026". */
function snapshotLabel(iso: string, locale: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(localeTag(locale), { dateStyle: "long" }).format(
    new Date(year!, month! - 1, day!)
  );
}

export function ForgeProgress() {
  const t = useTranslations("learning.forge");
  const locale = useLocale();

  if (forge.missions.length === 0) return null;

  return (
    <m.div variants={fadeInUp}>
      {/* Muted, not accent: the numbers are a dated snapshot, and an accent
          label over an old export read as live and stalled. */}
      <Eyebrow as="h2" className="mb-2">
        {t("label")}
      </Eyebrow>

      {/* Topic and module names come from Mindforge in English, so they carry
          lang="en": screen readers switch voice instead of reading English
          with Portuguese phonetics. The labels around them are translated. */}
      <ul className="divide-y divide-zinc-200 dark:divide-white/10">
        {forge.missions.map((mission) => {
          const current = currentModule(mission);

          return (
            <li key={mission.topic} className="py-3">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span lang="en" className="flex-1 text-zinc-700 dark:text-zinc-300">
                  {mission.topic}
                </span>
                <span className="shrink-0 font-accent-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {mission.completed}/{mission.total} {t("lessons")}
                </span>
              </div>

              {current ? (
                <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-accent-mono text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="flex-1">
                    {t("module", { index: current.index, count: current.count })}
                    {" · "}
                    <span lang="en">{current.name}</span>
                  </span>
                  <span className="shrink-0">
                    {current.completed}/{current.total}
                  </span>
                </div>
              ) : (
                <p className="mt-1 font-accent-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {t("finished")}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      <p className="mt-2 font-accent-mono text-xs text-zinc-500 dark:text-zinc-400">
        {t.rich("snapshot", {
          when: snapshotLabel(forge.snapshotAt, locale),
          date: (chunks) => <time dateTime={forge.snapshotAt}>{chunks}</time>,
        })}
      </p>
    </m.div>
  );
}
