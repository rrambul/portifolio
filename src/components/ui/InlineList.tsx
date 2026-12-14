import { Fragment } from "react";

/**
 * A run of short items on one line, separated by " · ", where each item stays
 * whole. Used for stacks and skills, which were separated by whitespace alone
 * (so "React React Query" ran together) or broke inside a name ("Web /
 * Components") when the line wrapped.
 */
export function InlineList({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <p className={className}>
      {items.map((item, index) => (
        <Fragment key={`${index}-${item}`}>
          {index > 0 ? " · " : null}
          <span className="whitespace-nowrap">{item}</span>
        </Fragment>
      ))}
    </p>
  );
}
