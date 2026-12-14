/**
 * Shared Tailwind class fragments so repeated UI treatments live in one place
 * instead of being hand-copied (and drifting) across components.
 */

/** Keyboard focus ring shared by every interactive element (links, buttons). */
export const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-900";

/**
 * Section measures. `text` is the default reading column the page is built on;
 * the other two exist so a section can *deliberately* break it. Used sparingly
 * (the hero name and the experience changelog) so that the narrow column reads
 * as a choice rather than as the page width.
 */
export const sectionWidth = {
  text: "max-w-2xl",
  wide: "max-w-4xl",
  display: "max-w-5xl",
} as const;

/**
 * The horizontal frame every column shares: centered, with the same side
 * padding. `Section` and the footer both go through it, so their left edges
 * cannot drift apart.
 */
export const columnFrame = "mx-auto w-full px-4 sm:px-6";

/**
 * The reading column's content box: `max-w-2xl` minus `sm:px-6` on each side.
 * The hero sits inside the wider `display` measure but puts everything under
 * the name here, so it shares a left edge with every section below it and only
 * the name hangs out of the column.
 */
export const readingColumn = "mx-auto w-full max-w-[39rem]";

/**
 * Line length for body paragraphs. The reading column is 624px, which at 16px
 * Outfit is about 90 characters a line; 32em brings it to roughly 70. In `em`
 * so it scales with the paragraph's own size.
 */
export const measure = "max-w-[32em]";

/**
 * Vertical rhythm. Uniform padding gives every section the same weight and no
 * grouping, so the scale is deliberately uneven: `tight` glues a section to the
 * one above it, `loose` opens a new movement.
 */
export const sectionSpacing = {
  /** The hero: light on top (it sits under the sticky nav), heavy below. */
  hero: "pt-12 pb-24 md:pt-20 md:pb-32",
  tight: "py-10 md:py-14",
  normal: "py-16 md:py-20",
  loose: "py-24 md:py-32",
} as const;

/**
 * Browser chrome colors (`<meta name="theme-color">`) per theme. Here rather
 * than in ThemeProvider because the server layout reads the default, and a
 * value exported from a client module reaches the server as a reference.
 */
export const THEME_COLORS = { light: "#fafafa", dark: "#0a0f10" } as const;
