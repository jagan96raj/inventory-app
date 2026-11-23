import { useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";

/** Approx. prefix length for “jagan 500,sara…” style ellipsis when collapsed. */
const COLLAPSED_CHARS = 16;

type ExpandableLineProps = {
  text: string;
  className?: string;
  /** Optional prefix shown before the text (e.g. "Ref "). */
  prefix?: string;
};

/** One-line truncated text; click expands/collapses the full note in place. No separate “View note” control. */
export function ExpandableLine({ text, className, prefix = "" }: ExpandableLineProps) {
  const [expanded, setExpanded] = useState(false);
  const trimmed = text.trim();
  if (!trimmed) return null;

  const full = `${prefix}${trimmed}`;
  const needsTruncate = full.length > COLLAPSED_CHARS;

  if (!needsTruncate) {
    return (
      <span className={cn("block max-w-full truncate text-xs text-ink-subtle", className)} title={full}>
        {full}
      </span>
    );
  }

  const collapsed = `${full.slice(0, COLLAPSED_CHARS)}…`;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setExpanded((v) => !v);
      }}
      className={cn(
        "block max-w-full text-left text-xs text-ink-subtle transition hover:text-ink",
        expanded ? "whitespace-pre-wrap break-words" : "truncate",
        className
      )}
      title={expanded ? "Click to collapse" : full}
      aria-expanded={expanded}
      aria-label={expanded ? "Collapse note" : "Expand note"}
    >
      {expanded ? full : collapsed}
    </button>
  );
}

export function NoteMetaRow({
  description,
  reference,
  className,
}: {
  description?: string | null;
  reference?: string | null;
  className?: string;
}): ReactNode {
  const note = description?.trim() ?? "";
  const ref = reference?.trim() ?? "";
  if (!note && !ref) return null;

  return (
    <div className={cn("min-w-0 max-w-full space-y-0.5", className)}>
      {note ? <ExpandableLine text={note} /> : null}
      {ref ? <ExpandableLine text={ref} prefix="Ref " /> : null}
    </div>
  );
}

/** @deprecated Prefer ExpandableLine / NoteMetaRow — kept name for existing imports. */
export default ExpandableLine;
