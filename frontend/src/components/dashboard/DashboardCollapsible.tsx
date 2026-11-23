import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type Props = {
  title: string;
  subtitle?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
};

export default function DashboardCollapsible({
  title,
  subtitle,
  open,
  onToggle,
  children,
  className,
  actions,
}: Props) {
  return (
    <section className={cn("mb-6", className)}>
      <div
        className={cn(
          "rounded-2xl border transition-colors",
          open
            ? "border-line/70 bg-surface shadow-sm"
            : "border-line/50 bg-surface-subtle/70 hover:border-primary-200/70 hover:bg-surface"
        )}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:gap-4 sm:px-5">
          <button
            type="button"
            onClick={onToggle}
            className="group flex min-w-0 flex-1 items-start justify-start gap-3 text-left"
            aria-expanded={open}
          >
            <span
              className={cn(
                "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition",
                open
                  ? "border-primary-200 bg-primary-50 text-primary-700 dark:border-primary-800/60 dark:bg-primary-950/40 dark:text-primary-200"
                  : "border-line bg-surface text-ink-muted group-hover:border-primary-200 group-hover:text-primary-700"
              )}
              aria-hidden="true"
            >
              <ChevronDown
                className={cn("h-4 w-4 transition-transform duration-200", open ? "rotate-0" : "-rotate-90")}
              />
            </span>
            <span className="min-w-0 flex-1 pt-0.5 text-left">
              <span className="block truncate text-left text-base font-semibold tracking-tight text-ink">
                {title}
              </span>
              {subtitle ? (
                <span className="mt-0.5 block text-left text-sm leading-snug text-ink-muted">
                  {subtitle}
                </span>
              ) : null}
            </span>
          </button>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {actions}
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={open}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition",
                open
                  ? "border-line bg-surface-subtle text-ink-muted hover:border-line-strong hover:text-ink"
                  : "border-primary-200 bg-primary-50 text-primary-800 hover:bg-primary-100 dark:border-primary-800/50 dark:bg-primary-950/40 dark:text-primary-100"
              )}
            >
              {open ? "Minimize" : "Expand"}
              <ChevronDown
                className={cn("h-3.5 w-3.5 transition-transform duration-200", open ? "rotate-180" : "rotate-0")}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {open ? <div className="mt-3">{children}</div> : null}
    </section>
  );
}
