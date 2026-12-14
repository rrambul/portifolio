import type { Period, Place } from "@/lib/period";

export interface ExperienceData {
  /** Also the key under `experience.companies` in the message files. */
  id: string;
  company: string;
  /** Formatted per locale by `formatPeriod`; no `end` means "Present". */
  period: Period;
  place: Place;
  /** The key under `experience.modes`. */
  mode: "remote" | "onsite" | "hybrid";
  /** The role I am in now. Drives the live marker and the JSON-LD `worksFor`. */
  current?: true;
}

export const experiences: ExperienceData[] = [
  {
    id: "tas",
    company: "Translational Analytics & Statistics",
    period: { start: "2025-01" },
    place: { region: "Arizona", country: "US" },
    mode: "remote",
    current: true,
  },
  {
    id: "freelance",
    company: "Freelance",
    period: { start: "2024-08", end: "2025-02" },
    place: { city: "Niterói", region: "Rio de Janeiro", country: "BR" },
    mode: "remote",
  },
  {
    id: "bymycell",
    company: "ByMyCell - Genomics Made Simple",
    period: { start: "2023-09", end: "2025-01" },
    place: { city: "Ribeirão Preto", region: "São Paulo", country: "BR" },
    mode: "onsite",
  },
  {
    id: "take",
    company: "Take",
    period: { start: "2021-11", end: "2023-09" },
    place: { city: "Ribeirão Preto", region: "São Paulo", country: "BR" },
    mode: "onsite",
  },
  {
    id: "suave",
    company: "Suave Comunicação e Marketing",
    period: { start: "2019-01", end: "2021-11" },
    place: { city: "Ribeirão Preto", region: "São Paulo", country: "BR" },
    mode: "hybrid",
  },
];
