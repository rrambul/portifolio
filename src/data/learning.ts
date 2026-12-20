/** The kind of learning content. Each maps to a label and icon in the UI. */
export type LearningType =
  | "article"
  | "video"
  | "talk"
  | "book"
  | "course"
  | "podcast"
  | "paper";

export interface LearningEntry {
  /** The title, as published. */
  title: string;
  /** Canonical link, when there is one. Books often have no obvious one. */
  url?: string;
  /**
   * ISO date (YYYY-MM-DD) I got to it, which drives the monthly grouping.
   * Optional: an entry without a date renders in its own group instead of in
   * the dated log, so something read years ago needs no invented date.
   */
  date?: string;
  type: LearningType;
  /** Source or author, e.g. "codeopinion.com" or "Robert C. Martin". */
  source?: string;
  /** In progress. Rendered at the top rather than in the log. */
  status?: "reading";
}

/**
 * Things I learned from, across formats: articles, talks, videos, books,
 * courses, and more. A dated entry is grouped and sorted by month
 * automatically, so the order in this array does not matter.
 */
export const learning: LearningEntry[] = [
  {
    title: "System Design Interview",
    type: "book",
    source: "Alex Xu",
    status: "reading",
  },
  {
    title: "System Design Workbook",
    type: "book",
    source: "Matheus Fidelis",
    status: "reading",
  },
  {
    title: "The Pragmatic Programmer",
    type: "book",
    source: "Andrew Hunt, David Thomas",
  },
  {
    title: "Clean Code",
    type: "book",
    source: "Robert C. Martin",
  },
  {
    title: "Fundamentals of Software Architecture",
    type: "book",
    source: "Mark Richards, Neal Ford",
  },
  {
    title: "The Mythical Man-Month",
    type: "book",
    source: "Frederick P. Brooks Jr.",
  },
  {
    title: "Clean Craftsmanship",
    type: "book",
    source: "Robert C. Martin",
  },
  {
    title: "Agentic Coding is a Trap",
    url: "https://larsfaye.com/articles/agentic-coding-is-a-trap",
    type: "article",
    source: "larsfaye.com",
  },
  {
    title:
      "How DriveClub and shadPS4 Almost Defeated AI and Me: How to Learn",
    url: "https://akitaonrails.com/en/2026/04/23/driveclub-shadps4-e-ia-como-aprender/",
    type: "article",
    source: "akitaonrails.com",
  },
  {
    title: "The engineer AI can't replace",
    url: "https://strategizeyourcareer.com/p/developer-taste-ai-slop",
    type: "article",
    source: "strategizeyourcareer.com",
  },
  {
    date: "2026-12-20",
    title: "CQRS",
    url: "https://martinfowler.com/bliki/CQRS.html",
    type: "article",
    source: "martinfowler.com",
  },
  {
    date: "2026-12-20",
    title: "What do you mean by “Event-Driven”?",
    url: "https://martinfowler.com/articles/201701-event-driven.html",
    type: "article",
    source: "martinfowler.com",
  },
  {
    date: "2026-12-16",
    title: "Microservices",
    url: "https://martinfowler.com/articles/microservices.html",
    type: "article",
    source: "martinfowler.com",
  },
  {
    date: "2026-12-10",
    title: "The 4+1 View Model of Architecture",
    url: "https://mbafullcycle.s3.us-east-1.amazonaws.com/system-design/The_41_View_Model_of_Architecture.pdf",
    type: "paper",
    source: "Philippe Kruchten",
  },
  {
    date: "2026-11-05",
    title: "Petals: Collaborative Inference and Fine-tuning of Large Models",
    url: "https://aclanthology.org/2023.acl-demo.54/",
    type: "paper",
    source: "Alexander Borzunov et al.",
  },
  {
    date: "2026-11-03",
    title: "A Note on Distributed Computing",
    url: "https://waldo.scholars.harvard.edu/publications/note-distributed-computing",
    type: "paper",
    source: "Jim Waldo, Geoff Wyant, Ann Wollrath, Sam Kendall",
  },
  {
    date: "2026-11-01",
    title:
      "The cost of acquisitions: What we learned about engineering from a decade of rapid growth",
    url: "https://portal.spotify.com/blog/the-cost-of-acquisitions",
    type: "article",
    source: "portal.spotify.com",
  },
  {
    date: "2026-11-01",
    title:
      "The Hidden Contracts of AWS Systems: Time, Duplicates, and Ordering",
    url: "https://builder.aws.com/content/3KQFPfbq4JNHbzssjJjcZJMeTMw/the-hidden-contracts-of-aws-systems-time-duplicates-and-ordering",
    type: "article",
    source: "builder.aws.com",
  },
  {
    date: "2026-10-22",
    title: "A Pinterest Progressive Web App Performance Case Study",
    url: "https://medium.com/dev-channel/a-pinterest-progressive-web-app-performance-case-study-3bd6ed2e6154",
    type: "article",
    source: "medium.com",
  },
  {
    date: "2026-10-21",
    title: "Como o Nubank processa 1 trilhão de logs diariamente na AWS",
    url: "https://aws.amazon.com/pt/blogs/aws-brasil/como-o-nubank-processa-1-trilhao-de-logs-diariamente-na-aws/",
    type: "article",
    source: "aws.amazon.com",
  },
  {
    date: "2026-09-24",
    title:
      "When AI writes almost all code, what happens to software engineering?",
    url: "https://newsletter.pragmaticengineer.com/p/when-ai-writes-almost-all-code-what",
    type: "article",
    source: "newsletter.pragmaticengineer.com",
  },
  {
    date: "2026-06-20",
    title: "Modular Monolith Boundaries",
    url: "https://codeopinion.com/modular-monolith-boundaries/",
    type: "article",
    source: "codeopinion.com",
  },
];

export interface LearningMonth {
  /** Year-month key, e.g. "2026-06". */
  key: string;
  entries: LearningEntry[];
}

/** Entries I am working through right now, in array order. */
export function getInProgress(
  entries: LearningEntry[] = learning
): LearningEntry[] {
  return entries.filter((entry) => entry.status === "reading");
}

/**
 * Finished entries carrying no date. They render in their own group rather
 * than being filed under a month I would have to make up.
 */
export function getUndated(
  entries: LearningEntry[] = learning
): LearningEntry[] {
  return entries.filter((entry) => entry.status !== "reading" && !entry.date);
}

/**
 * Dated entries grouped by the month they happened, newest month first and
 * newest entry first within each month. Defaults to the full log; accepts an
 * explicit list so the grouping is unit-testable in isolation.
 */
export function getLearningByMonth(
  entries: LearningEntry[] = learning
): LearningMonth[] {
  const sorted = entries
    .filter((entry) => entry.status !== "reading" && entry.date)
    .sort((a, b) => b.date!.localeCompare(a.date!));

  const months: LearningMonth[] = [];
  for (const entry of sorted) {
    const key = entry.date!.slice(0, 7);
    const last = months[months.length - 1];
    if (last && last.key === key) {
      last.entries.push(entry);
    } else {
      months.push({ key, entries: [entry] });
    }
  }
  return months;
}
