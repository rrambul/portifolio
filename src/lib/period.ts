import { localeTag } from "@/i18n/config";

/**
 * Dates and places in the data files are stored as data, not as English text,
 * so each locale formats them itself. They used to be strings like
 * "Jan 2025 - Present" and "Arizona, United States · Remote", which the
 * Portuguese site and CV printed verbatim.
 */

/** A span of months, each "YYYY-MM". No `end` means it is still running. */
export interface Period {
  start: string;
  end?: string;
}

/** Where a role was, with the country as an ISO 3166 code so Intl can name it. */
export interface Place {
  city?: string;
  region: string;
  country: string;
}

/** "Jan 2025" in English, "jan 2025" in Portuguese. */
export function formatMonth(yearMonth: string, locale: string): string {
  const [year, month] = yearMonth.split("-").map(Number);
  const parts = new Intl.DateTimeFormat(localeTag(locale), {
    month: "short",
    year: "numeric",
  }).formatToParts(new Date(year!, month! - 1, 1));
  // pt-BR writes "jan. de 2025"; keep only the month and the year.
  const name = parts.find((part) => part.type === "month")?.value.replace(/\.$/, "");
  const yearText = parts.find((part) => part.type === "year")?.value;
  return `${name} ${yearText}`;
}

/** "Jan 2025 - Present", with `present` supplied by the caller's messages. */
export function formatPeriod(period: Period, locale: string, present: string): string {
  const end = period.end ? formatMonth(period.end, locale) : present;
  return `${formatMonth(period.start, locale)} - ${end}`;
}

/** "Ribeirão Preto, São Paulo, Brasil": the country named in the visitor's language. */
export function formatPlace(place: Place, locale: string): string {
  const country =
    new Intl.DisplayNames([localeTag(locale)], { type: "region" }).of(place.country) ??
    place.country;
  return [place.city, place.region, country].filter(Boolean).join(", ");
}
