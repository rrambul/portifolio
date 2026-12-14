import type { Period } from "@/lib/period";

/**
 * Formal schooling only. The self-taught half of the story is copy, not data
 * (`education.subtitle` in the message files), because it has no institution
 * and no honest dates to put beside it.
 */
export interface EducationEntry {
  /** Also the key under `education.entries` in the message files. */
  id: string;
  institution: string;
  /** Omitted when there is no honest date to show. Formatted by `formatPeriod`. */
  period?: Period;
  /** Marks a program still running, rendered with the live dot. */
  status?: "in-progress";
}

export const education: EducationEntry[] = [
  {
    id: "fullCycleMba",
    institution: "Full Cycle",
    period: { start: "2026-09", end: "2028-05" },
    status: "in-progress",
  },
];
